import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const collections = {
  fields: defineCollection({
    loader: glob({ base: './src/content/fields', pattern: '*.md' }),
    schema: z.object({
      title: z.string(), prompt: z.string(), description: z.string(), professor: z.string(),
      order: z.number().int(), icon: z.enum(['orbit','telescope','layers','atom','prism','binary','network','dna']),
    }),
  }),
};
