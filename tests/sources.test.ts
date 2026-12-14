import { describe, expect, it } from 'vitest';
import { sources } from '../src/lib/sources';

describe('sources', () => {
	it('has unique names', () => {
		const names = sources.map((s) => s.name);
		expect(new Set(names).size).toBe(names.length);
		expect(names.length).toBeGreaterThan(0);
	});

	it('uses valid https URLs', () => {
		for (const s of sources) {
			for (const value of [s.url, s.feedUrl]) {
				expect(new URL(value).protocol).toBe('https:');
			}
			expect(s.description.length).toBeGreaterThan(0);
		}
	});
});
