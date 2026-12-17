import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({
    pattern: ['**/*.md', '!SUMMARY.md'],
    base: './src/content/docs',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    toc: z.boolean().optional(),
    layout: z.enum(['doc', 'home']).default('doc'),
    /** Home layout only: show the sidebar (overrides siteConfig.homeSidebar). */
    sidebar: z.boolean().optional(),
    hero: z
      .object({
        title: z.string(),
        tagline: z.string().optional(),
        actions: z
          .array(z.object({ text: z.string(), link: z.string(), variant: z.enum(['primary', 'secondary']).default('primary') }))
          .default([]),
        image: z.object({ src: z.string(), alt: z.string() }).optional(),
      })
      .optional(),
  }),
});

export const collections = { docs };
