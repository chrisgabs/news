<script lang="ts">
    import { Mark } from "bayquen-brand";
    import DesignToggle from "../shared/design-toggle.svelte";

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
</style>
