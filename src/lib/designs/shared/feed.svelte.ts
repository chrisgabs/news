import { untrack } from 'svelte';
import { fromStore } from 'svelte/store';
import { ignoredTags } from '$lib/stores/ignoredTags';

export const perPage = 15;

export interface Group {
	key: string;
	label: string;
	items: any[];
}

async function getJson(url: string) {
	const response = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
	if (response.ok) return response.json();
	return undefined;
}

export function createFeed(
	getData: () => { allCategories?: string[]; articlesCount?: number },
	dayLabel: (date: Date) => string
) {
	const allCategories: string[] = untrack(() => getData().allCategories ?? []);
	const tagsStore = fromStore(ignoredTags);

	let articlesCount = $state(untrack(() => getData().articlesCount ?? 0));
	let articles = $state<any[] | null | undefined>(undefined);
	let currentPage = $state(1);

	const pages = $derived(Math.max(1, Math.ceil(articlesCount / perPage)));
	const shown = $derived(Array.isArray(articles) ? articles.length : 0);

	let lastTags: string | undefined;
	$effect(() => {
		const tags = encodeURIComponent(tagsStore.current.join(','));
		if (lastTags !== undefined && tags !== lastTags) {
			untrack(() => (currentPage = 1));
		}
		lastTags = tags;
		let stale = false;
		getJson('api/articlesCount?ignoredTags=' + tags).then((count) => {
			if (!stale && typeof count === 'number') articlesCount = count;
		});
		return () => (stale = true);
	});

	let firstLoad = true;
	$effect(() => {
		const offset = (currentPage - 1) * perPage;
		const tags = encodeURIComponent(tagsStore.current.join(','));
		let stale = false;
		articles = undefined;
		getJson(`api/articles?offset=${offset}&limit=${perPage}&ignoredTags=${tags}`).then((result) => {
			if (stale) return;
			articles = result === undefined ? null : result;
			if (!firstLoad) window.scrollTo({ top: 0, behavior: 'smooth' });
			firstLoad = false;
		});
		return () => (stale = true);
	});

	const groups = $derived.by(() => {
		const result: Group[] = [];
		const today = dayLabel(new Date());
		for (const article of Array.isArray(articles) ? articles : []) {
			const label = dayLabel(new Date(article.publishedDate));
			const last = result[result.length - 1];
			if (last && last.key === label) last.items.push(article);
			else result.push({ key: label, label: label === today ? 'Today' : label, items: [article] });
		}
		return result;
	});

	return {
		allCategories,
		get articles() { return articles; },
		get articlesCount() { return articlesCount; },
		get currentPage() { return currentPage; },
		set currentPage(page: number) { currentPage = page; },
		get pages() { return pages; },
		get shown() { return shown; },
		get groups() { return groups; }
	};
}
