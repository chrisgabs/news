import Parser from 'rss-parser';
import { normalizeDate } from './normalization';
import { parseGMA, parseInquirer, parseNoypiGeeks, type FeedEntry, type ParsedArticle } from './news-parser';

export const FEED_URLS = [
	'https://www.noypigeeks.com/feed/',
	'https://data.gmanetwork.com/gno/rss/scitech/science/feed.xml',
	'https://technology.inquirer.net/feed'
];

const INQUIRER = 'Inquirer Technology';
const NOYPIGEEKS = 'NoypiGeeks';
const GMA = 'GMA News Online / SciTech / Science and Research';

type RawItem = {
	title?: string;
	link?: string;
	pubDate?: string;
	creator?: string;
	summaryRaw?: string;
	categories?: string[];
	mediaContent?: { $?: { url?: string } }[];
};

const rss = new Parser<object, RawItem>({
	customFields: {
		item: [
			['description', 'summaryRaw'],
			['media:content', 'mediaContent', { keepArray: true }]
		]
	}
});

function toEntry(i: RawItem): FeedEntry {
	return {
		title: i.title,
		author: i.creator,
		summary: i.summaryRaw,
		link: i.link,
		category: i.categories?.[0],
		imageUrl: i.mediaContent?.[0]?.$?.url
	};
}

/**
 * Port of scrape_articles for already-fetched feed XML. Stops at the first entry
 * not newer than latestDate; entries that fail to parse are skipped.
 */
export async function parseFeed(
	xml: string,
	latestDate: Date | null,
	scrapedDate: Date = new Date()
): Promise<ParsedArticle[]> {
	const feed = await rss.parseString(xml);
	const publisher = (feed.title ?? '').trim();
	const articles: ParsedArticle[] = [];

	for (const item of feed.items) {
		const published = normalizeDate(item.pubDate ?? '', publisher === INQUIRER);
		if (!published) throw new Error(`Invalid date format: ${item.pubDate}`);
		if (latestDate && published <= latestDate) break;

		const entry = toEntry(item);
		try {
			if (publisher === INQUIRER) articles.push(parseInquirer(entry, publisher, scrapedDate, published));
			else if (publisher === NOYPIGEEKS) articles.push(parseNoypiGeeks(entry, publisher, scrapedDate, published));
			else if (publisher === GMA) articles.push(parseGMA(entry, publisher, scrapedDate, published));
		} catch {
			continue;
		}
	}
	return articles;
}

export async function scrapeArticles(url: string, latestDate: Date | null): Promise<ParsedArticle[]> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Fetch ${url} failed: ${res.status}`);
	return parseFeed(await res.text(), latestDate);
}
