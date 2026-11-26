import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(), prompt: z.string(), description: z.string(), professor: z.string(),
  order: z.number().int(), icon: z.enum(['orbit','telescope','layers','atom','prism','binary','network','dna']),
});
const entries = (base: string) => defineCollection({ loader: glob({ base, pattern: '*.md' }), schema });
export const collections = {
  fields: entries('./src/content/fields'),
  'fields-en': entries('./src/content/fields-en'),
};
