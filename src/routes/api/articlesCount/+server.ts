import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sql } from '$lib/server/db';
import { parseIgnoredTags } from '../params';

export const GET: RequestHandler = async ({ url }) => {
	const ignoredTags = parseIgnoredTags(url.searchParams);
	const [{ count }] = await sql`
		select count(*)::int as count from articles where not (category = any(${ignoredTags}::text[]))
	`;
	return json(count);
};
