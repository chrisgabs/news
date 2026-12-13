import postgres, { type Sql } from 'postgres';
import type { ParsedArticle } from './parse';

export type Metric = { publisher: string; quantity: number };

/** Runs outside SvelteKit, so it reads process.env instead of $env. Pooled Supabase connections cannot keep prepared statements. */
export function createSql(url = process.env.DATABASE_URL, options: postgres.Options<{}> = {}): Sql {
	if (!url) throw new Error('DATABASE_URL is not set');
	return postgres(url, { prepare: false, ...options });
}

/** Latest stored published_date per publisher; publishers with no rows are absent. */
export async function getLatestPublishedDates(sql: Sql): Promise<Map<string, Date>> {
	const rows = await sql<{ publisher: string; latest: Date }[]>`
		select publisher, max(published_date) as latest from articles group by publisher
	`;
	return new Map(rows.map((r) => [r.publisher, r.latest]));
}

/** Inserts the articles and the per-publisher counts in one transaction. */
export async function insertRun(sql: Sql, articles: ParsedArticle[], metrics: Metric[]): Promise<void> {
	await sql.begin(async (tx) => {
		for (const a of articles) {
			await tx`
				insert into articles (title, author, publisher, summary, url, published_date, scraped_date, category, image_url)
				values (${a.title}, ${a.author}, ${a.publisher}, ${a.summary}, ${a.url}, ${a.publishedDate}, ${a.scrapedDate}, ${a.category}, ${a.imageUrl})
			`;
		}
		for (const m of metrics) {
			await tx`insert into articles_metrics (publisher, articles_quantity) values (${m.publisher}, ${m.quantity})`;
		}
	});
}
