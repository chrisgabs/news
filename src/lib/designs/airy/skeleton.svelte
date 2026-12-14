<div class="story" aria-hidden="true">
    <div class="text">
        <div class="bar" style="width: 45%; height: 21px"></div>
        <div class="bar title"></div>
        <div class="bar summary"></div>
    </div>
    <div class="thumb bar"></div>
</div>

<style>
    .story {
        display: flex;
        align-items: flex-start;
        gap: var(--space-40);
        padding: var(--space-40) 0;
        border-top: var(--border-hair) solid color-mix(in srgb, var(--ink) 18%, transparent);
    }
    .text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: var(--space-14);
    }
    .bar {
        background: var(--wash);
        animation: pulse 1.4s ease-in-out infinite;
    }
    /* two title lines and three summary lines, as in a typical row */
    .title {
        height: 65px;
    }
    .summary {
        height: 84px;
    }
    .thumb {
        flex: none;
        width: 168px;
        height: 126px;
    }
    @media (max-width: 639px) {
        .story {
            gap: var(--space-16);
            padding: var(--space-24) 0;
        }
        .title {
            height: 75px;
        }
        .summary {
            display: none;
        }
        .thumb {
            width: 64px;
            height: 64px;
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
