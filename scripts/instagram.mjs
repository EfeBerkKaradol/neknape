// "Son yapılan işler" için Instagram gönderilerini derlemeden önce çeker.
//
// Kullanım: INSTAGRAM_TOKEN=... node scripts/instagram.mjs
// Token yoksa hiçbir şey yapmaz; site, ürün galerilerindeki fotoğraflarla devam eder.
//
// Token: Meta geliştirici panelinde "Instagram API with Instagram Login" ile
// @neknape_otomatik_kapi (Business ya da Creator hesap) için alınan uzun ömürlü erişim anahtarı.
// GitHub'da Settings → Secrets and variables → Actions → INSTAGRAM_TOKEN olarak kaydedilir.
//
// Instagram'ın görsel adresleri birkaç gün sonra geçersiz olduğu için görseller indirilip
// public/instagram/ altına konur ve site bu kopyaları gösterir.
import fs from 'node:fs/promises';
import path from 'node:path';

const token = process.env.INSTAGRAM_TOKEN;
const LIMIT = 8;
const root = process.cwd();
const outJson = path.join(root, 'src/data/instagram.json');
const outDir = path.join(root, 'public/instagram');

if (!token) {
  console.log('[instagram] INSTAGRAM_TOKEN yok, atlanıyor.');
  process.exit(0);
}

const api = 'https://graph.instagram.com';

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

try {
  // Uzun ömürlü anahtar 60 gün geçerli; her derlemede süresini uzatmayı dener (24 saatten eski olmalı).
  await getJson(`${api}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`).catch((e) =>
    console.log('[instagram] anahtar yenilenemedi (önemli değil):', String(e).slice(0, 160)),
  );

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  const data = await getJson(`${api}/me/media?fields=${fields}&limit=${LIMIT * 2}&access_token=${encodeURIComponent(token)}`);

  await fs.mkdir(outDir, { recursive: true });
  const posts = [];
  for (const m of data.data ?? []) {
    if (posts.length >= LIMIT) break;
    const src = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
    if (!src) continue;
    const res = await fetch(src);
    if (!res.ok) continue;
    const file = `${m.id}.jpg`;
    await fs.writeFile(path.join(outDir, file), Buffer.from(await res.arrayBuffer()));
    posts.push({
      id: m.id,
      link: m.permalink,
      aciklama: (m.caption ?? '').split('\n')[0].slice(0, 140),
      gorsel: `/instagram/${file}`,
      tarih: m.timestamp,
      video: m.media_type === 'VIDEO',
    });
  }
  await fs.writeFile(outJson, JSON.stringify({ guncelleme: new Date().toISOString(), posts }, null, 2) + '\n');
  console.log(`[instagram] ${posts.length} gönderi alındı.`);
} catch (e) {
  // Instagram'a ulaşılamazsa derleme durmaz; bölüm ürün galerileriyle dolar.
  console.log('[instagram] gönderiler alınamadı:', String(e).slice(0, 300));
}
