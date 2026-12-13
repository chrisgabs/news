import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sql } from '$lib/server/db';
import { parseIgnoredTags, parsePaging, rfc3339 } from '../params';

export const GET: RequestHandler = async ({ url }) => {
	const { offset, limit } = parsePaging(url.searchParams);
	const ignoredTags = parseIgnoredTags(url.searchParams);
	const rows = await sql`
		select title, author, publisher, coalesce(summary, '') as summary, url,
			to_char(published_date at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US') as "publishedDate",
			coalesce(category, '') as category, coalesce(image_url, '') as image_url
		from articles
		where not (category = any(${ignoredTags}::text[]))
		order by articles.published_date desc
		offset ${offset} limit ${limit}
	`;
	// The UI shows "No articles match" only for null, so keep Go's null for an empty page.
	return json(rows.length ? rows.map((row) => ({ ...row, publishedDate: rfc3339(row.publishedDate) })) : null);
};
