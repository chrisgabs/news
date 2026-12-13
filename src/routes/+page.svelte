<script lang="ts">
    import { untrack } from 'svelte';
    import type { PageData } from './$types';
    import { Drawer, Pagination, SectionHeader } from "bayquen-brand";
    import Article from "$lib/components/custom/article-element.svelte";
    import ArticleSkeleton from "$lib/components/custom/article-skeleton.svelte";
    import Filters from "$lib/components/custom/filters.svelte";
    import { ignoredTags } from "$lib/stores/ignoredTags";

    interface Props {
        data: PageData;
    }

    let { data }: Props = $props();

    const allCategories: string[] = untrack(() => data.allCategories ?? []);
    const perPage = 15;

    let articlesCount: number = $state(untrack(() => data.articlesCount ?? 0));
    let articles = $state<any[] | null | undefined>(undefined);
    let currentPage = $state(1);
    let drawerOpen = $state(false);

    const ignoredTagsString = $derived($ignoredTags.join(","));
    const pages = $derived(Math.max(1, Math.ceil(articlesCount / perPage)));
    const shown = $derived(Array.isArray(articles) ? articles.length : 0);

    async function getJson(url: string) {
        const response = await fetch(encodeURI(url), { headers: { "Content-Type": "application/json" } });
        if (response.ok) return response.json();
        return undefined;
    }

    let lastTags: string | undefined;
    $effect(() => {
        const tags = ignoredTagsString;
        if (lastTags !== undefined && tags !== lastTags) {
            untrack(() => (currentPage = 1));
        }
        lastTags = tags;
        let stale = false;
        getJson("api/articlesCount?ignoredTags=" + tags).then((count) => {
            if (!stale && typeof count === "number") articlesCount = count;
        });
        return () => (stale = true);
    });

    let firstLoad = true;
    $effect(() => {
        const offset = (currentPage - 1) * perPage;
        const tags = ignoredTagsString;
        let stale = false;
        articles = undefined;
        getJson(`api/articles?offset=${offset}&limit=${perPage}&ignoredTags=${tags}`).then((result) => {
            if (stale) return;
            articles = result === undefined ? null : result;
            if (!firstLoad) window.scrollTo({ top: 0, behavior: "smooth" });
            firstLoad = false;
        });
        return () => (stale = true);
    });

    const monthMap = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    function dayLabel(date: Date): string {
        return `${dayMap[date.getDay()]}, ${monthMap[date.getMonth()]} ${date.getDate()}`;
    }

    const groups = $derived.by(() => {
        const result: { key: string; label: string; items: any[] }[] = [];
        const today = dayLabel(new Date());
        for (const article of Array.isArray(articles) ? articles : []) {
            const label = dayLabel(new Date(article.publishedDate));
            const last = result[result.length - 1];
            if (last && last.key === label) last.items.push(article);
            else result.push({ key: label, label: label === today ? "Today" : label, items: [article] });
        }
        return result;
    });
</script>

<div class="layout">
    <aside class="rail" aria-label="Filters">
        <div class="sticky">
            <Filters {allCategories} {shown} total={articlesCount} idPrefix="rail-filters" />
        </div>
    </aside>

    <main>
        <div class="mobilebar">
            <button type="button" class="open" aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls="filters-drawer" onclick={() => (drawerOpen = true)}>Filters +</button>
            <span class="count">Showing {shown} of {articlesCount}</span>
        </div>

        {#if articles === null}
            <p class="empty">No articles match the given filters.</p>
        {:else if articles === undefined}
            <div class="list" aria-busy="true" aria-label="Loading articles">
                {#each { length: perPage } as _}
                    <ArticleSkeleton />
                {/each}
            </div>
        {:else}
            <div class="list">
                {#each groups as group, i (group.key)}
                    <SectionHeader number={i + 1} label={group.label} />
                    {#each group.items as article (article.url)}
                        <Article
                            author={article.author}
                            title={article.title}
                            publisher={article.publisher}
                            url={article.url}
                            publishedDate={article.publishedDate}
                            summary={article.summary}
                            image_url={article.image_url}
                            category={article.category}
                        />
                    {/each}
                {/each}
            </div>
        {/if}

        {#if articles !== null}
            <div class="pager">
                <Pagination bind:page={currentPage} {pages} label="Articles pagination" />
            </div>
        {/if}
    </main>
</div>

<Drawer bind:open={drawerOpen} side="left" title="Filters">
    <div id="filters-drawer">
        <Filters {allCategories} {shown} total={articlesCount} idPrefix="drawer-filters" />
    </div>
</Drawer>

<style>
    .layout {
        display: block;
    }
    .rail {
        display: none;
    }
    main {
        min-width: 0;
        padding: 8px 12px 24px;
    }
    .mobilebar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 0 8px;
        font: 400 11px var(--font-mono);
        color: var(--muted);
    }
    .open {
        appearance: none;
        cursor: pointer;
        border: var(--border-hair) solid var(--ink);
        background: var(--surface);
        padding: 6px 10px;
        font: 400 11px var(--font-mono);
        color: var(--ink);
    }
    .open:hover {
        color: var(--accent);
        border-color: var(--accent);
    }
    .list :global(.bp-section) {
        margin: 8px 0;
        font-size: 11px;
    }
    .list > :global(.row) {
        margin-bottom: 6px;
    }
    .empty {
        margin: 40px 0;
        text-align: center;
        font: 400 13px var(--font-mono);
        color: var(--muted);
    }
    .pager {
        display: flex;
        justify-content: flex-end;
        margin-top: 10px;
    }
    @media (min-width: 761px) {
        main {
            padding: 14px 18px 24px;
        }
    }
    @media (min-width: 900px) {
        .mobilebar {
            display: none;
        }
        .layout {
            display: grid;
            grid-template-columns: 220px minmax(0, 1fr);
        }
        .rail {
            display: block;
            box-sizing: border-box;
            border-right: var(--border-hair) solid var(--ink);
        }
        .sticky {
            position: sticky;
            top: 0;
            box-sizing: border-box;
            padding: 16px;
            max-height: 100vh;
            overflow: auto;
        }
    }
</style>
