import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import gma from './fixtures/scraper/gma-feed.xml?raw';
import inquirer from './fixtures/scraper/inquirer-feed.xml?raw';
import noypigeeks from './fixtures/scraper/noypigeeks-feed.xml?raw';
import { createSql, getLatestPublishedDates, insertRun } from '../src/lib/scraper/db';
import { runScrape } from '../src/lib/scraper/run';

const url = process.env.DATABASE_URL_DEV;
const feeds: Record<string, string> = { 'https://n/feed': noypigeeks, 'https://g/feed': gma, 'https://i/feed': inquirer };
const sources = Object.keys(feeds);
const fetchFeed = async (u: string) => feeds[u];
const schema = `scraper_test_${process.pid}_${Date.now()}`;
const migration = readFileSync('supabase/migrations/0001_init.sql', 'utf8');

describe.skipIf(!url)('scraper db (throwaway schema on the dev database)', () => {
	const admin = createSql(url, { onnotice: () => {} });
	const sql = createSql(url, { connection: { search_path: schema }, max: 1 });

	beforeAll(async () => {
		await admin.unsafe(`create schema ${schema}`);
		await sql.unsafe(migration);
	});
	afterAll(async () => {
		await admin.unsafe(`drop schema if exists ${schema} cascade`);
		await sql.end();
		await admin.end();
	});

	it('inserts sorted articles and per-source metrics on an empty table', async () => {
		expect((await getLatestPublishedDates(sql)).size).toBe(0);
		const { articles, metrics } = await runScrape(sql, sources, fetchFeed);
		expect(articles.length).toBeGreaterThan(0);

		const rows = await sql`select published_date, publisher from articles order by id`;
		expect(rows).toHaveLength(articles.length);
		const times = rows.map((r) => r.published_date.getTime());
		expect(times).toEqual([...times].sort((a, b) => a - b));

		const m = await sql`select publisher, articles_quantity from articles_metrics order by id`;
		expect(m.map((r) => [r.publisher, r.articles_quantity])).toEqual(metrics.map((x) => [x.publisher, x.quantity]));
		expect(metrics.reduce((n, x) => n + x.quantity, 0)).toBe(articles.length);
	});

	it('skips articles not newer than the publisher latest stored date on a second run', async () => {
		const before = await sql`select count(*)::int as n from articles`;
		const { articles } = await runScrape(sql, sources, fetchFeed);
		expect(articles).toHaveLength(0);
		const after = await sql`select count(*)::int as n from articles`;
		expect(after[0].n).toBe(before[0].n);
		const m = await sql`select count(*)::int as n from articles_metrics`;
		expect(m[0].n).toBe(6);
	});

	it("does not skip a slow publisher's older items because another publisher has newer rows", async () => {
		const other = { title: 't', author: 'a', publisher: 'Other Publisher', summary: 's', url: 'u-other', publishedDate: new Date('2099-01-01T00:00:00Z'), scrapedDate: new Date(), category: 'c', imageUrl: 'i' };
		await admin.unsafe(`create schema ${schema}_b`);
		const sqlB = createSql(url, { connection: { search_path: `${schema}_b` }, max: 1 });
		try {
			await sqlB.unsafe(migration);
			await insertRun(sqlB, [other], []);
			const cutoffs = await getLatestPublishedDates(sqlB);
			expect(cutoffs.get('Other Publisher')).toEqual(other.publishedDate);
			expect(cutoffs.has('NoypiGeeks')).toBe(false);

			const { articles, metrics } = await runScrape(sqlB, sources, fetchFeed);
			expect(articles.length).toBeGreaterThan(0);
			expect(metrics.map((m) => m.publisher)).toEqual(sources);
			expect(metrics.every((m) => m.quantity > 0)).toBe(true);
			const [{ n }] = await sqlB`select count(*)::int as n from articles where publisher <> 'Other Publisher'`;
			expect(n).toBe(articles.length);

			expect((await runScrape(sqlB, sources, fetchFeed)).articles).toHaveLength(0);
		} finally {
			await sqlB.end();
			await admin.unsafe(`drop schema if exists ${schema}_b cascade`);
		}
	});

	it('rolls everything back when one insert fails', async () => {
		const [{ n }] = await sql`select count(*)::int as n from articles`;
		const [{ m }] = await sql`select count(*)::int as m from articles_metrics`;
		const good = { title: 't', author: 'a', publisher: 'p', summary: 's', url: 'u', publishedDate: new Date(), scrapedDate: new Date(), category: 'c', imageUrl: 'i' };
		const bad = { ...good, title: null as unknown as string };
		await expect(insertRun(sql, [good, bad], [{ publisher: 'p', quantity: 2 }])).rejects.toThrow();
		expect((await sql`select count(*)::int as n from articles`)[0].n).toBe(n);
		expect((await sql`select count(*)::int as m from articles_metrics`)[0].m).toBe(m);
	});
});
