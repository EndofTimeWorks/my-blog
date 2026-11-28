import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      heroImage: image().optional(),
      archiveDate: z.coerce.date().optional(),
      series: z.string().optional(),
      seriesOrder: z.number().int().positive().optional(),
    }),
});

export const collections = { blog };
