const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function int(value: string | null, fallback: number) {
	if (value === null || value.trim() === '') return fallback;
	const n = Number(value);
	return Number.isInteger(n) ? n : fallback;
}

export function parsePaging(params: URLSearchParams) {
	const offset = Math.min(Math.max(int(params.get('offset'), 0), 0), Number.MAX_SAFE_INTEGER);
	const limit = Math.min(Math.max(int(params.get('limit'), DEFAULT_LIMIT), 0), MAX_LIMIT);
	return { offset, limit };
}

// Go behaviour kept by the fixtures: split on ',', trim spaces only, and an empty value excludes ''.
export function parseIgnoredTags(params: URLSearchParams) {
	const value = params.get('ignoredTags') ?? '';
	return value === '' ? [''] : value.split(',').map((tag) => tag.replace(/^ +| +$/g, ''));
}

// '2026-12-12T09:00:00.500000' (UTC) -> '2026-12-12T09:00:00.5Z', like Go's RFC3339Nano.
export function rfc3339(utc: string) {
	return utc.replace(/\.?0+$/, '') + 'Z';
}
