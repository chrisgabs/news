import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sql } from '$lib/server/db';

export const GET: RequestHandler = async () => {
	const [[{ count }], categories] = await Promise.all([
		sql`select count(*)::int as count from articles`,
		sql`select distinct category from articles where category is not null order by category`
	]);
	return json({ allCategories: categories.map((row) => row.category), articlesCount: count });
};
