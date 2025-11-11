// small helpers: burger + year
const b = document.getElementById('burger');
const m = document.getElementById('mnav');
if (b && m) b.addEventListener('click', () => m.classList.toggle('open'));
const y = document.getElementById('year'); if (y) y.textContent = (new Date()).getFullYear();

// ===== optimized slider & tickers =====
const track = document.getElementById('track');
const prev = document.getElementById('prev');
const next = document.getElementById('next');

// clone nodes (safer and faster than innerHTML reflow) and cache sizes
function tripleCloneList(list) {
  const items = Array.from(list.children);
  const count = items.length;
  list.dataset.loopN = String(count);
  // append clones instead of reserializing HTML
  items.forEach(node => list.appendChild(node.cloneNode(true)));
  items.forEach(node => list.appendChild(node.cloneNode(true)));
  return count;
}

let cardStep = 312; // fallback
function computeCardStep() {
  const c = track?.querySelector('.card');
  if (!c) return cardStep;
  const w = c.getBoundingClientRect().width;
  // gap in CSS is 12px or similar; keep small buffer
  cardStep = Math.round(w) + 12;
  return cardStep;
}

if (track) {
  const originalCount = tripleCloneList(track);
  // start in middle block
  requestAnimationFrame(() => {
    computeCardStep();
    track.scrollLeft = cardStep * originalCount;
  });
}

function normalizeLoop() {
  if (!track) return;
  const n = parseInt(track.dataset.loopN || '0', 10);
  if (!n) return;
  const block = cardStep * n;
  const left = track.scrollLeft;
  // use thresholds to avoid thrashing
  if (left < block * 0.75) {
    // jump right
    track.scrollLeft = left + block;
  } else if (left > block * 1.75) {
    // jump left
    track.scrollLeft = left - block;
  }
}

function scrollByCards(d) {
  if (!track) return;
  track.scrollBy({ left: d * cardStep, behavior: 'smooth' });
  // schedule normalization after animation
  setTimeout(() => requestAnimationFrame(normalizeLoop), 450);
}

prev && prev.addEventListener('click', () => scrollByCards(-1));
next && next.addEventListener('click', () => scrollByCards(1));

// autoplay with stop/start and resilient to visibility changes
let autoplayId = null;
const slider = document.querySelector('.slider');
if (slider?.dataset.autoplay === 'true') {
  const interval = parseInt(slider.dataset.interval || '7000', 10);
  const start = () => { stop(); autoplayId = setInterval(() => scrollByCards(1), interval); };
  const stop = () => { if (autoplayId) { clearInterval(autoplayId); autoplayId = null; } };
  start();
  // pause on visibility change to reduce wasted work
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  // touch swipe (small, non-blocking handlers)
  let startX = 0;
  track?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
  track?.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 30) { scrollByCards(dx > 0 ? -1 : 1); } });
}

// Duplicate banner-ticker content via cloning (avoid innerHTML)
const tt = document.getElementById('tickerTrack');
if (tt && tt.children.length) {
  const items = Array.from(tt.children);
  items.forEach(n => tt.appendChild(n.cloneNode(true)));
}

// Duplicate reviews rows via cloning
['reviewsTrack1', 'reviewsTrack2', 'reviewsTrack3'].forEach(id => {
  const row = document.getElementById(id);
  if (row && row.children.length) {
    const items = Array.from(row.children);
    items.forEach(n => row.appendChild(n.cloneNode(true)));
  }
});

// Theme toggle (3 modes) with localStorage
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme3', t);
  document.querySelectorAll('.theme-toggle button').forEach(b => b.classList.toggle('active', b.dataset.theme === t));
}
applyTheme(localStorage.getItem('theme3') || 'default');
document.querySelectorAll('.theme-toggle button').forEach(btn => btn.addEventListener('click', () => applyTheme(btn.dataset.theme)));

// Hero toggle: swap heading text and hero image/subtext
const heroToggle = document.getElementById('heroToggle');
const heroImage = document.getElementById('heroImage');
const heroSub = document.getElementById('heroSub');
const heroTitle = document.querySelector('.hero__left h1');
const heroMuted = document.querySelector('.hero__left .muted');
const heroPrimaryBtn = document.querySelector('.hero__left .hero__cta .btn--lg');
const heroSecondaryBtn = document.querySelector('.hero__left .hero__cta .btn--ghost');

