import postgres from 'postgres';
import seed from '../../../tests/fixtures/api/seed/articles.json';
import articlesFixture from '../../../tests/fixtures/api/articles.json';
import countFixture from '../../../tests/fixtures/api/articles-count.json';
import metadataFixture from '../../../tests/fixtures/api/metadata.json';
import migration from '../../../supabase/migrations/0001_init.sql?raw';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// Every query runs inside one transaction on a throwaway schema, rolled back at the end.
let tx: postgres.TransactionSql;
vi.mock('$lib/server/db', () => ({
	sql: (...args: unknown[]) => (tx as unknown as (...a: unknown[]) => unknown)(...args)
}));

const { GET: articles } = await import('./articles/+server');
const { GET: articlesCount } = await import('./articlesCount/+server');
const { GET: metadata } = await import('./metadata/+server');

const routes = { '/api/articles': articles, '/api/articlesCount': articlesCount, '/api/metadata': metadata };
const cases = [articlesFixture, countFixture, metadataFixture].flatMap(({ route, cases }) =>
	cases.filter((c) => c.golden).map((c) => ({ route, ...c }))
);

const url = import.meta.env.DATABASE_URL as string | undefined;

describe.skipIf(!url)('golden fixtures against the database', () => {
	const sql = postgres(url ?? '', { prepare: false, max: 1, onnotice: () => {} });
	const rollback = new Error('rollback');
	let release: () => void;
	let done: Promise<unknown>;

	beforeAll(async () => {
		const schema = 'api_golden_' + Date.now();
		await new Promise<void>((ready, fail) => {
			done = sql
				.begin(async (t) => {
					await t`create schema ${t(schema)}`;
					await t`select set_config('search_path', ${schema}, true)`;
					await t.unsafe(migration);
					await t`insert into articles ${t(seed, 'title', 'author', 'publisher', 'summary', 'url', 'published_date', 'category', 'image_url')}`;
					tx = t;
					ready();
					await new Promise<void>((r) => (release = r));
					throw rollback;
				})
				.catch((error) => (error === rollback ? undefined : fail(error)));
		});
	});

	afterAll(async () => {
		release?.();
		await done;
		await sql.end();
	});

	it.each(cases)('$route $id', async ({ route, query, status, body }) => {
		const handler = routes[route as keyof typeof routes];
		const response = await handler({ url: new URL('http://localhost' + route + '?' + query) } as never);
		expect(response.status).toBe(status);
		expect(response.headers.get('content-type')).toBe('application/json');
		expect(await response.json()).toEqual(body);
	});

	it('treats SQL-looking input as literal text', async () => {
		const evil = "x'); drop table articles; --";
		await tx`insert into articles (title, author, publisher, url, published_date, category)
			values ('t', 'a', 'p', 'u', now(), ${evil})`;
		const query = 'ignoredTags=' + encodeURIComponent(evil);
		const count = await (await articlesCount({ url: new URL('http://localhost/api/articlesCount?' + query) } as never)).json();
		expect(count).toBe(8);
		const [{ n }] = await tx`select count(*)::int as n from articles where category = ${evil}`;
		expect(n).toBe(1);
		const meta = await (await metadata({ url: new URL('http://localhost/api/metadata') } as never)).json();
		expect(meta.articlesCount).toBe(10);
		expect(meta.allCategories).toContain(evil);
	});
});
