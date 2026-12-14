import { resolveDesign, parseDesign, designKey } from '$lib/designs/shared/design';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, url }) => {
	const requested = parseDesign(url.searchParams.get('design'));
	if (requested) {
		cookies.set(designKey, requested, { path: '/', maxAge: 31536000, sameSite: 'lax', httpOnly: false });
		return { design: requested };
	}
	return { design: resolveDesign(cookies.get(designKey)) };
};
