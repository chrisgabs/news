import type { Sql } from 'postgres';
import { getLatestPublishedDates, insertRun, type Metric } from './db';
import { FEED_URLS, parseFeed, type ParsedArticle } from './parse';

export type FetchFeed = (url: string) => Promise<string>;

const fetchFeedXml: FetchFeed = async (url) => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Fetch ${url} failed: ${res.status}`);
	return res.text();
};

/** Port of main.py: scrape every source, keeping items newer than that publisher's latest stored article, sort by date, insert with metrics. */
export async function runScrape(
	sql: Sql,
	sources: string[] = FEED_URLS,
	fetchFeed: FetchFeed = fetchFeedXml
): Promise<{ articles: ParsedArticle[]; metrics: Metric[] }> {
	const cutoffs = await getLatestPublishedDates(sql);
	const articles: ParsedArticle[] = [];
	const metrics: Metric[] = [];

	for (const source of sources) {
		const parsed = await parseFeed(await fetchFeed(source), null);
		const found = parsed.filter((a) => {
			const cutoff = cutoffs.get(a.publisher);
			return !cutoff || a.publishedDate > cutoff;
		});
		articles.push(...found);
		metrics.push({ publisher: source, quantity: found.length });
	}

	articles.sort((a, b) => a.publishedDate.getTime() - b.publishedDate.getTime());
	await insertRun(sql, articles, metrics);
	return { articles, metrics };
}
