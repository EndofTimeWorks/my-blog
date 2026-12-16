import { getCollection } from "astro:content";
import { publicationCalendarDate } from "../lib/post-dates.mjs";

const ORIGIN = "https://blog.endoftime.works";

// Static post index, read by the terminal on https://endoftime.works.
export async function GET() {
    const posts = (await getCollection("blog"))
        .sort(
            (a, b) =>
                b.data.pubDate.valueOf() - a.data.pubDate.valueOf() ||
                b.id.localeCompare(a.id, "en", { numeric: true }),
        )
        .map((post) => ({
            slug: post.id,
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate.toISOString(),
            publicationDate: publicationCalendarDate(post.data.pubDate),
            url: `${ORIGIN}/posts/${post.id}`,
        }));

    return new Response(JSON.stringify(posts), {
        headers: { "Content-Type": "application/json" },
    });
}
