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
      // Yönetim panelinden eklenen saha fotoğrafları ("Yaptığımız işler")
      galeri: z
        .array(
          z.object({
            gorsel: z.string(),
            aciklama: z.string().nullish(),
            tarih: z.coerce.date().nullish(),
          }),
        )
        .nullish()
        .transform((v) => v ?? []),
      // Şartname, teknik kılavuz, kullanım şeması gibi indirilebilir dosyalar
      dokumanlar: z
        .array(
          z.object({
            baslik: z.string(),
            dosya: z.string(),
            tur: z.string().nullish(),
          }),
        )
        .nullish()
        .transform((v) => v ?? []),
    }),
});

// Referans logoları: src/content/referanslar/*.yml (yönetim panelinden eklenir)
const referanslar = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/referanslar' }),
  schema: () =>
    z.object({
      ad: z.string().nullish(),
      logo: z.string(),
      sira: z.number().default(100),
    }),
});

export const collections = { kategoriler, urunler, referanslar };
