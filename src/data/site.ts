// Firma bilgileri ve anasayfa içerikleri tek yerde.
// Metinler neknape.com.tr'deki mevcut kurumsal yazıdan alındı; rakamlar sitedeki gerçek verilerden sayıldı.

export const site = {
  name: 'Neknape Otomatik Kapı Sistemleri',
  shortName: 'Neknape',
  description:
    "Ankara'da seksiyonel kapı, endüstriyel kapı, hızlı PVC kapı, kepenk, fotoselli kapı, bariyer ve road blocker. Keşif, montaj, bakım ve teknik servis tek ekipte.",
  url: 'https://www.neknape.com.tr',
  phone: '0312 394 53 53',
  phoneHref: 'tel:+903123945353',
  email: 'bilgi@neknape.com.tr',
  // WhatsApp Business numarası: ülke koduyla, boşluksuz (ör. 905xxxxxxxxx). Değiştirmek için yalnızca burayı düzenleyin.
  // Şimdilik bu numaraya yönlenir (kullanıcının 2026-12-26 tarihli isteği).
  whatsapp: '905532049375',
  whatsappText: 'Merhaba, web sitenizden yazıyorum. Kapı sistemleri hakkında bilgi almak istiyorum.',
  // İletişim formu Web3Forms ile doğrudan e-postaya gider (bilgi@neknape.com.tr). Anahtar web3forms.com'da bu
  // adres girilerek ücretsiz alınır; herkese açık olması sorun değildir. Boşsa form e-posta uygulamasını açar.
  formKey: '4094ac73-870d-42a4-b09f-469ed0127c58',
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

export const whatsappHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappText)}`;

export const nav = [
  { href: '/', label: 'Anasayfa' },
  { href: '/hakkimizda', label: 'Kurumsal' },
  { href: '/urunler', label: 'Ürünler' },
  { href: '/sahadan-haberler', label: 'Sahadan Haberler' },
  { href: '/iletisim', label: 'İletişim' },
] as const;

// Üst banttaki dönen duyurular

// Üst şeritte sırayla tek tek görünen duyurular (söz şeridinin maddeleri de bu akışa katılır)
export const announcements = [
  { strong: 'Ücretsiz keşif', text: 'Sahanızı yerinde inceleyip net teklif hazırlıyoruz.', href: '/iletisim', cta: 'Keşif planlayın' },
  { strong: '7/24 teknik servis', text: 'Montaj sonrası periyodik bakım ve arıza desteği.', href: '/iletisim', cta: 'Servis çağırın' },
  { strong: 'Türkiye geneli', text: 'Ankara merkezli, tüm Türkiye’de montaj ve servis ağı.', href: '/hakkimizda', cta: 'Bizi tanıyın' },
] as const;

// Hero slider. light = ince yazılan ilk satır, bold = kalın ikinci satır.
// side: yazının durduğu taraf (geniş ekran). Görseldeki asıl kapı diğer tarafta kalır.
export const heroSlides = [
  {
    image: '/img/hero/endustriyel',
    side: 'right', // yazı kapının olmadığı tarafta
    top: true,
    focus: '22% 100%', // dar ekranda kapı kadrajda kalsın
    light: 'Fabrikanızın kapısı',
    bold: 'vardiyaya yetişsin',
    text: 'Endüstriyel seksiyonel kapı, yükleme körüğü ve rampa sistemlerini keşiften montaja kendi ekibimizle kuruyoruz.',
    href: '/urunler/endustriyel-kapilar',
  },
  {
    image: '/img/hero/konut',
    side: 'right', // yazı kapının olmadığı tarafta
    focus: '18% 100%', // dar ekranda kapı kadrajda kalsın
    light: 'Evinizin garajı',
    bold: 'sessizce açılsın',
    text: 'Yalıtımlı garaj kapıları, motorlu bahçe kapıları ve otomatik panjurlar. Ölçü, montaj ve bakım tek muhatapta.',
    href: '/urunler/garaj-kapilari',
  },
  {
    image: '/img/hero/doner',
    side: 'left', // yazı kapının olmadığı tarafta
    focus: '75% 100%', // dar ekranda kapı kadrajda kalsın
    light: 'Binanızın girişi',
    bold: 'misafiri karşılasın',
    text: 'Hastane, AVM ve oteller için fotoselli kayar, döner ve hermetik kapılar.',
    href: '/urunler/radarli-kapilar',
  },
  {
    image: '/img/hero/depo',
    side: 'right', // yazı kapının olmadığı tarafta
    top: true, // kepenkler alt yarıda: yazı gökyüzüne çıkar
    focus: '30% 100%', // dar ekranda kapı kadrajda kalsın
    light: 'Deponuzun kepengi',
    bold: 'yıllarca çalışsın',
    text: 'Çelik, alüminyum ve kristal kepenk sistemleri; motorlu ya da manuel, hepsine montaj ve servis.',
    href: '/urunler/kepenk-sistemleri',
  },
] as const;

// Sayfanın en üstündeki kayan söz şeridi
export const promises = [
  { icon: 'search', label: 'Ücretsiz keşif' },
  { icon: 'users', label: 'Kendi montaj ekibimiz' },
  { icon: 'wrench', label: '7/24 teknik servis' },
  { icon: 'map', label: 'Türkiye geneli montaj' },
] as const;

// Sayaçlar. Hepsi gerçek: 13 ürün grubu sitede, 63 referans logosu sitede sayıldı.
export const stats = [
  { value: 13, suffix: '', prefix: '', label: 'Ürün grubu', note: 'Garaj kapısından road blocker’a' },
  { value: 60, suffix: '+', prefix: '', label: 'Kurumsal referans', note: 'Bankalardan savunma sanayine' },
  { value: 24, suffix: '', prefix: '7/', label: 'Teknik servis', note: 'Montaj sonrası bakım ve arıza' },
] as const;

// Pinlenmiş yatay kaydırma: hizmet verilen sektörler
export const sectors = [
  { title: 'Konut ve siteler', text: 'Villa garajları, site girişleri, bahçe kapıları ve otomatik panjurlar.', image: '/img/hero/konut-960.webp' },
  { title: 'Fabrikalar', text: 'Yüksek kullanım kapasitesi ve büyük açıklıklar için endüstriyel kapılar.', image: '/img/urun/endustriyel-kapilar.webp' },
  { title: 'Lojistik depoları', text: 'Yükleme körüğü, rampa ve hızlı PVC kapı birlikte, tek projede.', image: '/img/urun/yukleme-korukleri-ve-rampa-sistemleri.webp' },
  { title: 'AVM, otel, hastane', text: 'Fotoselli kayar, döner ve hermetik kapılarla hijyenik, konforlu girişler.', image: '/img/urun/radarli-kapilar.webp' },
  { title: 'Savunma ve kamu', text: 'Road blocker, bariyer ve plaka tanıma ile kontrollü araç girişi.', image: '/img/urun/road-blocker.webp' },
  { title: 'Havacılık', text: 'Uçak ve büyük araç hangarları için geniş açıklıklı hangar kapıları.', image: '/img/urun/hangar-kapisi.webp' },
] as const;

export const districts = [
  'Yenimahalle', 'Çankaya', 'Keçiören', 'Etimesgut', 'Sincan', 'Mamak', 'Altındağ', 'Gölbaşı', 'Pursaklar', 'Kahramankazan',
] as const;

// Süreç (koyu bölüm)
export const process = [
  { title: 'Ücretsiz keşif', text: 'Girişinizi yerinde inceliyor, ölçü alıyor, kullanım sıklığını ve zemini değerlendiriyoruz.' },
  { title: 'Ürün seçimi ve teklif', text: 'Satmak için değil, çözmek için seçiyoruz: ihtiyaca uygun kapıyı ve motoru net fiyatla sunuyoruz.' },
  { title: 'Montaj ve devreye alma', text: 'Kurulumu kendi ekibimiz yapıyor, sistemi test edip çalışır halde teslim ediyor.' },
  { title: 'Bakım ve teknik servis', text: 'Periyodik bakımı biz üstleniyoruz; arızada 7/24 ulaşabileceğiniz bir ekip var.' },
] as const;

// Referans logoları: public/img/referans altında (mevcut siteden alındı).
export const referenceCount = 63;

// Çözüm ortaklarımız: ürünlerini kurduğumuz ve birlikte çalıştığımız markalar (ürün sayfaları ve Kurumsal)
export const partners = [
  { ad: 'Maygis', logo: '/img/ortaklar/maygis.webp', href: 'https://www.maygis.com.tr' },
  { ad: 'BFT', logo: '/img/ortaklar/bft.webp' },
  { ad: 'Nice', logo: '/img/ortaklar/nice.webp' },
  { ad: 'Optima', logo: '/img/ortaklar/optima.webp' },
  { ad: 'Somfy', logo: '/img/ortaklar/somfy.webp' },
  { ad: 'Mosel', logo: '/img/ortaklar/mosel.webp' },
  { ad: 'Goxu', logo: '/img/ortaklar/goxu.webp' },
] as const;
