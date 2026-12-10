import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { doorTypes } from './lib/doors';

// Ürün kategorileri: /urunler/<kategori>
const kategoriler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kategoriler' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().optional(),
      order: z.number().default(100),
      cover: image().optional(),
      // Bu kategoriye tıklanınca oynayacak kapı açılma animasyonu
      door: z.enum(doorTypes).default('seksiyonel'),
    }),
});

// Tekil ürünler: /urunler/<kategori>/<urun>
const urunler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/urunler' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kategori: reference('kategoriler'),
      // Eski sitedeki URL'yi korumak için slug elle verilebilir.
      slug: z.string().optional(),
      summary: z.string().optional(),
      order: z.number().default(100),
      cover: image().optional(),
      // Boş bırakılırsa kategorinin kapı animasyonu kullanılır
      door: z.enum(doorTypes).optional(),
    }),
});

export const collections = { kategoriler, urunler };