const HERO_MAP = {
  boost: {
    title: 'ЗАКАЗЫВАЙ БУСТ <span class="accent">СЕЙЧАС</span><br>И ЭКОНОМЬ ДО <span class="accent">30%</span>',
  img: './cabinet/image 199.png',
    sub: 'Профессиональный буст рейтинга с прозрачной отчётностью и поддержкой'
  ,
  leftSub: 'Быстрые профессиональные услуги по повышению рейтинга от опытных PRO‑геймеров — честно и безопасно.',
  ctaPrimary: { text: 'Заказать сейчас', href: './pages/contacts.html' },
  ctaSecondary: { text: 'Отзывы', href: './pages/reviews.html' }
  },
  training: {
    title: 'ПРОФЕССИОНАЛЬНОЕ <span class="accent">ОБУЧЕНИЕ</span><br>ПОДНИМИ ТАЛАНТ ДО <span class="accent">PRO</span>',
  img: './cabinet/Eminence_of_Ristul_Preview_10.png',
    sub: 'Персональные тренировки от опытных тренеров — улучшай навыки быстро'
  ,
  leftSub: 'Индивидуальные тренировки и разборы игр от про‑тренеров — прокачай свои навыки.',
  ctaPrimary: { text: 'Записаться', href: './pages/training.html' },
  ctaSecondary: { text: 'Программы', href: './pages/training.html#programs' }
  },
  rent: {
    title: 'АРЕНДУЙ АККАУНТЫ <span class="accent">ПОД ИГРУ</span><br>БЕЗ РИСКОВ И СЛОЖНОСТЕЙ',
  img: './cabinet/a_monkeyking.png',
    sub: 'Аренда проверенных аккаунтов для игр — удобно и безопасно'
  ,
  leftSub: 'Арендуй проверенные аккаунты для игр с моментальным доступом и гарантиями.',
  ctaPrimary: { text: 'Арендовать аккаунт', href: './pages/accounts.html' },
  ctaSecondary: { text: 'Условия аренды', href: './pages/accounts.html#rules' }
  }
  ,
  promo: {
    title: 'СПЕЦПРЕДЛОЖЕНИЯ <span class="accent">И АКЦИИ</span><br>СЛЕДИ ЗА ВЫГОДНЫМИ ОФЕРАМИ',
  img: './cabinet/juggernaut.5H6gzH0A_Z1pMado.webp',
    sub: 'Текущие акции и выгодные предложения для новых и постоянных клиентов'
  ,
  leftSub: 'Следите за специальными предложениями и скидками — лучшие условия для новых и постоянных клиентов.'
  }
};

if (heroToggle && heroImage && heroSub && heroTitle) {
  // update handler for toggle buttons
  heroToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('.ht-btn');
    if (!btn) return;
    const key = btn.dataset.key;
    if (!HERO_MAP[key]) return;

    // toggle active classes
    heroToggle.querySelectorAll('.ht-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });

  // update title (allow simple HTML)
  heroTitle.innerHTML = HERO_MAP[key].title;

    // fade image then swap for smoothness
    heroImage.style.opacity = '0';
    setTimeout(() => {
      heroImage.src = HERO_MAP[key].img;
      heroSub.textContent = HERO_MAP[key].sub;
      // also update the left-side muted subtitle if provided
      if (heroMuted) heroMuted.textContent = HERO_MAP[key].leftSub || heroMuted.textContent;
      // update CTA buttons on the left if present
      if (heroPrimaryBtn && HERO_MAP[key].ctaPrimary) {
        heroPrimaryBtn.textContent = HERO_MAP[key].ctaPrimary.text || heroPrimaryBtn.textContent;
        heroPrimaryBtn.setAttribute('href', HERO_MAP[key].ctaPrimary.href || heroPrimaryBtn.getAttribute('href'));
      }
      if (heroSecondaryBtn && HERO_MAP[key].ctaSecondary) {
        heroSecondaryBtn.textContent = HERO_MAP[key].ctaSecondary.text || heroSecondaryBtn.textContent;
        heroSecondaryBtn.setAttribute('href', HERO_MAP[key].ctaSecondary.href || heroSecondaryBtn.getAttribute('href'));
      }
      heroImage.style.opacity = '1';
    }, 200);
  });

  // initialize hero area to the currently active button (or default to 'boost')
  (function initHeroFromActive() {
    const activeBtn = heroToggle.querySelector('.ht-btn.active') || heroToggle.querySelector('.ht-btn');
    const key = activeBtn?.dataset.key || 'boost';
    if (!HERO_MAP[key]) return;
    heroTitle.innerHTML = HERO_MAP[key].title;
    heroImage.src = HERO_MAP[key].img;
    heroSub.textContent = HERO_MAP[key].sub;
    if (heroMuted) heroMuted.textContent = HERO_MAP[key].leftSub || heroMuted.textContent;
    // initialize CTAs
    if (heroPrimaryBtn && HERO_MAP[key].ctaPrimary) {
      heroPrimaryBtn.textContent = HERO_MAP[key].ctaPrimary.text || heroPrimaryBtn.textContent;
      heroPrimaryBtn.setAttribute('href', HERO_MAP[key].ctaPrimary.href || heroPrimaryBtn.getAttribute('href'));
    }
    if (heroSecondaryBtn && HERO_MAP[key].ctaSecondary) {
      heroSecondaryBtn.textContent = HERO_MAP[key].ctaSecondary.text || heroSecondaryBtn.textContent;
      heroSecondaryBtn.setAttribute('href', HERO_MAP[key].ctaSecondary.href || heroSecondaryBtn.getAttribute('href'));
    }
  })();
}

// responsive: debounce resize and recompute measurements
let resizeTimer = null;
window.addEventListener('resize', () => {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    computeCardStep();
    normalizeLoop();
  }, 150);
});

// Hide/show hero toggle based on scroll direction
(() => {
  if (!heroToggle) return;
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y > lastY + 8) { // scrolling down
        heroToggle.classList.add('hidden');
      } else if (y < lastY - 8) { // scrolling up
        heroToggle.classList.remove('hidden');
      }
      lastY = y;
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

// remove native title attributes from hero toggle buttons to avoid browser tooltips
(function removeNativeTitles(){
  const btns = document.querySelectorAll('.ht-btn[title]');
  btns.forEach(b => {
    // preserve existing label in data-title if not present
    if (!b.dataset.title) b.dataset.title = b.getAttribute('title') || '';
    b.removeAttribute('title');
  });
})();

