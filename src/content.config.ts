import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/articles',
    generateId: ({ entry }) => {
      // Use full relative path as ID to avoid collisions
      // e.g. "methodologies/web-penetration/xss" instead of just "xss"
      return entry.replace(/\.md$/, '').replace(/[/\\]/g, '/');
    },
  }),
  schema: z.object({
    title: z.string(),
    section: z.string(),
    subsection: z.string().optional().default(''),
    slug: z.string(),
    readingTime: z.number().default(1),
    githubUrl: z.string().url().optional().default(''),
    description: z.string().optional().default(''),
  }),
});

export const collections = { articles };
