// Instagram gönderi bağlantısından gömme (embed) adresi üretir.
// Kabul edilen biçimler: instagram.com/p/<kod>, /reel/<kod>, /tv/<kod> (kullanıcı adı ön ekli olabilir).
export function instagramEmbed(url: string): string | null {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed/` : null;
}

export const tarihYaz = (d: Date) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
