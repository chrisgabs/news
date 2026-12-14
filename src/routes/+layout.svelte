<script lang="ts">
    import { inject } from '@vercel/analytics';
    import { dev } from '$app/environment';
    inject({ mode: dev ? 'development' : 'production' });

    import "../app.css";
    import { onMount } from "svelte";
    import { GridBackground } from "bayquen-brand";
    import type { LayoutData } from './$types';
    import AiryShell from "$lib/designs/airy/shell.svelte";
    import LedgerShell from "$lib/designs/ledger/shell.svelte";
    import { createDesignState, provideDesign } from "$lib/designs/shared/design-state.svelte";

    interface Props {
        data: LayoutData;
        children?: import('svelte').Snippet;
    }

    let { data, children }: Props = $props();

    const state = createDesignState(() => data.design);
    provideDesign(state);
    onMount(() => state.restore());

    const Shell = $derived(state.current === "ledger" ? LedgerShell : AiryShell);
</script>

<GridBackground>
    <Shell>{@render children?.()}</Shell>
</GridBackground>
