<script lang="ts">
    import { Tag } from "bayquen-brand";

    interface Props {
        title: string;
        summary?: string;
        publishedDate: string;
        publisher?: string;
        url: string;
        image_url?: string;
        category?: string;
    }

    let { title, summary = "", publishedDate, publisher = "", url, image_url = "", category = "" }: Props = $props();

    let imageFailed = $state(false);

    // Short names: "GMA News Online / SciTech / ..." -> "GMA", "Inquirer Technology" -> "Inquirer".
    const source = $derived(publisher.split(" / ")[0].replace(/ (News Online|Technology)$/, ""));

    function timeAgo(dateString: string): string {
        const minutes = (Date.now() - new Date(dateString).getTime()) / 1000 / 60;
        if (minutes < 2) return "Just now";
        let value = minutes;
        let unit = "minute";
        if (minutes >= 60 * 24) {
            value = minutes / 60 / 24;
            unit = "day";
        } else if (minutes >= 60) {
            value = minutes / 60;
            unit = "hour";
        }
        value = Math.trunc(value);
        return `${value} ${unit}${value === 1 ? "" : "s"} ago`;
    }

    const meta = $derived([source, timeAgo(publishedDate)].filter(Boolean).join(" · "));
</script>

<article class="story">
    <div class="text">
        <div class="top">
            {#if category && category !== "gma_null_category"}<Tag>{category}</Tag>{/if}
            <span class="meta" title={new Date(publishedDate).toString()}>{meta}</span>
        </div>
        <h3><a href={url} target="_blank" rel="noopener noreferrer">{title}</a></h3>
        {#if summary}<p>{summary}</p>{/if}
    </div>
    <div class="thumb">
        {#if image_url && !imageFailed}
            <img src={image_url} alt="" loading="lazy" onerror={() => (imageFailed = true)} />
        {:else}
            <span aria-hidden="true">{source}</span>
        {/if}
    </div>
</article>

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
    .top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-8) var(--space-12);
    }
    .top :global(.bp-tag) {
        font-size: var(--font-size-2xs);
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--accent);
        background: transparent;
        border-color: var(--accent);
        padding: var(--space-4) var(--space-8);
    }
    .meta {
        font: 400 var(--font-size-xs) var(--font-mono);
        color: var(--muted);
    }
    h3 {
        margin: 0;
        font-size: var(--font-size-5xl);
        font-weight: 500;
        line-height: 1.25;
        overflow-wrap: anywhere;
    }
    h3 a {
        color: var(--ink);
        text-decoration: none;
    }
    h3 a:hover {
        color: var(--accent);
    }
    p {
        margin: 0;
        max-width: 56ch;
        font-size: var(--font-size-xl);
        line-height: 1.65;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .thumb {
        flex: none;
        display: flex;
        align-items: flex-end;
        box-sizing: border-box;
        width: 168px;
        height: 126px;
        border: var(--border-hair) solid var(--ink);
        background: #e6ebe4;
        overflow: hidden;
    }
    .thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .thumb span {
        padding: var(--space-10);
        font: 400 var(--font-size-2xs) var(--font-mono);
        color: var(--muted);
        overflow-wrap: anywhere;
    }
    @media (max-width: 639px) {
        .story {
            gap: var(--space-16);
            padding: var(--space-24) 0;
        }
        h3 {
            font-size: var(--font-size-3xl);
        }
        p {
            display: none;
        }
        .thumb {
            width: 64px;
            height: 64px;
        }
        .thumb span {
            padding: var(--space-4);
        }
    }
</style>
