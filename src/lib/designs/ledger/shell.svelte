<script lang="ts">
    import { Mark } from "bayquen-brand";
    import DesignToggle from "../shared/design-toggle.svelte";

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
</style>
