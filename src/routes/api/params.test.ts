import { describe, expect, it } from 'vitest';
import { parseIgnoredTags, parsePaging, rfc3339 } from './params';

const q = (query: string) => new URLSearchParams(query);

describe('parsePaging', () => {
	it.each([
		['', 0, 20],
		['offset=&limit=', 0, 20],
		['offset=15&limit=15', 15, 15],
		['offset=-5&limit=10', 0, 10],
		['offset=abc&limit=1.5', 0, 20],
		['offset=1e400&limit=Infinity', 0, 20],
		['offset=1e300&limit=0', Number.MAX_SAFE_INTEGER, 0],
		['limit=-1', 0, 0],
		['limit=1000', 0, 100],
		["offset=0;drop table articles&limit=5 or 1=1", 0, 20]
	])('%s', (query, offset, limit) => {
		expect(parsePaging(q(query))).toEqual({ offset, limit });
	});
});

describe('parseIgnoredTags', () => {
	it.each([
		['', ['']],
		['ignoredTags=', ['']],
		['ignoredTags=Sports,Showbiz', ['Sports', 'Showbiz']],
		['ignoredTags=Politics,', ['Politics', '']],
		['ignoredTags=%20Tech%20Gadgets%20,%09Tech', ['Tech Gadgets', '\tTech']],
		['ignoredTags=a+b&ignoredTags=c', ['a b']],
		["ignoredTags=Sports'%20OR%20'1'%3D'1", ["Sports' OR '1'='1"]]
	])('%s', (query, tags) => {
		expect(parseIgnoredTags(q(query))).toEqual(tags);
	});
});

describe('rfc3339', () => {
	it.each([
		['2026-12-12T09:00:00.000000', '2026-12-12T09:00:00Z'],
		['2026-12-12T09:00:10.000000', '2026-12-12T09:00:10Z'],
		['2026-12-12T09:00:00.500000', '2026-12-12T09:00:00.5Z'],
		['2026-12-12T09:00:00.000123', '2026-12-12T09:00:00.000123Z']
	])('%s', (input, output) => {
		expect(rfc3339(input)).toBe(output);
	});
});
