// Yönetim panelinin demo deposu. Panelde eklenen Instagram gönderileri ve kurum logoları
// bu tarayıcının hafızasında (localStorage) tutulur; site sayfaları bunları derlenmiş içeriğin yanına ekler.
// Gerçek kullanıma geçerken load/save bir veri servisine bağlanır, sayfalardaki kod aynı kalır.
import { instagramEmbed, tarihYaz } from './instagram';

export type DemoPost = { id: string; baglanti: string; urun: string; aciklama?: string; tarih: string };
export type DemoLogo = { id: string; ad?: string; logo: string };
export type DemoData = { posts: DemoPost[]; logos: DemoLogo[] };

const KEY = 'nk-panel-v1';

export function load(): DemoData {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { posts: Array.isArray(d.posts) ? d.posts : [], logos: Array.isArray(d.logos) ? d.logos : [] };
  } catch {
    return { posts: [], logos: [] };
  }
}

export function save(d: DemoData) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="text-brand" aria-hidden="true">${body}</svg>`;
const ARROW = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const IG = svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>');

/** InstagramPost.astro ile aynı görünümde bir gönderi kartı (li içeriği) üretir. */
export function postCardHtml(p: DemoPost, urun?: { title: string; href: string }) {
  const embed = instagramEmbed(p.baglanti);
  const d = new Date(p.tarih);
  const media = embed
    ? `<iframe src="${esc(embed)}" title="${esc(p.aciklama || 'Instagram gönderisi')}" loading="lazy" class="ig-frame w-full" scrolling="no"></iframe>`
    : `<a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="grid aspect-square place-items-center bg-mist font-semibold">Gönderiyi Instagram'da açın</a>`;
  const right = urun
    ? `<a href="${esc(urun.href)}" class="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand">${esc(urun.title)} ${ARROW}</a>`
    : `<a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand">${IG} Instagram'da aç</a>`;
  return `<figure class="ig-post flex flex-col bg-white p-3">${media}
    <figcaption class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 pt-3 text-sm text-ink-soft"><time datetime="${d.toISOString()}">${tarihYaz(d)}</time>${right}</figcaption>
    ${p.aciklama ? `<p class="px-1 pt-1 text-base">${esc(p.aciklama)}</p>` : ''}</figure>`;
}
