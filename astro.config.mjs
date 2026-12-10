// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.neknape.com.tr',
  // Ürün kartları üzerine gelince hedef sayfayı önceden yükler; kapı açılınca sayfa hazır olur.
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
