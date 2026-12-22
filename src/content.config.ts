import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    kind: z.string(),
    year: z.number().int(),
    image: image(),
    note: z.string(),
    /** Position in the gallery, lowest first. */
    order: z.number(),
  }),
});

export const collections = { projects };
