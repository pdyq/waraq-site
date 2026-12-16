const nav = document.getElementById('nav');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

const closeMenu = () => {
  nav?.classList.remove('menu-open');
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open menu');
};

const onNavScroll = () => {
  nav?.classList.toggle('is-scrolled', window.scrollY > 12);
};

navToggle?.addEventListener('click', () => {
  const open = !nav?.classList.contains('menu-open');
  nav?.classList.toggle('menu-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.addEventListener('click', (event) => {
  if (!nav?.classList.contains('menu-open')) return;
  if (nav.contains(event.target as Node)) return;
  closeMenu();
});

window.addEventListener('scroll', onNavScroll, { passive: true });
onNavScroll();

/* ---------- Reveal on scroll ---------- */
const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
  );

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Website themes ---------- */
const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]'));
const themeSwitch = document.getElementById('theme-switch');
const themeMetaColors: Record<string, string> = {
  paper: '#fbf7ee',
  sepia: '#f4ecd8',
  evening: '#17110c',
  night: '#000000',
};

const applyTheme = (theme: string, persist = true) => {
  if (!(theme in themeMetaColors)) theme = 'paper';
  document.documentElement.dataset.theme = theme;

  themeButtons.forEach((button) => {
    const selected = button.dataset.themeChoice === theme;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', themeMetaColors[theme]);

  if (persist) {
    try {
      localStorage.setItem('waraq-theme', theme);
    } catch {
      /* private mode or blocked storage */
    }
  }
};

themeButtons.forEach((button) => {
  button.addEventListener('click', () => applyTheme(button.dataset.themeChoice ?? 'paper'));
});

themeSwitch?.addEventListener('keydown', (event) => {
  const key = (event as KeyboardEvent).key;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
  event.preventDefault();
  const current = Math.max(
    0,
    themeButtons.findIndex((button) => button.dataset.themeChoice === document.documentElement.dataset.theme),
  );
  const delta = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
  const next = (current + delta + themeButtons.length) % themeButtons.length;
  applyTheme(themeButtons[next].dataset.themeChoice ?? 'paper');
  themeButtons[next].focus();
});

applyTheme(document.documentElement.dataset.theme ?? 'paper', false);

/* ---------- Sticky phone tour ---------- */
const tour = document.getElementById('tour');
const tourGrid = document.getElementById('tour-grid');
const tourSteps = Array.from(document.querySelectorAll<HTMLElement>('.tour-step'));
const tourDots = Array.from(document.querySelectorAll<HTMLButtonElement>('.tour-dot'));
const tourCount = document.getElementById('tour-count');
const phone = document.getElementById('showcase-phone');
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

let activeStep = -1;
let tourObserver: IntersectionObserver | null = null;
const visibleSteps = new Set<number>();

const isMobileTour = () => window.innerWidth <= 768;

const setActiveStep = (index: number) => {
  if (index === activeStep || !tour || index < 0 || index >= tourSteps.length) return;
  activeStep = index;

  tour.dataset.step = String(index);
  if (phone) phone.dataset.screen = String(index);

  tourSteps.forEach((step, i) => {
    const active = i === index;
    step.classList.toggle('is-active', active);
    const hit = step.querySelector<HTMLButtonElement>('.tour-step-hit');
    if (hit) hit.setAttribute('aria-current', active ? 'step' : 'false');
  });

  tourDots.forEach((dot, i) => {
    const active = i === index;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-current', active ? 'step' : 'false');
  });

  if (tourCount) {
    tourCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(tourSteps.length).padStart(2, '0')}`;
  }
};

const getTourBandCenter = () => window.innerHeight * (isMobileTour() ? 0.77 : 0.5);

const getTourRootMargin = () =>
  isMobileTour() ? '-66% 0px -12% 0px' : '-45% 0px -45% 0px';

const pickVisibleStep = () => {
  if (!visibleSteps.size) return;
  const target = getTourBandCenter();
  let best = -1;
  let bestDistance = Number.POSITIVE_INFINITY;
  visibleSteps.forEach((index) => {
    const rect = tourSteps[index].getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - target);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });
  if (best >= 0) setActiveStep(best);
};

const setupTourObserver = () => {
  if (!tour || !tourGrid || !tourSteps.length) return;
  tourObserver?.disconnect();
  visibleSteps.clear();

  if (!('IntersectionObserver' in window)) {
    setActiveStep(0);
    return;
  }

  tourObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const index = Number((entry.target as HTMLElement).dataset.step);
        if (entry.isIntersecting) visibleSteps.add(index);
        else visibleSteps.delete(index);
      });
      pickVisibleStep();
    },
    { root: null, rootMargin: getTourRootMargin(), threshold: 0 },
  );

  tourSteps.forEach((step) => tourObserver?.observe(step));
};

const scrollToStep = (index: number) => {
  const step = tourSteps[index];
  if (!step) return;
  const rect = step.getBoundingClientRect();
  const targetCenter = getTourBandCenter();
  const tourTop = tour ? window.scrollY + tour.getBoundingClientRect().top : 0;
  const top = Math.max(tourTop, window.scrollY + rect.top + rect.height / 2 - targetCenter);
  window.scrollTo({
    top: Math.max(0, top),
    behavior: reduceMotionQuery.matches ? 'auto' : 'smooth',
  });
};

tourDots.forEach((dot) => {
  dot.addEventListener('click', () => scrollToStep(Number(dot.dataset.stepTarget ?? 0)));
});

tourSteps.forEach((step) => {
  step.querySelector<HTMLButtonElement>('.tour-step-hit')?.addEventListener('click', () => {
    scrollToStep(Number(step.dataset.step ?? 0));
  });
});

let resizeTimer = 0;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    setupTourObserver();
    activeStep = -1;
    pickVisibleStep();
  }, 150);
});

setActiveStep(0);
setupTourObserver();
