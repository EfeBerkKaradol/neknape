# Neknape web sitesi

[neknape.com.tr](https://www.neknape.com.tr) için yeni site. Neknape, Ankara'da otomatik kapı, endüstriyel kapı, kepenk, bariyer ve road blocker sistemleri satan ve kuran bir firma.

## Teknoloji

- **[Astro](https://astro.build)**: Statik HTML üretir, sayfalarda varsayılan olarak JavaScript yoktur. Bu yüzden hızlıdır ve SEO'da iyi sonuç verir. Ürün ve kategoriler Markdown dosyalarında durur, böylece kod bilmeyen biri de içerik ekleyebilir. Gerektiğinde tek bir bileşen React veya Vue ile etkileşimli yapılabilir.
- **Tailwind CSS v4**: Stil için. Renk ve font token'ları `src/styles/global.css` içindeki `@theme` bloğunda.
- **TypeScript** ve `astro check`: İçerik şeması ve tip kontrolü build sırasında çalışır.
- **@astrojs/sitemap**: `sitemap-index.xml` otomatik üretilir.

Çıktı tamamen statiktir (`dist/`). Netlify, Vercel, Cloudflare Pages ya da herhangi bir klasik hosting'e yüklenebilir.

## Komutlar

Node 22 veya üstü gerekir.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # tip kontrolü + dist/ çıktısı
npm run preview   # build çıktısını yerelde açar
```

## Klasör yapısı

```
src/
  data/site.ts              Firma bilgileri (telefon, adres, menü). Tek yerden düzenlenir.
  content.config.ts         Kategori ve ürün şemaları
  content/kategoriler/*.md  Ürün grupları  -> /urunler/<kategori>
  content/urunler/<kategori>/*.md  Ürünler -> /urunler/<kategori>/<urun>
  layouts/BaseLayout.astro  <head>, SEO etiketleri, LocalBusiness JSON-LD
  components/               Header, Footer, ProductCard
  pages/                    Sayfalar (dosya adı = URL)
  styles/global.css         Tailwind ve tasarım token'ları
public/                     Olduğu gibi kopyalanan dosyalar (favicon, robots.txt)
```

## İçerik ekleme

Yeni ürün için `src/content/urunler/<kategori>/` altına bir `.md` dosyası ekleyin:

```md
---
title: Seksiyonel Garaj Kapısı
kategori: garaj-kapilari
summary: Kısa açıklama (kartlarda ve meta description'da görünür)
order: 10
---

Ürün açıklaması burada.
```

## Kapı açılma geçişleri

Ürün kartına tıklanınca yeni sayfa kapalı bir kapının arkasında açılır; kapı hızla açılır ve en sonda tamamen kaybolur (seksiyonel kapı panelleri ray üzerinde tek tek yukarı kalkıp tavana yatar, fotoselli kapı yana kayar, bariyer kolu kalkar...). Animasyonlar saf CSS ve küçük bir inline script ile çalışır, kütüphane yok.

- Hangi kategoride hangi kapının oynayacağı kategori dosyasındaki `door:` alanında (ör. `door: seksiyonel`). Ürün dosyasına `door:` yazılırsa onu ezer.
- Türler: `src/lib/doors.ts`, görünüm: `src/styles/doors.css`, davranış: `src/components/DoorTransition.astro`.
- "Hareketi azalt" tercihi açık olan ziyaretçilerde animasyon oynamaz.

## URL'ler

Eski sitedeki adresler korunuyor (`/hakkimizda`, `/urunler/...`, `/iletisim`), böylece Google sıralaması kaybolmaz. Eski sitede "Rampa Sistemleri" ürünü `/urunler/yukleme-korukleri-ve-rampa-sistemleri/pompa-sistemleri` adresinde olduğu için o ürünün `slug` alanı elle verildi.

## Durum

Bu bir iskelet. Tasarım, görseller, ürün metinleri, referans logoları ve iletişim formu henüz eklenmedi (`TODO` yorumlarına bakın).
