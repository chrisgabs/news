import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ fetch, data }) => {
    const response = await fetch("api/metadata", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (response.ok) {
        return { ...data, ...(await response.json()) };
    } else {
        return {
            ...data,
            "error": "fetching metadata"
        }
    }
};
