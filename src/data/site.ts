// Firma bilgileri tek yerde. Header, footer, SEO ve iletişim sayfası buradan okur.
export const site = {
  name: 'Neknape Otomatik Kapı Sistemleri',
  shortName: 'Neknape',
  description:
    "Ankara'da seksiyonel kapı, endüstriyel kapı, hızlı PVC kapı, kepenk, fotoselli kapı, bariyer ve road blocker sistemleri. Keşif, montaj, bakım ve teknik servis.",
  url: 'https://www.neknape.com.tr',
  phone: '0312 394 53 53',
  phoneHref: 'tel:+903123945353',
  email: 'bilgi@neknape.com.tr',
  address: {
    street: 'Serhat Mah. 1123. Cad. No: 3/S',
    district: 'Yenimahalle',
    city: 'Ankara',
    country: 'TR',
  },
  social: {
    instagram: 'https://www.instagram.com/neknape_otomatik_kapi',
  },
} as const;

export const nav = [
  { href: '/', label: 'Anasayfa' },
  { href: '/hakkimizda', label: 'Kurumsal' },
  { href: '/urunler', label: 'Ürünler' },
  { href: '/iletisim', label: 'İletişim' },
] as const;
