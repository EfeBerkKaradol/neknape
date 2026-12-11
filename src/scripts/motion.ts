// Sayfa hareketleri. Kütüphane yok; hepsi transform/opacity ve IntersectionObserver ile.
// "Hareketi azalt" açıksa içerik anında görünür, kayan ve dönen şeyler durur.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Görünür olunca beliren öğeler ---------- */
function setupReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal], [data-lines]');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Kayan rakamlı sayaçlar ---------- */
function setupOdometers() {
  const odos = document.querySelectorAll<HTMLElement>('[data-odo]');
  odos.forEach((odo) => {
    const value = odo.dataset.odo ?? '0';
    odo.textContent = '';
    odo.setAttribute('aria-hidden', 'true');
    [...value].forEach((ch, i) => {
      const col = document.createElement('span');
      col.className = 'odo-col';
      col.style.setProperty('--d', String(i));
      // her sütunda 0-9 iki tur, hedef rakam ikinci turda: daha uzun yuvarlanır
      for (let k = 0; k < 20; k++) {
        const s = document.createElement('span');
        s.textContent = String(k % 10);
        col.appendChild(s);
      }
      col.dataset.target = String(10 + Number(ch));
      odo.appendChild(col);
    });
  });
  const run = (odo: HTMLElement) =>
    odo.querySelectorAll<HTMLElement>('.odo-col').forEach((c) => {
      c.style.transform = `translateY(-${c.dataset.target}em)`;
    });
  if (reduce) {
    odos.forEach(run);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          run(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.6 },
  );
  odos.forEach((o) => io.observe(o));
}

/* ---------- Hero slider ---------- */
function setupHero() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
  const DURATION = 6500;
  let index = 0;
  let timer = 0;

  const show = (n: number) => {
    index = (n + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const on = i === index;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.querySelectorAll('a').forEach((a) => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    });
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === index);
      d.setAttribute('aria-current', i === index ? 'true' : 'false');
      const bar = d.querySelector<HTMLElement>('[data-bar]');
      if (bar) {
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(0)';
        if (i === index && !reduce) {
          bar.getBoundingClientRect();
          bar.style.transition = `transform ${DURATION}ms linear`;
          bar.style.transform = 'scaleX(1)';
        } else if (i === index) bar.style.transform = 'scaleX(1)';
      }
    });
    window.clearTimeout(timer);
    if (!reduce) timer = window.setTimeout(() => show(index + 1), DURATION);
  };

  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.clearTimeout(timer);
    else show(index);
  });
  show(0);
}

/* ---------- Kaydırmaya bağlı sahneler (tek rAF döngüsü) ---------- */
type Scene = () => void;
const scenes: Scene[] = [];

// Görsel kenarlardan açılarak tam genişliğe büyür
function setupExpand() {
  document.querySelectorAll<HTMLElement>('[data-expand]').forEach((el) => {
    const media = el.querySelector<HTMLElement>('[data-expand-media]');
    if (!media) return;
    scenes.push(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // bölüm ekranın altından girerken 0, ortasına gelince 1
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      const inset = (1 - p) * 9; // yüzde
      const radius = (1 - p) * 24;
      media.style.clipPath = `inset(${inset}% ${inset}% ${inset * 0.4}% ${inset}% round ${radius}px)`;
      const img = media.querySelector<HTMLElement>('img');
      if (img) img.style.transform = `scale(${1.15 - p * 0.15})`;
    });
  });
}

// Pinlenmiş yatay kaydırma: dikey kaydırma kartları yana taşır
function setupHorizontal() {
  document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
    const track = section.querySelector<HTMLElement>('[data-hscroll-track]');
    const bar = section.querySelector<HTMLElement>('[data-hscroll-bar]');
    if (!track) return;
    const size = () => {
      if (window.innerWidth < 1024) {
        section.style.height = '';
        track.style.transform = '';
        return 0;
      }
      const distance = Math.max(0, track.scrollWidth - window.innerWidth + 64);
      section.style.height = `${window.innerHeight + distance}px`;
      return distance;
    };
    let distance = size();
    window.addEventListener('resize', () => (distance = size()));
    scenes.push(() => {
      if (!distance) return;
      const r = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / distance));
      track.style.transform = `translate3d(${-p * distance}px,0,0)`;
      if (bar) bar.style.transform = `scaleX(${p})`;
    });
  });
}

// Hafif paralaks
function setupParallax() {
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = Number(el.dataset.parallax || 0.12);
    scenes.push(() => {
      const r = el.parentElement!.getBoundingClientRect();
      const center = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-center * amount).toFixed(1)}px, 0) scale(1.12)`;
    });
  });
}

function runScenes() {
  if (reduce || !scenes.length) return;
  let ticking = false;
  const tick = () => {
    scenes.forEach((s) => s());
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  tick();
}

/* ---------- Üst bant, header gölgesi, mobil menü ---------- */
function setupChrome() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const update = () => header?.classList.toggle('shadow-[0_8px_30px_rgba(0,0,0,0.08)]', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();

  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  btn?.addEventListener('click', () => {
    const open = menu?.classList.toggle('hidden') === false;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  });

  const items = [...document.querySelectorAll<HTMLElement>('[data-ticker] .ticker-item')];
  if (items.length > 1 && !reduce) {
    let i = 0;
    window.setInterval(() => {
      const cur = items[i];
      i = (i + 1) % items.length;
      const next = items[i];
      cur.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-100%)' }], { duration: 350, easing: 'ease-in' }).onfinish = () => {
        cur.classList.add('hidden');
        next.classList.remove('hidden');
        next.animate([{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
      };
    }, 4500);
  }
}

setupReveal();
setupOdometers();
setupHero();
setupExpand();
setupHorizontal();
setupParallax();
runScenes();
setupChrome();
