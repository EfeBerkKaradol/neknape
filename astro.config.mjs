// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Varsayılan: gerçek alan adı, kök dizin. GitHub Pages önizlemesinde workflow
// SITE_URL=https://efeberkkaradol.github.io ve BASE_PATH=/neknape verir.
const site = process.env.SITE_URL || 'https://www.neknape.com.tr';
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

// Kodda bağlantılar ve görseller köke göre yazılı (/urunler, /img/...).
// Site bir alt klasörde yayınlanıyorsa, derleme bitince HTML'deki bu yollara önek eklenir.
// Kök dizinde (yerel geliştirme, gerçek alan adı) hiçbir şey değişmez.
/** @returns {import('astro').AstroIntegration} */
function basePrefix() {
  return {
    name: 'base-prefix',
    hooks: {
      'astro:build:done': ({ dir }) => {
        if (base === '/') return;
        const prefix = base.slice(0, -1); // "/neknape"
        /** @param {string} url */
        const fix = (url) => (url.startsWith('/') && !url.startsWith('//') && !url.startsWith(base) && url !== prefix ? prefix + url : url);
        /** @param {string} d @returns {string[]} */
        const walk = (d) =>
          fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
        for (const file of walk(fileURLToPath(dir)).filter((f) => f.endsWith('.html'))) {
          let html = fs.readFileSync(file, 'utf8');
          html = html.replace(/\b(href|src|action|poster|data-src)="([^"]*)"/g, (m, attr, url) => `${attr}="${fix(url)}"`);
          html = html.replace(/\bsrcset="([^"]*)"/g, (m, /** @type {string} */ set) => `srcset="${set.split(',').map((/** @type {string} */ part) => part.trim().replace(/^(\S+)/, (/** @type {string} */ u) => fix(u))).join(', ')}"`);
          html = html.replace(/url\((['"]?)(\/[^)'"]*)\1\)/g, (m, q, url) => `url(${q}${fix(url)}${q})`);
          fs.writeFileSync(file, html);
        }
      },
    },
  };
}

// Yönetim paneli demo modunda (test-repo) açılışta boş gelmesin diye mevcut ürün ve referans
// dosyaları derlemede dist/admin/seed altına kopyalanır, panel bunları ilk girişte yükler.
/** @returns {import('astro').AstroIntegration} */
function adminSeed() {
  return {
    name: 'admin-seed',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = path.join(fileURLToPath(dir), 'admin/seed');
        /** @param {string} d @returns {string[]} */
        const walk = (d) =>
          fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : [];
        const files = ['src/content/urunler', 'src/content/referanslar'].flatMap((d) => walk(d)).filter((f) => /\.(md|yml)$/.test(f));
        for (const f of files) {
          fs.mkdirSync(path.join(out, path.dirname(f)), { recursive: true });
          fs.copyFileSync(f, path.join(out, f));
        }
        fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ files: files.map((f) => f.split(path.sep).join('/')) }, null, 1));
      },
    },
  };
}

export default defineConfig({
  site,
  base,
  // Ürün kartları üzerine gelince hedef sayfayı önceden yükler; kapı açılınca sayfa hazır olur.
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap(), basePrefix(), adminSeed()],
  vite: { plugins: [tailwindcss()] },
});
