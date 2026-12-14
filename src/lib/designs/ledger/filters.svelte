<script lang="ts">
    import { Checkbox } from "bayquen-brand";
    import { ignoredTags } from "$lib/stores/ignoredTags";

    interface Props {
        allCategories: string[];
        shown: number;
        total: number;
        idPrefix?: string;
    }

    let { allCategories, shown, total, idPrefix = "filters" }: Props = $props();

    function setHidden(category: string, hidden: boolean) {
        ignoredTags.update((values) => {
            const rest = values.filter((value) => value !== category);
            return hidden ? [...rest, category] : rest;
        });
    }
</script>

<div class="filters">
    <div class="title" id="{idPrefix}-title">Hide categories</div>
    <div class="list" role="group" aria-labelledby="{idPrefix}-title">
        {#each allCategories as category (category)}
            <Checkbox
                label={category}
                checked={$ignoredTags.includes(category)}
                onchange={(e: Event) => setHidden(category, (e.currentTarget as HTMLInputElement).checked)}
            />
        {/each}
    </div>
    <div class="count">Showing {shown} of {total}</div>
    <button type="button" class="clear" disabled={$ignoredTags.length === 0} onclick={() => ignoredTags.set([])}>Clear all</button>
    <a class="gh" href="https://github.com/chrisgabs/news" target="_blank" rel="noopener noreferrer">Github</a>
</div>

<style>
    .filters {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
    }
    .title {
        font: 500 11px var(--font-mono);
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--muted);
        margin-bottom: 10px;
    }
    .list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    .list :global(.bp-check) {
        font-size: 13px;
        gap: 8px;
    }
    .list :global(.box) {
        width: 14px;
        height: 14px;
    }
    .count {
        margin-top: 16px;
        font: 400 11px var(--font-mono);
        color: var(--muted);
    }
    .clear {
        margin-top: 8px;
        appearance: none;
        cursor: pointer;
        border: var(--border-hair) solid var(--ink);
        background: var(--surface);
        padding: 4px 8px;
        font: 400 11px var(--font-mono);
        color: var(--ink);
    }
    .clear:hover:not(:disabled) {
        color: var(--accent);
        border-color: var(--accent);
    }
    .clear:disabled {
        color: var(--muted);
        border-color: var(--line);
        cursor: not-allowed;
    }
    .gh {
        margin-top: 16px;
        font: 400 11px var(--font-mono);
        color: var(--muted);
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    .gh:hover {
        color: var(--accent);
    }
</style>
