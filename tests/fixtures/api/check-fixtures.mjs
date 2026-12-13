import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const load = (file) => JSON.parse(readFileSync(join(dir, file), 'utf8'));

const seed = load('seed/articles.json');
const toApi = (row) => ({
	title: row.title,
	author: row.author,
	publisher: row.publisher,
	summary: row.summary ?? '',
	url: row.url,
	publishedDate: row.published_date,
	category: row.category ?? '',
	image_url: row.image_url ?? ''
});

function excludedTags(ignoredTags) {
	return ignoredTags.length ? ignoredTags.split(',').map((tag) => tag.replace(/^ +| +$/g, '')) : [''];
}

function visible(query) {
	const excluded = excludedTags(query.get('ignoredTags') ?? '');
	return seed
		.filter((row) => row.category !== null && !excluded.includes(row.category))
		.sort((a, b) => b.published_date.localeCompare(a.published_date));
}

const handlers = {
	'/api/articles': (query) => {
		const offset = Number(query.get('offset'));
		const limit = Number(query.get('limit'));
		const rows = visible(query).slice(offset, offset + limit).map(toApi);
		return rows.length ? rows : null;
	},
	'/api/articlesCount': (query) => visible(query).length,
	'/api/metadata': () => ({
		allCategories: [...new Set(seed.map((row) => row.category).filter((c) => c !== null))].sort(),
		articlesCount: seed.length
	})
};

let total = 0;
for (const file of ['articles.json', 'articles-count.json', 'metadata.json']) {
	const { route, cases } = load(file);
	for (const testCase of cases.filter((c) => c.golden)) {
		const actual = handlers[route](new URLSearchParams(testCase.query));
		assert.deepEqual(actual, testCase.body, `${route} ${testCase.id}`);
		total += 1;
	}
}

assert.equal(seed.length, 9, 'seed row count');
console.log(`api fixtures ok: ${total} golden cases match the seed`);
