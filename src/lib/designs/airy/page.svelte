<script lang="ts">
    import { Drawer, Pagination } from "bayquen-brand";
    import Article from "./article.svelte";
    import ArticleSkeleton from "./skeleton.svelte";
    import Filters from "./filters.svelte";
    import { ignoredTags } from "$lib/stores/ignoredTags";
    import { createFeed, perPage } from "../shared/feed.svelte";

    let { data }: { data: { allCategories?: string[]; articlesCount?: number } } = $props();

    function dayLabel(date: Date): string {
        return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    }

    const feed = createFeed(() => data, dayLabel);
    const { allCategories } = feed;
    let drawerOpen = $state(false);

    // The metadata API has no per-category counts, so the usual top four are listed by hand.
    const usual = ["Artificial Intelligence", "Smartphones", "Gaming", "Telecommunication"];
    const categories = allCategories.filter((c) => c && c !== "gma_null_category");
    const chips = [...usual.filter((c) => categories.includes(c)), ...categories.filter((c) => !usual.includes(c))].slice(0, 4);
    const more = allCategories.filter(Boolean).length - chips.length;

    // A chip shows only its category, i.e. every other category goes into ignoredTags.
    const active = $derived(chips.find((c) => allCategories.every((other) => (other === c) !== $ignoredTags.includes(other))));
</script>

<main>
    <div class="chips" role="group" aria-label="Filter by category">
        <span class="label" aria-hidden="true">Filter</span>
        <button type="button" class="chip" aria-pressed={$ignoredTags.length === 0} onclick={() => ignoredTags.set([])}>All</button>
        {#each chips as category (category)}
            <button type="button" class="chip" aria-pressed={active === category} onclick={() => ignoredTags.set(allCategories.filter((c) => c !== category))}>{category}</button>
        {/each}
        {#if more > 0}
            <button type="button" class="chip more" aria-haspopup="dialog" aria-expanded={drawerOpen} onclick={() => (drawerOpen = true)}>+ {more} more</button>
        {/if}
    </div>

    {#if feed.articles === null}
        <p class="empty">No articles match the given filters.</p>
    {:else if feed.articles === undefined}
        <div aria-busy="true" aria-label="Loading articles">
            <div class="date" aria-hidden="true"><div class="placeholder"></div></div>
            {#each { length: perPage } as _}
                <ArticleSkeleton />
            {/each}
        </div>
    {:else}
        {#each feed.groups as group, i (group.key)}
            <div class="date">
                <span class="number">[{String(i + 1).padStart(2, "0")}]</span>
                <h2>{group.label}</h2>
                <span class="total">{group.items.length} on this page</span>
            </div>
            {#each group.items as article (article.url)}
                <Article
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
    {/if}

    {#if feed.articles !== null}
        <div class="pager">
            <Pagination bind:page={feed.currentPage} pages={feed.pages} label="Articles pagination" />
            {#if feed.pages > 1}
                <span class="position">{String(feed.currentPage).padStart(2, "0")} / {String(feed.pages).padStart(2, "0")}</span>
            {/if}
        </div>
    {/if}
</main>

<Drawer bind:open={drawerOpen} side="left" title="Filters">
    <Filters {allCategories} shown={feed.shown} total={feed.articlesCount} />
</Drawer>

<style>
    main {
        box-sizing: border-box;
        max-width: 808px; /* 760px column plus side padding */
        margin: 0 auto;
        padding: var(--space-56) var(--space-24) 96px;
        color: var(--text);
    }
    .chips {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-10);
        margin-bottom: var(--space-64);
    }
    .label {
        margin-right: var(--space-8);
        font: 400 var(--font-size-xs) var(--font-mono);
        color: var(--muted);
    }
    .chip {
        appearance: none;
        flex: none;
        cursor: pointer;
        padding: var(--space-8) var(--space-14);
        border: var(--border-hair) solid var(--ink);
        background: var(--paper);
        font: 400 var(--font-size-xs) var(--font-mono);
        color: var(--ink);
    }
    .chip:hover {
        color: var(--accent);
        border-color: var(--accent);
    }
    .chip[aria-pressed="true"] {
        background: var(--ink);
        border-color: var(--ink);
        color: var(--paper);
    }
    .more {
        border-style: dashed;
    }
    .date {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--space-8) var(--space-16);
        margin-bottom: var(--space-24);
    }
    /* later days get the same air above as a story row */
    main :global(article + .date) {
        padding-top: var(--space-24);
    }
    .number {
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--accent);
    }
    h2 {
        margin: 0;
        font-size: var(--font-size-7xl);
        font-weight: 700;
        color: var(--ink);
    }
    .total {
        font: 400 var(--font-size-xs) var(--font-mono);
        color: var(--muted);
    }
    .placeholder {
        width: 60%;
        height: 41px;
        background: var(--wash);
    }
    .empty {
        margin: var(--space-40) 0;
        text-align: center;
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--muted);
    }
    /* Brand Pagination cut down to Previous / Next: page numbers are hidden and the arrows relabelled. */
    .pager {
        position: relative;
        margin-top: var(--space-24);
    }
    .pager :global(.bp-pagination) {
        justify-content: space-between;
        font-size: var(--font-size-sm);
        font-weight: 400;
        letter-spacing: 0;
    }
    .pager :global(.bp-pagination > :not(:first-child, :last-child)) {
        display: none;
    }
    .pager :global(.bp-pagination > .c) {
        height: auto;
        padding: var(--space-12) var(--space-20);
        background: var(--paper);
        font-size: 0;
    }
    .pager :global(.bp-pagination > .c::after) {
        font-size: var(--font-size-sm);
        content: "Previous";
    }
    .pager :global(.bp-pagination > .c:last-child::after) {
        content: "Next";
    }
    .pager :global(.bp-pagination > .c:last-child:not(:disabled)) {
        background: var(--ink);
        border-color: var(--ink);
        color: var(--paper);
    }
    .pager :global(.bp-pagination > .c:last-child:not(:disabled):hover) {
        background: var(--accent);
        border-color: var(--accent);
    }
    .position {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--muted);
        white-space: nowrap;
    }
    @media (max-width: 639px) {
        main {
            padding-left: var(--space-20);
            padding-right: var(--space-20);
        }
        /* padding and negative margin keep focus outlines from being clipped */
        .chips {
            flex-wrap: nowrap;
            overflow-x: auto;
            padding: var(--space-4);
            margin: calc(-1 * var(--space-4)) calc(-1 * var(--space-4)) calc(var(--space-64) - var(--space-4));
        }
        h2 {
            font-size: var(--font-size-5xl);
        }
    }
</style>
