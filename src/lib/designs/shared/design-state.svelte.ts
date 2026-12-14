import { getContext, setContext } from 'svelte';
import { cookieString, designKey, parseDesign, readCookie, type Design } from './design';

const contextKey = Symbol('design');

export interface DesignState {
	current: Design;
	choose(design: Design): void;
	restore(): void;
}

export function createDesignState(initial: () => Design): DesignState {
	let override = $state<Design | undefined>();
	let seen = initial();
	return {
		get current() {
			const next = initial();
			if (next !== seen) {
				seen = next;
				override = undefined;
			}
			return override ?? next;
		},
		choose(design) {
			override = design;
			try {
				localStorage.setItem(designKey, design);
			} catch {}
			document.cookie = cookieString(design);
		},
		restore() {
			if (readCookie(document.cookie)) return;
			let stored: Design | undefined;
			try {
				stored = parseDesign(localStorage.getItem(designKey));
			} catch {}
			if (stored && stored !== override) override = stored;
		}
	};
}

export function provideDesign(state: DesignState) {
	setContext(contextKey, state);
}

export function useDesign(): DesignState {
	return getContext<DesignState>(contextKey);
}
