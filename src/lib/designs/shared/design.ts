export const designs = ['airy', 'ledger'] as const;
export type Design = (typeof designs)[number];

export const defaultDesign: Design = 'ledger';
export const designKey = 'design';

export function parseDesign(value: unknown): Design | undefined {
	return designs.find((design) => design === value);
}

export function resolveDesign(...candidates: unknown[]): Design {
	for (const candidate of candidates) {
		const design = parseDesign(candidate);
		if (design) return design;
	}
	return defaultDesign;
}

export function readCookie(cookie: string): Design | undefined {
	const match = cookie.split(';').map((part) => part.trim().split('='))
		.find(([name]) => name === designKey);
	return parseDesign(match?.[1]);
}

export function cookieString(design: Design): string {
	return `${designKey}=${design}; path=/; max-age=31536000; samesite=lax`;
}
