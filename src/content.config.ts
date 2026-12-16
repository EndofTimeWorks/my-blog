import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { parsePostDate } from "./lib/post-dates.mjs";

// Keep calendar dates distinct from timestamps until they are normalised.
const postDate = z.string().transform((value, ctx) => {
  try {
    return parsePostDate(value);
  } catch (error) {
    ctx.addIssue({
      code: "custom",
      message: error instanceof Error ? error.message : "Invalid publication date.",
    });
    return z.NEVER;
  }
});

const blog = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: postDate,
      heroImage: image().optional(),
      archiveDate: postDate.optional(),
      series: z.string().optional(),
      seriesOrder: z.number().int().positive().optional(),
    }),
});

export const collections = { blog };
