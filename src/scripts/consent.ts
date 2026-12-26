// Çerez onayı: Google Haritalar ve Instagram gömmeleri, ziyaretçi onay verene kadar yüklenmez.
// Onay bu tarayıcıda saklanır (zorunlu kayıt, çerez değil). "Çerez ayarları" bağlantısı pencereyi yeniden açar.
const KEY = 'nk-cerez-v1';
type Choice = 'kabul' | 'red';

const read = (): Choice | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'kabul' || v === 'red' ? v : null;
  } catch {
    return null;
  }
};
const write = (v: Choice) => {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* gizli sekme: yalnızca bu sayfa için geçerli */
  }
};

/** Tek bir gömmeyi yükler: iframe'e asıl adresini verir, yer tutucuyu gizler. */
function show(box: HTMLElement) {
  const f = box.querySelector<HTMLIFrameElement>('iframe[data-consent-src]');
  if (f && !f.src) f.src = f.dataset.consentSrc!;
  box.querySelector<HTMLElement>('[data-consent-ph]')?.setAttribute('hidden', '');
}

/** Sayfadaki (ya da sonradan eklenen) gömmeleri onaya göre hazırlar. */
export function scan(root: ParentNode = document) {
  const ok = read() === 'kabul';
  root.querySelectorAll<HTMLElement>('[data-consent]').forEach((box) => {
    if (ok) return show(box);
    const btn = box.querySelector<HTMLButtonElement>('[data-consent-load]');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => show(box));
    }
  });
}

const bar = document.querySelector<HTMLElement>('[data-cookie-bar]');
const open = () => {
  if (!bar) return;
  bar.hidden = false;
  document.documentElement.classList.add('has-cookie-bar');
};
const close = (v: Choice) => {
  write(v);
  if (bar) bar.hidden = true;
  document.documentElement.classList.remove('has-cookie-bar');
  if (v === 'kabul') scan();
};
bar?.querySelector('[data-cookie-accept]')?.addEventListener('click', () => close('kabul'));
bar?.querySelector('[data-cookie-reject]')?.addEventListener('click', () => close('red'));
document.querySelectorAll('[data-cookie-settings]').forEach((b) => b.addEventListener('click', open));
if (!read()) open();
scan();
