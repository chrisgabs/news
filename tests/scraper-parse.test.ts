import { describe, expect, it } from 'vitest';
import gma from './fixtures/scraper/gma-feed.xml?raw';
import gmaLive from './fixtures/scraper/gma-live-feed.xml?raw';
import inquirerEntities from './fixtures/scraper/inquirer-entities-feed.xml?raw';
import inquirer from './fixtures/scraper/inquirer-feed.xml?raw';
import noypigeeks from './fixtures/scraper/noypigeeks-feed.xml?raw';
import { normalizeDate, parseFeed } from '../src/lib/scraper/parse';

const feeds: Record<string, string> = {
	'gma-feed.xml': gma,
	'inquirer-feed.xml': inquirer,
	'inquirer-entities-feed.xml': inquirerEntities,
	'noypigeeks-feed.xml': noypigeeks
};
const fx = (n: string) => feeds[n];
const scraped = new Date('2024-02-21T00:00:00Z');
const iso = (d: Date | null) => d?.toISOString();

describe('normalizeDate', () => {
	it('parses RFC 822 to naive UTC', () => {
		expect(iso(normalizeDate('Tue, 20 Feb 2024 17:01:18 +0000', false))).toBe('2024-02-20T17:01:18.000Z');
		expect(iso(normalizeDate('Tue, 20 Feb 2024 17:01:18 +0800', false))).toBe('2024-02-20T09:01:18.000Z');
	});
	it('subtracts 8 hours for Inquirer', () => {
		expect(iso(normalizeDate('Tue, 20 Feb 2024 17:01:18 +0000', true))).toBe('2024-02-20T09:01:18.000Z');
	});
	it('falls back to ISO and drops the timezone', () => {
		expect(iso(normalizeDate('2024-02-20 19:56:31.499123', false))).toBe('2024-02-20T19:56:31.499Z');
		expect(iso(normalizeDate('2024-02-20', false))).toBe('2024-02-20T00:00:00.000Z');
	});
	it('returns null for invalid input', () => {
		expect(normalizeDate('yesterday', false)).toBeNull();
		expect(normalizeDate('Tue, 30 Feb 2024 17:01:18 +0000', false)).toBeNull();
	});
});

describe('parseFeed', () => {
	it('parses NoypiGeeks and skips entries without an image', async () => {
		const a = await parseFeed(fx('noypigeeks-feed.xml'), new Date('2024-02-19T09:00:00Z'), scraped);
		expect(a).toEqual([
			{
				title: 'Globe launches new fiber plan',
				author: 'Juan Dela Cruz',
				publisher: 'NoypiGeeks',
				summary: 'Globe has a new plan & it is fast.',
				url: 'https://www.noypigeeks.com/telecom/globe-fiber-plan/',
				publishedDate: new Date('2024-02-20T17:01:18Z'),
				scrapedDate: scraped,
				category: 'Telecom',
				imageUrl: 'https://www.noypigeeks.com/wp-content/uploads/globe.jpg'
			}
		]);
	});

	it('parses Inquirer with the -8h shift, first category, media url', async () => {
		const a = await parseFeed(fx('inquirer-feed.xml'), new Date('2024-02-19T00:00:00Z'), scraped);
		expect(a).toHaveLength(1);
		expect(a[0]).toMatchObject({
			title: 'PH eyes more data centers',
			author: 'Inquirer Tech Desk',
			publisher: 'Inquirer Technology',
			summary: 'Government plans to expand data center capacity.',
			url: 'https://technology.inquirer.net/130001/ph-data-centers',
			publishedDate: new Date('2024-02-20T09:01:18Z'),
			category: 'Technology',
			imageUrl: 'https://technology.inquirer.net/files/2024/02/dc.jpg'
		});
	});

	it('decodes HTML entities in Inquirer title and summary', async () => {
		const a = await parseFeed(fx('inquirer-entities-feed.xml'), null, scraped);
		expect(a[0].title).toBe('Globe \u2013 Smart & PLDT');
		expect(a[0].summary).toBe('Telcos \u2013 and the \u201c5G\u201d rollout\u2026');
	});

	it('parses GMA with placeholder author and category, raw HTML summary', async () => {
		const a = await parseFeed(fx('gma-feed.xml'), new Date('2024-02-19T00:00:00Z'), scraped);
		expect(a).toHaveLength(1);
		expect(a[0]).toMatchObject({
			author: 'gma_null_author',
			category: 'gma_null_category',
			publisher: 'GMA News Online / SciTech / Science and Research',
			summary: '<img src="https://images.gmanetwork.com/taal.jpg" width="100" />Researchers measure volcanic gases.',
			imageUrl: 'https://images.gmanetwork.com/taal.jpg'
		});
	});

	it('trims the padded channel title of the live GMA feed so entries are not dropped', async () => {
		const a = await parseFeed(gmaLive, null, scraped);
		expect(a).toHaveLength(3);
		expect(a[0].publisher).toBe('GMA News Online / SciTech / Science and Research');
		expect(iso(a[0].publishedDate)).toBe('2026-12-12T16:12:53.000Z');
	});

	it('returns everything parseable when there is no latest date', async () => {
		expect(await parseFeed(fx('gma-feed.xml'), null, scraped)).toHaveLength(2);
	});

	it('stops at the first entry not newer than the latest date', async () => {
		const a = await parseFeed(fx('noypigeeks-feed.xml'), new Date('2024-02-20T17:01:18Z'), scraped);
		expect(a).toEqual([]);
	});
});
