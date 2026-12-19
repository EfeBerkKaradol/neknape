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

/* ---------- Kendi kendine yavaşça kayan şerit (anasayfa ürünleri) ---------- */
// Kartlar iki kez dizilir; ilk tur bitince konum sessizce başa sarılır, şerit hiç bitmez.
// Fare üstündeyken, dokunurken, klavye odağındayken ve elle kaydırdıktan kısa süre sonrasına kadar durur.
function setupSlider() {
  document.querySelectorAll<HTMLElement>('[data-slider]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-slider-track]')!;
    const cards = [...track.querySelectorAll<HTMLElement>('[data-slide-card]')];
    const count = cards.length / 2;
    const SPEED = 28; // px/sn
    let pos = track.scrollLeft;
    let hold = 0; // bu zamana kadar bekle
    let hover = false;
    let visible = false;
    let last = 0;

    const loopWidth = () => cards[count].offsetLeft - cards[0].offsetLeft;
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const pause = (ms: number) => (hold = performance.now() + ms);
    const wrap = () => {
      const w = loopWidth();
      if (track.scrollLeft >= w) track.scrollLeft -= w;
      else if (track.scrollLeft <= 0 && w) track.scrollLeft += w;
      pos = track.scrollLeft;
    };

    const go = (dir: number) => {
      pause(4000);
      wrap();
      track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    };
    root.querySelector('[data-slider-prev]')?.addEventListener('click', () => go(-1));
    root.querySelector('[data-slider-next]')?.addEventListener('click', () => go(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', () => { hover = false; pos = track.scrollLeft; });
    track.addEventListener('pointerdown', () => pause(3000));
    track.addEventListener('touchstart', () => pause(3000), { passive: true });
    track.addEventListener('wheel', () => pause(2500), { passive: true });
    root.addEventListener('focusin', () => pause(1e9));
    root.addEventListener('focusout', () => pause(1500));
    // elle kaydırma bitince sonsuz döngüyü koru
    track.addEventListener('scroll', () => { if (performance.now() < hold || hover) wrap(); }, { passive: true });

    if (reduce) return;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      if (visible && !hover && t > hold && !document.hidden) {
        if (Math.abs(track.scrollLeft - pos) > 2) pos = track.scrollLeft; // elle kaydırıldıysa oradan devam
        pos += SPEED * dt;
        const w = loopWidth();
        if (pos >= w) pos -= w;
        track.scrollLeft = pos;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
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

// Kaydırınca kalkan kapı: kanat rayında yukarı kalkar, içeriden ışık sızar,
// kamera açıklıktan içeri girer, söz belirir. (components/home/DoorReveal.astro)
function setupDoorReveal() {
  const section = document.querySelector<HTMLElement>('[data-door-reveal]');
  if (!section) return;
  const pin = section.querySelector<HTMLElement>('[data-door-pin]')!;
  const stage = section.querySelector<HTMLElement>('[data-door-stage]')!;
  const leaf = section.querySelector<HTMLElement>('[data-door-leaf]')!;
  const glow = section.querySelector<HTMLElement>('[data-door-glow]')!;
  const shade = section.querySelector<HTMLElement>('[data-door-shade]')!;
  const dim = section.querySelector<HTMLElement>('[data-door-dim]')!;
  const intro = section.querySelector<HTMLElement>('[data-door-intro]')!;
  const promise = section.querySelector<HTMLElement>('[data-door-promise]')!;
  const lines = [...section.querySelectorAll<HTMLElement>('[data-door-line]')];
  const sub = section.querySelector<HTMLElement>('[data-door-sub]')!;
  const ar = Number(stage.dataset.aspect);
  const [ox, oy, ow, oh] = stage.dataset.open!.split(',').map(Number);

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  // Ölçüler: sahne ekranı kaplar, kapı ekranın ortasına (biraz aşağıya) oturur
  let pw = 0, ph = 0, sw = 0, sh = 0, tx0 = 0, ty0 = 0, cx = 0, cy = 0, zoom = 1;
  const size = () => {
    pw = pin.clientWidth;
    ph = pin.clientHeight;
    sw = Math.max(pw, ph * ar);
    sh = sw / ar;
    cx = (ox + ow / 2) * sw; // açıklığın merkezi, sahne içinde
    cy = (oy + oh / 2) * sh;
    tx0 = Math.min(0, Math.max(pw - sw, pw / 2 - cx));
    ty0 = Math.min(0, Math.max(ph - sh, ph * 0.6 - cy));
    // açıklık ekranı taşana kadar yaklaş
    zoom = Math.max(pw / (ow * sw), ph / (oh * sh)) * 1.12;
    stage.style.setProperty('--stage-w', `${sw}px`);
    stage.style.setProperty('--stage-h', `${sh}px`);
    stage.style.transformOrigin = `${cx}px ${cy}px`;
  };
  size();
  window.addEventListener('resize', size);

  // Floresanlar bölüm ekrana girince bir kez titreyerek yanar
  stage.classList.add('is-dark');
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    stage.classList.replace('is-dark', 'is-lit');
    io.disconnect();
  }, { threshold: 0.25 }).observe(pin);

  scenes.push(() => {
    const r = section.getBoundingClientRect();
    const distance = section.offsetHeight - pin.offsetHeight;
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = clamp((72 - r.top) / distance);

    // 1. giriş yazısı çekilir
    const iOut = range(p, 0.03, 0.15);
    intro.style.opacity = String(1 - iOut);
    intro.style.transform = `translate3d(0, ${-iOut * 40}px, 0)`;
    shade.style.opacity = String(1 - range(p, 0.05, 0.3));

    // 2. kanat rayında kalkar (motor yavaş kalkar, yavaş durur)
    const d = ease(range(p, 0.08, 0.5));
    leaf.style.transform = `translate3d(0, ${-d * 101}%, 0)`;
    leaf.style.setProperty('--edge', d > 0.002 && d < 0.999 ? '1' : '0');

    // 3. içerideki lamba yanar
    const light = easeOut(range(p, 0.1, 0.42));
    glow.style.opacity = String(light);

    // 4. kamera açıklıktan içeri girer
    const z = ease(range(p, 0.42, 0.76));
    const s = mix(1, zoom, z);
    const tx = mix(tx0, pw / 2 - cx, z);
    const ty = mix(ty0, ph / 2 - cy, z);
    stage.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    dim.style.opacity = String(range(p, 0.7, 0.98) * 0.9);

    // 5. söz belirir
    lines.forEach((el, i) => {
      const t = easeOut(range(p, 0.6 + i * 0.07, 0.72 + i * 0.07));
      el.style.opacity = String(t);
      el.style.transform = `translate3d(0, ${(1 - t) * 36}px, 0)`;
      el.style.filter = t < 1 ? `blur(${(1 - t) * 8}px)` : '';
    });
    const st = easeOut(range(p, 0.8, 0.9));
    sub.style.opacity = String(st);
    sub.style.transform = `translate3d(0, ${(1 - st) * 20}px, 0)`;
    promise.classList.toggle('is-live', st > 0.5);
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
  // Üstteyken saydam (data-top), kaydırınca beyaz zemin
  const update = () => header?.toggleAttribute('data-top', window.scrollY <= 40);
  window.addEventListener('scroll', update, { passive: true });
  update();

  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  btn?.addEventListener('click', () => {
    const open = menu?.classList.toggle('hidden') === false;
    header?.classList.toggle('menu-open', open);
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
    }, 2300); // yazı yaklaşık 1,5 sn ortada kalır
  }
}

setupReveal();
setupOdometers();
setupHero();
setupExpand();
setupSlider();
setupParallax();
setupDoorReveal();
runScenes();
setupChrome();
