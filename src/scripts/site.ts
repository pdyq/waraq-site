const nav = document.getElementById('nav');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

const closeMenu = () => {
  nav?.classList.remove('menu-open');
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open menu');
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

/* ---------- Looping phone tour ---------- */
const tour = document.getElementById('tour');
const tourSteps = Array.from(document.querySelectorAll<HTMLElement>('.tour-step'));
const tourDots = Array.from(document.querySelectorAll<HTMLButtonElement>('.tour-dot'));
const tourCount = document.getElementById('tour-count');
const phone = document.getElementById('showcase-phone');
const prevButton = document.getElementById('tour-prev');
const nextButton = document.getElementById('tour-next');
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const AUTOPLAY_MS = 4800;
let activeStep = 0;
let autoplayTimer = 0;
let inView = false;
let focusPaused = false;

const pad = (value: number) => String(value).padStart(2, '0');

const showStep = (index: number) => {
  if (!tourSteps.length) return;
  const next = ((index % tourSteps.length) + tourSteps.length) % tourSteps.length;
  activeStep = next;

  if (tour) tour.dataset.step = String(next);
  if (phone) phone.dataset.screen = String(next);

  tourSteps.forEach((step) => step.classList.toggle('is-active', Number(step.dataset.step) === next));
  tourDots.forEach((dot, i) => {
    const selected = i === next;
    dot.classList.toggle('is-active', selected);
    dot.setAttribute('aria-current', selected ? 'step' : 'false');
  });
  if (tourCount) tourCount.textContent = `${pad(next + 1)} / ${pad(tourSteps.length)}`;
};

const clearAutoplay = () => {
  if (!autoplayTimer) return;
  window.clearTimeout(autoplayTimer);
  autoplayTimer = 0;
};

const canAutoplay = () =>
  inView && !focusPaused && !document.hidden && !reduceMotionQuery.matches;

const scheduleAutoplay = () => {
  clearAutoplay();
  if (!canAutoplay()) return;
  autoplayTimer = window.setTimeout(() => {
    autoplayTimer = 0;
    showStep(activeStep + 1);
    scheduleAutoplay();
  }, AUTOPLAY_MS);
};

const jumpTo = (index: number) => {
  showStep(index);
  scheduleAutoplay();
};

prevButton?.addEventListener('click', () => jumpTo(activeStep - 1));
nextButton?.addEventListener('click', () => jumpTo(activeStep + 1));

tourDots.forEach((dot) => {
  dot.addEventListener('click', () => jumpTo(Number(dot.dataset.stepTarget ?? 0)));
});

tour?.addEventListener('focusin', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.matches(':focus-visible')) {
    focusPaused = true;
    clearAutoplay();
  }
});

tour?.addEventListener('focusout', (event) => {
  const related = event.relatedTarget;
  if (related instanceof Node && tour?.contains(related)) return;
  focusPaused = false;
  scheduleAutoplay();
});

window.addEventListener('keydown', (event) => {
  if (!inView) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  jumpTo(activeStep + (event.key === 'ArrowRight' ? 1 : -1));
});

document.addEventListener('visibilitychange', scheduleAutoplay);
reduceMotionQuery.addEventListener?.('change', scheduleAutoplay);

showStep(0);

if ('IntersectionObserver' in window && tour) {
  const viewObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) scheduleAutoplay();
        else clearAutoplay();
      });
    },
    { threshold: 0.25 },
  );
  viewObserver.observe(tour);
} else {
  inView = true;
  scheduleAutoplay();
}
