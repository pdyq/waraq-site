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

/* ---------- Sticky story ---------- */
const story = document.getElementById('story-tour');
const stage = document.getElementById('story-stage');
const storySteps = Array.from(document.querySelectorAll<HTMLElement>('.story-step'));
const phone = document.getElementById('showcase-phone');
const storyIndex = document.getElementById('story-index');
const storyProgress = document.getElementById('story-progress');
const stageWord = document.getElementById('stage-word');
const stageHint = document.getElementById('stage-hint');
const storyDots = Array.from(document.querySelectorAll<HTMLButtonElement>('#story-dots button'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let activeStep = -1;
let storyTicking = false;

const setActiveStep = (index: number) => {
  if (index === activeStep || !stage) return;
  activeStep = index;

  stage.dataset.step = String(index);
  if (phone) phone.dataset.screen = String(index);

  storySteps.forEach((step, i) => {
    step.classList.toggle('is-active', i === index);
  });

  storyDots.forEach((dot, i) => {
    dot.classList.toggle('is-active', i === index);
    dot.setAttribute('aria-pressed', String(i === index));
  });

  if (storyIndex) storyIndex.textContent = String(index + 1).padStart(2, '0');
  if (storyProgress) storyProgress.style.width = `${((index + 1) / storySteps.length) * 100}%`;
  if (stageWord) stageWord.textContent = storySteps[index]?.dataset.word ?? '';
  if (stageHint) {
    stageHint.textContent = index === storySteps.length - 1 ? 'End of the tour' : 'Keep scrolling';
  }
};

const updateStory = () => {
  storyTicking = false;
  if (!storySteps.length || !story) return;

  const viewportMid = window.innerHeight / 2;
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  storySteps.forEach((step, i) => {
    const rect = step.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - viewportMid);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  });

  setActiveStep(best);
};

const requestStoryUpdate = () => {
  if (storyTicking) return;
  storyTicking = true;
  window.requestAnimationFrame(updateStory);
};

window.addEventListener(
  'scroll',
  () => {
    onNavScroll();
    requestStoryUpdate();
  },
  { passive: true },
);

window.addEventListener('resize', requestStoryUpdate, { passive: true });
window.addEventListener('load', () => {
  onNavScroll();
  updateStory();
});

storyDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const index = Number(dot.dataset.step ?? 0);
    const step = storySteps[index];
    if (!step) return;

    const top = window.scrollY + step.getBoundingClientRect().top;
    window.scrollTo({
      top,
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
    });
  });
});

setActiveStep(0);
onNavScroll();
updateStory();

/* ---------- Four themes ---------- */
const themes = document.getElementById('themes');
const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-option]'));
const frameThemeName = document.getElementById('frame-theme-name');
const frameDesc = document.getElementById('frame-desc');

const selectTheme = (button: HTMLButtonElement) => {
  const theme = button.dataset.themeOption;
  if (!themes || !theme) return;

  themes.dataset.theme = theme;
  themeButtons.forEach((item) => {
    const selected = item === button;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });

  if (frameThemeName) frameThemeName.textContent = button.dataset.themeName ?? '';
  if (frameDesc) frameDesc.textContent = button.dataset.themeDesc ?? '';
};

themeButtons.forEach((button) => {
  button.addEventListener('click', () => selectTheme(button));
});
