<script lang="ts">
    import { Mark } from "bayquen-brand";
    import DesignToggle from "../shared/design-toggle.svelte";
    import { sources, sourcesNote } from "$lib/sources";
    import { SectionHeader } from "bayquen-brand";

    interface Props {
        children?: import('svelte').Snippet;
    }

    let { children }: Props = $props();
</script>

<div class="page">
<div class="frame">
    <header>
        <Mark size={24} />
        <h1 class="title">PH Tech News Digest</h1>
        <DesignToggle />
    </header>
    {@render children?.()}
    <section class="sources" aria-label="Sources">
        <SectionHeader label="Sources" id="sources" />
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
</div>

<style>
    :global(.page) {
        min-height: 100vh;
        box-sizing: border-box;
    }
    .frame {
        max-width: 1040px;
        min-height: 100vh;
        margin: 0 auto;
        background: var(--paper);
        border-left: var(--border-hair) solid var(--ink);
        border-right: var(--border-hair) solid var(--ink);
    }
    header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 16px;
        border-bottom: var(--border-hair) solid var(--ink);
        background: var(--paper);
    }
    .title {
        flex: 1;
        min-width: 0;
        margin: 0;
        font: 500 11px var(--font-mono);
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--ink);
    }
    @media (min-width: 1200px) {
        :global(.page) {
            padding: 0 120px;
        }
        header {
            padding: 10px 20px;
        }
    }
    @media (max-width: 1199px) {
        .frame {
            background: transparent;
            border-left: 0;
            border-right: 0;
        }
    }
    .sources {
        padding: 8px 12px 24px;
        border-top: var(--border-hair) solid var(--ink);
    }
    .note {
        margin: 0 0 8px;
        font: 400 11px var(--font-mono);
        color: var(--muted);
    }
    .sources ul {
        margin: 0;
        padding: 0;
        list-style: none;
        border: var(--border-hair) solid var(--ink);
        background: var(--surface);
    }
    .sources li {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 12px;
        padding: 8px 10px;
        font: 400 12px var(--font-mono);
    }
    .sources li + li {
        border-top: var(--border-hair) solid var(--ink);
    }
    .sources li a {
        color: var(--ink);
        text-decoration: underline;
    }
    .sources li a:hover {
        color: var(--accent);
    }
    .desc {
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
</style>
