const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const RFC822 =
	/^(\w{3}), (\d{1,2}) (\w{3}) (\d{4}) (\d{1,2}):(\d{2}):(\d{2}) ([+-]\d{4}|Z)$/;
const ISO =
	/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2})(?::(\d{2})(?::(\d{2})(?:[.,](\d{1,6}))?)?)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)?$/;

function validated(ms: number, parts: number[]): Date | null {
	const d = new Date(ms);
	const [y, mo, day, h, mi, s] = parts;
	const ok =
		d.getUTCFullYear() === y &&
		d.getUTCMonth() === mo &&
		d.getUTCDate() === day &&
		d.getUTCHours() === h &&
		d.getUTCMinutes() === mi &&
		d.getUTCSeconds() === s;
	return ok ? d : null;
}

/**
 * Port of normalize_date. Returns a Date whose UTC fields hold the naive
 * datetime Python produces, or null for an unparseable string.
 */
export function normalizeDate(dateStr: string, inquirer: boolean): Date | null {
	const m = RFC822.exec(dateStr);
	if (m) {
		const wd = WEEKDAYS.indexOf(m[1].toLowerCase());
		const mo = MONTHS.indexOf(m[3].toLowerCase());
		if (mo >= 0 && wd >= 0) {
			const [y, day, h, mi, s] = [m[4], m[2], m[5], m[6], m[7]].map(Number);
			const off = m[8] === 'Z' ? 0 : (m[8][0] === '-' ? -1 : 1) * (Number(m[8].slice(1, 3)) * 60 + Number(m[8].slice(3)));
			const local = validated(Date.UTC(y, mo, day, h, mi, s), [y, mo, day, h, mi, s]);
			if (local) {
				const utc = new Date(local.getTime() - off * 60000);
				if (inquirer) utc.setUTCHours(utc.getUTCHours() - 8);
				return utc;
			}
		}
	}
	const i = ISO.exec(dateStr);
	if (i) {
		const [y, mo, day, h, mi, s] = [i[1], i[2], i[3], i[4] ?? '0', i[5] ?? '0', i[6] ?? '0'].map(Number);
		const ms = Math.floor(Number(`0.${i[7] ?? '0'}`) * 1000);
		const d = validated(Date.UTC(y, mo - 1, day, h, mi, s), [y, mo - 1, day, h, mi, s]);
		if (d) return new Date(d.getTime() + ms);
	}
	return null;
}
