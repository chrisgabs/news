<script lang="ts">
    import { Card, Tag } from "bayquen-brand";

    interface Props {
        title: string;
        author?: string;
        summary?: string;
        publishedDate: string;
        publisher?: string;
        url: string;
        image_url?: string;
        category?: string;
    }

    let { title, author = "", summary = "", publishedDate, publisher = "", url, image_url = "", category = "" }: Props = $props();

    let imageFailed = $state(false);

    const showAuthor = $derived(author !== "" && !author.endsWith("null_author"));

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

    const meta = $derived([publisher, timeAgo(publishedDate), showAuthor ? author : ""].filter(Boolean).join(" · "));
</script>

<div class="row">
    <Card>
        <div class="inner">
            <div class="text">
                <div class="meta" title={new Date(publishedDate).toString()}>{meta}</div>
                <h3><a href={url} target="_blank" rel="noopener noreferrer">{title}</a></h3>
                {#if summary}<p>{summary}</p>{/if}
                {#if category}<div class="tags"><Tag>{category}</Tag></div>{/if}
            </div>
            <div class="thumb">
                {#if image_url && !imageFailed}
                    <img src={image_url} alt="" loading="lazy" onerror={() => (imageFailed = true)} />
                {/if}
            </div>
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
        min-width: 0;
    }
    .meta {
        font: 400 10px var(--font-mono);
        color: var(--muted);
        margin-bottom: 4px;
    }
    h3 {
        margin: 0 0 4px;
        font-size: 15px;
        font-weight: 600;
        letter-spacing: -0.01em;
        line-height: 1.3;
        overflow-wrap: anywhere;
    }
    h3 a {
        color: var(--ink);
        text-decoration: none;
    }
    h3 a:hover {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    p {
        margin: 0;
        font-size: 12px;
        line-height: 17px;
        color: var(--text);
        display: -webkit-box;
        -webkit-line-clamp: 3;
        line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .tags {
        margin-top: 6px;
    }
    .tags :global(.bp-tag) {
        font-size: 11px;
        padding: 2px 6px;
    }
    .thumb {
        flex: none;
        width: 64px;
        height: 64px;
        box-sizing: border-box;
        border: var(--border-hair) solid var(--ink);
        background: var(--wash);
        overflow: hidden;
    }
    .thumb img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    @media (min-width: 761px) {
        .row :global(.body) {
            padding: 10px 12px;
        }
        .inner {
            gap: 14px;
        }
        h3 {
            font-size: 16px;
        }
        p {
            font-size: 13px;
            line-height: 19px;
        }
        .thumb {
            width: 120px;
            height: 120px;
        }
    }
</style>
