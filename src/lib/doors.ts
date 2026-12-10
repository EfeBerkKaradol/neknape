// Ürün kartına tıklanınca oynayan kapı geçişlerinin türleri.
// Görünüm: src/styles/doors.css, davranış: src/components/DoorTransition.astro
export const doorTypes = [
  'seksiyonel', // garaj kapısı: paneller ray üzerinde yukarı ve tavana kıvrılır
  'endustriyel', // endüstriyel seksiyonel kapı: pencere sıralı, kalın paneller
  'kepenk', // çelik kepenk: lameller yukarıdaki kutuya sarılır
  'panjur', // beyaz alüminyum panjur
  'hizli-pvc', // hızlı PVC kapı: perde çok hızlı yukarı kalkar
  'surgulu-cam', // fotoselli cam kapı: iki kanat yana kayar
  'hangar', // hangar kapısı: büyük metal kanatlar yana kayar
  'bahce', // bahçe kapısı: iki kanat içeri doğru açılır
  'yangin', // çift kanatlı yangın kapısı
  'yangin-tek', // tek kanatlı yangın kapısı
  'bariyer', // bariyer kolu yukarı kalkar
  'road-blocker', // blok zemine iner
] as const;

export type DoorType = (typeof doorTypes)[number];
