import type { Sql } from 'postgres';
import { getLatestPublishedDate, insertRun, type Metric } from './db';
import { FEED_URLS, parseFeed, type ParsedArticle } from './parse';

export type FetchFeed = (url: string) => Promise<string>;

const fetchFeedXml: FetchFeed = async (url) => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Fetch ${url} failed: ${res.status}`);
	return res.text();
};

/** Port of main.py: scrape every source newer than the latest stored article, sort by date, insert with metrics. */
export async function runScrape(
	sql: Sql,
	sources: string[] = FEED_URLS,
	fetchFeed: FetchFeed = fetchFeedXml
): Promise<{ articles: ParsedArticle[]; metrics: Metric[] }> {
	const latest = await getLatestPublishedDate(sql);
	const articles: ParsedArticle[] = [];
	const metrics: Metric[] = [];

	for (const source of sources) {
		const found = await parseFeed(await fetchFeed(source), latest);
		articles.push(...found);
		metrics.push({ publisher: source, quantity: found.length });
	}

	articles.sort((a, b) => a.publishedDate.getTime() - b.publishedDate.getTime());
	await insertRun(sql, articles, metrics);
	return { articles, metrics };
}
