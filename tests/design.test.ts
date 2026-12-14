import { describe, expect, it } from 'vitest';
import { cookieString, defaultDesign, parseDesign, readCookie, resolveDesign } from '../src/lib/designs/shared/design';

describe('design', () => {
	it('defaults to ledger', () => {
		expect(defaultDesign).toBe('ledger');
		expect(resolveDesign(undefined, null, 'nonsense')).toBe('ledger');
	});

	it('accepts only known designs', () => {
		expect(parseDesign('ledger')).toBe('ledger');
		expect(parseDesign('airy')).toBe('airy');
		expect(parseDesign('LEDGER')).toBeUndefined();
		expect(parseDesign(1)).toBeUndefined();
	});

	it('takes the first valid candidate', () => {
		expect(resolveDesign('bogus', 'ledger', 'airy')).toBe('ledger');
	});

	it('round-trips through a cookie', () => {
		const cookie = cookieString('ledger').split(';')[0];
		expect(readCookie(`a=1; ${cookie}; b=2`)).toBe('ledger');
		expect(readCookie('a=1')).toBeUndefined();
		expect(readCookie('design=bad')).toBeUndefined();
	});
});
