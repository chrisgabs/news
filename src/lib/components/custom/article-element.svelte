<script lang="ts">
    import { Tooltip } from "bits-ui";
    import { Trigger } from "../shad/ui/sheet";

    interface Props {
        title?: string;
        author?: string;
        summary?: string;
        publishedDate?: string;
        publisher?: string;
        url?: string;
        image_url?: string;
        category?: string;
    }

    let {
        title = "Title Title Title Title Title Title Title ",
        author = "author",
        summary = "summary",
        publishedDate = "date",
        publisher = "publisher",
        url = "/",
        image_url = "/",
        category = "category"
    }: Props = $props();

    
    let imageLoaded = $state(false);
    let publishedDate_localized = new Date(publishedDate);
    
    let showAuthor = !(author.length >= 11 && author.substring(author.length-11, author.length) == "null_author");
    
    let dbDate:Date = new Date(publishedDate);
    let currentDate:Date = new Date();

    let difference = $state(currentDate.getTime() - dbDate.getTime());
    let timeDifferenceLabel = $state("Just now");

    // Convert the difference from milliseconds to minutes
    const minutesDifference = difference / 1000 / 60;
    
    if (minutesDifference < 2) {
        difference = minutesDifference;
    }else if (minutesDifference < 60 ) { // minutes
        difference = minutesDifference;
        timeDifferenceLabel = "minutes";
    }else if((minutesDifference / 60) < 24) { // hours
        difference = (minutesDifference / 60);
        timeDifferenceLabel = "hours";
    }else { // days
        difference = ((minutesDifference / 60) / 24);
        timeDifferenceLabel = "days";
    }

    difference = Math.trunc(difference)
    // remove s (e.g. hours -> hour)
    if (timeDifferenceLabel !== "Just now" && difference === 1) {
        timeDifferenceLabel = timeDifferenceLabel.substring(0,timeDifferenceLabel.length-1)
    }
    
    const publisherIconMap:Record<string, string> = {
        "NoypiGeeks": "https://www.noypigeeks.com/wp-content/uploads/2020/02/NoypiGeeks-Logo-150x150.jpg",
        "Inquirer Technology": "https://newsinfo.inquirer.net/landing2017/images/favicon2.ico",
        "GMA News Online / SciTech / Science and Research": "https://images.gmanews.tv/icons/touch-icon-ipad-precomposed.png"
    }

</script>

<div class="flex group w-full rounded-md p-2">
    <div class="flex flex-row w-full gap-4 justify-between items-center">

        <div id="information" class="flex flex-col justify-between min-h-full w-full">
            <div class="flex flex-col gap-1.5">
                <div class="flex gap-1 items-center">
                    <figure class="aspect-square max-w-3 h-auto overflow-hidden bg-white">
                        <!-- <img src="/gradient.webp" alt="gradient" class="w-full h-full"/> -->
                        <img src={publisherIconMap[publisher]} alt="gradient" class="w-full h-full"/>
                    </figure>
                    <span class="text-xs truncate max-w-52 sm:max-w-full">
                        {publisher}
                    </span>
                </div>
                <a href="{url}" target="_blank" class="font-semibold text-lg leading-none tracking-wide text-wrap h-full group-hover:underline underline-offset-2 decoration-1">{title}</a>
            </div>
            <div class="flex gap-2 h-fit items-center mt-2 ">
                <div class="has-tooltip">
                    <span class="tooltip -mt-6 ml-1 p-1 text-xs bg-white border border-slate-300 shadow-md rounded-sm">{publishedDate_localized}</span>
                    <span class="text-xs leading-none">
                        {#if timeDifferenceLabel == "Just now"}
                            {timeDifferenceLabel}
                        {:else }
                            {difference} {timeDifferenceLabel} ago
                        {/if}
                    </span>
                </div>
                {#if showAuthor}
                    <div class="rounded-full w-1 h-1 mt-1 bg-slate-300"></div>
                    <div>
                        <span class="text-xs">
                                {author}
                        </span>
                    </div>
                {/if}
            </div>
        </div>

        <figure class="aspect-square max-w-24 min-w-24 rounded-sm h-auto overflow-hidden">
            <div class="{imageLoaded ? "hidden" : ""} rounded w-24 h-24 overflow-hidden bg-slate-200 animate-pulse"></div>
            <a href={url} target="_blank">
                <img
                    src={image_url == "" ? "/gradient.webp" : image_url} 
                    alt="gradient" 
                    class="h-full object-cover cursor-pointer"
                    onload={() => imageLoaded = true}
                    onerror={() => console.log("error loading image: " + image_url)}
                />
            </a>
        </figure>
    </div>
</div>

<style>
    .tooltip {
        @apply invisible absolute;
    }

    .has-tooltip:hover .tooltip {
        @apply visible z-50;
    }
</style>
