import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Ürün kategorileri: /urunler/<kategori>
const kategoriler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kategoriler' }),
  schema: () =>
    z.object({
      title: z.string(),
      summary: z.string().optional(),
      order: z.number().default(100),
      cover: z.string().optional(), // public/ altındaki görsel yolu
    }),
});

// Tekil ürünler: /urunler/<kategori>/<urun>
const urunler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/urunler' }),
  schema: () =>
    z.object({
      title: z.string(),
      kategori: reference('kategoriler'),
      // Eski sitedeki URL'yi korumak için slug elle verilebilir.
      slug: z.string().optional(),
      summary: z.string().optional(),
      order: z.number().default(100),
      cover: z.string().optional(), // public/ altındaki görsel yolu
    }),
});

export const collections = { kategoriler, urunler };
