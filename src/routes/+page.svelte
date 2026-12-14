<script lang="ts">
    import type { PageData } from './$types';
    import AiryPage from "$lib/designs/airy/page.svelte";
    import LedgerPage from "$lib/designs/ledger/page.svelte";
    import { useDesign } from "$lib/designs/shared/design-state.svelte";

    let { data }: { data: PageData } = $props();

    const state = useDesign();
</script>

{#if state.current === "ledger"}
    <LedgerPage {data} />
{:else}
    <AiryPage {data} />
{/if}
