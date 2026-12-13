import * as cheerio from 'cheerio';

export interface FeedEntry {
	title?: string;
	author?: string;
	summary?: string;
	link?: string;
	category?: string;
	imageUrl?: string;
}

export interface ParsedArticle {
	title: string;
	author: string;
	publisher: string;
	summary: string;
	url: string;
	publishedDate: Date;
	scrapedDate: Date;
	category: string;
	imageUrl: string;
}

function need(v: string | undefined, name: string): string {
	if (v === undefined) throw new Error(`missing ${name}`);
	return v;
}

function decode(html: string): string {
	return cheerio.load(html, null, false).text();
}

function firstImage(html: string): string {
	return need(cheerio.load(html, null, false)('img').first().attr('src'), 'img src');
}

export function parseInquirer(e: FeedEntry, publisher: string, scrapedDate: Date, publishedDate: Date): ParsedArticle {
	return {
		title: decode(need(e.title, 'title')),
		author: need(e.author, 'author'),
		publisher,
		summary: decode(need(e.summary, 'summary')),
		url: need(e.link, 'link'),
		publishedDate,
		scrapedDate,
		category: need(e.category, 'category'),
		imageUrl: need(e.imageUrl, 'media_content')
	};
}

export function parseNoypiGeeks(e: FeedEntry, publisher: string, scrapedDate: Date, publishedDate: Date): ParsedArticle {
	const summary = need(e.summary, 'summary');
	return {
		title: need(e.title, 'title'),
		author: need(e.author, 'author'),
		publisher,
		summary: cheerio.load(summary, null, false).text(),
		url: need(e.link, 'link'),
		publishedDate,
		scrapedDate,
		category: need(e.category, 'category'),
		imageUrl: firstImage(summary)
	};
}

export function parseGMA(e: FeedEntry, publisher: string, scrapedDate: Date, publishedDate: Date): ParsedArticle {
	const summary = need(e.summary, 'summary');
	return {
		title: need(e.title, 'title'),
		author: 'gma_null_author',
		publisher,
		summary,
		url: need(e.link, 'link'),
		publishedDate,
		scrapedDate,
		category: 'gma_null_category',
		imageUrl: firstImage(summary)
	};
}
