// Yönetim panelinin deposu.
// - GitHub'a bağlı değilken (demo): eklenenler yalnızca bu tarayıcıda (localStorage) tutulur.
// - GitHub'a bağlıyken: eklenenler doğrudan depoya dosya olarak yazılır (tek commit), site 1-2 dakikada
//   kendini yeniden yayınlar. Yayına girene kadar kayıt bu tarayıcıda "bekleyen" olarak da tutulur,
//   böylece site sayfaları onu hemen gösterir; derlenmiş sayfada aynı kimlik görülünce tekrar eklenmez.
// Ek paket yok: GitHub'ın REST API'si tarayıcıdan fetch ile çağrılır.
import { instagramEmbed, tarihYaz } from './instagram';

export type DemoPost = { id: string; baglanti: string; urun: string; aciklama?: string; gorsel?: string; tarih: string; gonderildi?: boolean };
export type DemoLogo = { id: string; ad?: string; logo: string; gonderildi?: boolean };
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

/** Sıralanabilir, dosya adı olarak da kullanılan kimlik: 20261219-083912-k3f9a */
export const newId = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${Math.random().toString(36).slice(2, 7)}`;
};

/** Derlenmiş sayfada zaten bulunan kimlikler (data-id) çıkarılır: yayına girmiş kayıt iki kez görünmez. */
export function pending(built: Iterable<string>): DemoData {
  const set = new Set(built);
  const d = load();
  const next = { posts: d.posts.filter((p) => !set.has(p.id)), logos: d.logos.filter((l) => !set.has(l.id)) };
  if (next.posts.length !== d.posts.length || next.logos.length !== d.logos.length) save(next);
  return next;
}

/* ---------------- GitHub ---------------- */

export const REPO = 'EfeBerkKaradol/neknape';
const BRANCH = 'main';
const TOKEN_KEY = 'nk-github-token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (t: string) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function gh<T>(path: string, init: RequestInit = {}, token = getToken()): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (!res.ok) {
    const msg = res.status === 401 ? 'Anahtar geçersiz ya da süresi dolmuş.' : res.status === 403 || res.status === 404 ? 'Anahtarın bu depoya yazma izni yok.' : `GitHub hatası (${res.status}).`;
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

/** Anahtarın bu depoya yazabildiğini doğrular. */
export async function verifyToken(token: string) {
  const r = await gh<{ permissions?: { push?: boolean } }>(`/repos/${REPO}`, {}, token);
  if (!r.permissions?.push) throw new Error('Anahtarın bu depoya yazma izni yok. "Contents: Read and write" iznini verin.');
}

/** Metni base64'e çevirir (Türkçe karakterler UTF-8 olarak). */
export const textB64 = (s: string) => {
  let bin = '';
  new TextEncoder().encode(s).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
};

/**
 * Dosyaları tek commit ile ekler/siler (Git Data API).
 * add: depo içi yol + base64 içerik. remove: silinecek yollar.
 */
export async function commitFiles(message: string, add: { path: string; b64: string }[], remove: string[] = []) {
  const ref = await gh<{ object: { sha: string } }>(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
  const parent = await gh<{ tree: { sha: string } }>(`/repos/${REPO}/git/commits/${ref.object.sha}`);
  const blobs = await Promise.all(
    add.map((f) => gh<{ sha: string }>(`/repos/${REPO}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: f.b64, encoding: 'base64' }) })),
  );
  const tree = await gh<{ sha: string }>(`/repos/${REPO}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: parent.tree.sha,
      tree: [
        ...add.map((f, i) => ({ path: f.path, mode: '100644', type: 'blob', sha: blobs[i].sha })),
        ...remove.map((path) => ({ path, mode: '100644', type: 'blob', sha: null })),
      ],
    }),
  });
  const commit = await gh<{ sha: string }>(`/repos/${REPO}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] }),
  });
  await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;

export const postYaml = (p: DemoPost) =>
  [`baglanti: ${q(p.baglanti)}`, `urun: ${q(p.urun)}`, p.aciklama ? `aciklama: ${q(p.aciklama)}` : '', p.gorsel ? `gorsel: ${q(p.gorsel)}` : '', `tarih: ${p.tarih}`].filter(Boolean).join('\n') + '\n';

export const logoYaml = (ad: string, logo: string) => `ad: ${q(ad)}\nlogo: ${logo}\nsira: 1000\n`;

/* ---------------- Site sayfaları için kart ---------------- */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="text-brand" aria-hidden="true">${body}</svg>`;
const ARROW = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const IGW = svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>').replace('text-brand', 'text-white').replace(/14/g, '18');
const IG = svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>');

/** InstagramPost.astro ile aynı görünümde bir gönderi kartı (li içeriği) üretir. */
export function postCardHtml(p: DemoPost, urun?: { title: string; href: string }) {
  const embed = instagramEmbed(p.baglanti);
  const d = new Date(p.tarih);
  const media = p.gorsel
    ? `<a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="ig-img group relative block overflow-hidden" aria-label="Gönderiyi Instagram'da açın"><img src="${esc(p.gorsel)}" alt="${esc(p.aciklama || 'Instagram gönderisi görseli')}" loading="lazy" class="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /><span class="ig-badge">${IGW}</span></a>`
    : embed
    ? `<div class="relative" data-consent><iframe data-consent-src="${esc(embed)}" title="${esc(p.aciklama || 'Instagram gönderisi')}" loading="lazy" class="ig-frame w-full" scrolling="no"></iframe>
      <div class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-mist p-6 text-center" data-consent-ph>${IG.replace(/14/g, '28')}
      <p class="max-w-[16rem] text-sm text-ink-soft">Bu gönderi Instagram'dan yüklenir. Instagram çerez kullanabilir.</p>
      <button type="button" class="btn" data-consent-load>Gönderiyi göster</button>
      <a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="text-sm font-semibold hover:text-brand">Instagram'da aç</a></div></div>`
    : `<a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="grid aspect-square place-items-center bg-mist font-semibold">Gönderiyi Instagram'da açın</a>`;
  const right = urun
    ? `<a href="${esc(urun.href)}" class="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand">${esc(urun.title)} ${ARROW}</a>`
    : `<a href="${esc(p.baglanti)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand">${IG} Instagram'da aç</a>`;
  return `<figure class="ig-post flex flex-col bg-white p-3">${media}
    <figcaption class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 pt-3 text-sm text-ink-soft"><time datetime="${d.toISOString()}">${tarihYaz(d)}</time>${right}</figcaption>
    ${p.aciklama ? `<p class="px-1 pt-1 text-base">${esc(p.aciklama)}</p>` : ''}</figure>`;
}
