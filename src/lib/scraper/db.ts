import postgres, { type Sql } from 'postgres';
import type { ParsedArticle } from './parse';

export type Metric = { publisher: string; quantity: number };

/** Runs outside SvelteKit, so it reads process.env instead of $env. Pooled Supabase connections cannot keep prepared statements. */
export function createSql(url = process.env.DATABASE_URL, options: postgres.Options<{}> = {}): Sql {
	if (!url) throw new Error('DATABASE_URL is not set');
	return postgres(url, { prepare: false, ...options });
}

export async function getLatestPublishedDate(sql: Sql): Promise<Date | null> {
	const [row] = await sql<{ published_date: Date }[]>`
		select published_date from articles order by published_date desc limit 1
	`;
	return row?.published_date ?? null;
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
