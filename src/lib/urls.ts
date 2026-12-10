import type { CollectionEntry } from 'astro:content';

export const kategoriUrl = (k: CollectionEntry<'kategoriler'>) => `/urunler/${k.id}`;

export const urunSlug = (u: CollectionEntry<'urunler'>) =>
  u.data.slug ?? u.id.split('/').pop()!;

export const urunUrl = (u: CollectionEntry<'urunler'>) =>
  `/urunler/${u.data.kategori.id}/${urunSlug(u)}`;
