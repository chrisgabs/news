<script lang="ts">
    import { Card } from "bayquen-brand";
</script>

<div class="row" aria-hidden="true">
    <Card>
        <div class="inner">
            <div class="text">
                <div class="bar" style="width: 40%; height: 10px"></div>
                <div class="bar" style="width: 85%; height: 16px"></div>
                <div class="bar" style="width: 100%; height: 12px"></div>
                <div class="bar" style="width: 70%; height: 12px"></div>
            </div>
            <div class="thumb bar"></div>
        </div>
    </Card>
</div>

<style>
    .row :global(.body) {
        padding: 10px 12px;
    }
    .inner {
        display: flex;
        gap: 14px;
    }
    .text {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
    }
    .bar {
        background: var(--wash);
        animation: pulse 1.4s ease-in-out infinite;
    }
    .thumb {
        flex: none;
        width: 64px;
        height: 64px;
        border: var(--border-hair) solid var(--line);
    }
    @media (min-width: 761px) {
        .thumb {
            width: 120px;
            height: 120px;
        }
    }
    @keyframes pulse {
        50% {
            opacity: 0.5;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .bar {
            animation: none;
        }
    }
</style>
