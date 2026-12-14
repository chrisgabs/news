<script lang="ts">
    import { Mark } from "bayquen-brand";
    import DesignToggle from "../shared/design-toggle.svelte";
    import { sources, sourcesNote } from "$lib/sources";

    interface Props {
        children?: import('svelte').Snippet;
    }

    let { children }: Props = $props();
</script>

<div class="page">
    <header>
        <div class="brand">
            <Mark size={24} title="" aria-hidden="true" />
            <h1>PH Tech News Digest</h1>
        </div>
        <div class="actions">
            <DesignToggle />
            <a href="https://github.com/chrisgabs/news" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
    </header>
    {@render children?.()}
    <section class="sources" aria-labelledby="sources-title">
        <h2 id="sources-title">Sources</h2>
        <p class="note">{sourcesNote}</p>
        <ul>
            {#each sources as source (source.name)}
                <li>
                    <a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}<span class="sr-only"> (opens in a new tab)</span></a>
                    <span class="desc">{source.description}</span>
                </li>
            {/each}
        </ul>
    </section>
</div>

<style>
    .page {
        min-height: 100vh;
    }
    header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-16);
        box-sizing: border-box;
        height: 88px;
        padding: 0 120px;
        border-bottom: var(--border-hair) solid var(--ink);
        background: var(--paper);
    }
    .brand {
        display: flex;
        align-items: center;
        gap: var(--space-12);
    }
    h1 {
        margin: 0;
        font-size: var(--font-size-3xl);
        font-weight: 700;
        color: var(--ink);
    }
    .actions {
        display: flex;
        align-items: center;
        gap: var(--space-16);
    }
    a {
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--muted);
        text-decoration: none;
    }
    a:hover {
        color: var(--accent);
    }
    @media (max-width: 639px) {
        header {
            padding: 0 var(--space-20);
        }
        h1 {
            font-size: var(--font-size-xl);
        }
        .actions a {
            display: none;
        }
    }
    .sources {
        padding: var(--space-32, 32px) 120px var(--space-48, 48px);
        border-top: var(--border-hair) solid var(--ink);
    }
    .sources h2 {
        margin: 0 0 var(--space-8, 8px);
        font-size: var(--font-size-xl);
        font-weight: 700;
        color: var(--ink);
    }
    .note {
        margin: 0 0 var(--space-16);
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--muted);
    }
    .sources ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: var(--space-12);
    }
    .sources li {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4, 4px) var(--space-16);
    }
    .sources li a {
        color: var(--ink);
        text-decoration: underline;
    }
    .desc {
        font: 400 var(--font-size-sm) var(--font-mono);
        color: var(--muted);
    }
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
    }
    @media (max-width: 639px) {
        .sources {
            padding: var(--space-24, 24px) var(--space-20) var(--space-32, 32px);
        }
    }
</style>
