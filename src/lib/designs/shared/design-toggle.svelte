<script lang="ts">
    import { designs, type Design } from "./design";
    import { useDesign } from "./design-state.svelte";

    const labels: Record<Design, string> = { airy: "Airy", ledger: "Ledger" };
    const state = useDesign();
</script>

<div class="toggle" role="group" aria-label="Design">
    {#each designs as design (design)}
        <button type="button" aria-pressed={state.current === design} onclick={() => state.choose(design)}>{labels[design]}</button>
    {/each}
</div>

<style>
    .toggle {
        display: inline-flex;
        flex: none;
    }
    button {
        appearance: none;
        cursor: pointer;
        margin: 0;
        padding: var(--space-4, 4px) var(--space-12, 12px);
        border: var(--border-hair) solid var(--ink);
        background: var(--paper);
        font: 400 var(--font-size-xs, 12px) var(--font-mono);
        color: var(--ink);
    }
    button + button {
        margin-left: calc(-1 * var(--border-hair));
    }
    button:hover {
        color: var(--accent);
    }
    button[aria-pressed="true"] {
        background: var(--ink);
        color: var(--paper);
    }
    button:focus-visible {
        position: relative;
        outline: 2px solid var(--accent);
        outline-offset: 2px;
    }
</style>
