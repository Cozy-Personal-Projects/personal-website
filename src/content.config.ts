import { defineCollection, reference } from 'astro:content';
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
    /** Which filter it shows up under. */
    group: z.enum(['screens', 'print', 'logos']),
    /** What it's shown as. `cans` expects four labels side by side in one image. */
    look: z.enum(['window', 'map', 'cans', 'photo', 'sticker']),
  }),
});

// Longer pages about a project, at /stuff/<file name>. The text goes in the Markdown body.
const stories = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/stories' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
    projects: z.array(reference('projects')).min(1),
    /** Something to find in the dirt next to the text. */
    buried: z.enum(['worm', 'game', 'controller', 'bone', 'fossil']),
    /** Zoomed-in pieces of the image. `x` and `y` are the point to look at, in percent. */
    closeups: z.array(z.object({
      project: reference('projects'),
      x: z.number(),
      y: z.number(),
      zoom: z.number().min(1),
      caption: z.string(),
    })).default([]),
  }),
});

export const collections = { projects, stories };
