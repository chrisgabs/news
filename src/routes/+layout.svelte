<script lang="ts">
    import { inject } from '@vercel/analytics';
    import { dev } from '$app/environment';
    inject({ mode: dev ? 'development' : 'production' });

    import "../app.css";
    import { GridBackground, Mark } from "bayquen-brand";
    import type { LayoutData } from './$types';

    interface Props {
        data: LayoutData;
        children?: import('svelte').Snippet;
    }

    let { children }: Props = $props();
</script>

<GridBackground>
    <div class="page">
        <header>
            <div class="brand">
                <Mark size={24} title="" aria-hidden="true" />
                <h1>PH Tech News Digest</h1>
            </div>
            <a href="https://github.com/chrisgabs/news" target="_blank" rel="noopener noreferrer">GitHub</a>
        </header>
        {@render children?.()}
    </div>
</GridBackground>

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
    }
</style>
