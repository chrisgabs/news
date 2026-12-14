<script lang="ts">
    import { Drawer, Pagination, SectionHeader } from "bayquen-brand";
    import Article from "./article.svelte";
    import ArticleSkeleton from "./skeleton.svelte";
    import Filters from "./filters.svelte";
    import { createFeed, perPage } from "../shared/feed.svelte";

    let { data }: { data: { allCategories?: string[]; articlesCount?: number } } = $props();

    const monthMap = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    function dayLabel(date: Date): string {
        return `${dayMap[date.getDay()]}, ${monthMap[date.getMonth()]} ${date.getDate()}`;
    }

    const feed = createFeed(() => data, dayLabel);
    const { allCategories } = feed;
    let drawerOpen = $state(false);
</script>

<div class="layout">
    <aside class="rail" aria-label="Filters">
        <div class="sticky">
            <Filters {allCategories} shown={feed.shown} total={feed.articlesCount} idPrefix="rail-filters" />
        </div>
    </aside>

    <main>
        <div class="mobilebar">
            <button type="button" class="open" aria-haspopup="dialog" aria-expanded={drawerOpen} onclick={() => (drawerOpen = true)}>Filters +</button>
            <span class="count">Showing {feed.shown} of {feed.articlesCount}</span>
        </div>

        {#if feed.articles === null}
            <p class="empty">No articles match the given filters.</p>
        {:else if feed.articles === undefined}
            <div class="list" aria-busy="true" aria-label="Loading articles">
                {#each { length: perPage } as _}
                    <ArticleSkeleton />
                {/each}
            </div>
        {:else}
            <div class="list">
                {#each feed.groups as group, i (group.key)}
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

        {#if feed.articles !== null}
            <div class="pager">
                <Pagination bind:page={feed.currentPage} pages={feed.pages} label="Articles pagination" />
            </div>
        {/if}
    </main>
</div>

<Drawer bind:open={drawerOpen} side="left" title="Filters">
    <div id="filters-drawer">
        <Filters {allCategories} shown={feed.shown} total={feed.articlesCount} idPrefix="drawer-filters" />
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
