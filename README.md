# waraq-site

The landing site for **Waraq** — a mushaf-first Quran reader for Android and iOS.

Live at [waraq.pdyq.fyi](https://waraq.pdyq.fyi) (Cloudflare Pages, planned).

## What is here

A single, fast, static page built with [Astro](https://astro.build):

- **Hero** — “The mushaf, first.” with the Madani spread, entirely rendered in HTML/CSS.
- **Sticky scroll tour** — a pinned phone stays in the middle of the viewport while six
  feature beats scroll past it: the mushaf, ayah sheet, word-by-word grammar, tajweed,
  recitation, and downloads. The phone UI is real markup, not screenshots.
- **Four themes** — Daylight, Sunset, Evening and Midnight, switchable live on a two-page
  reader preview.
- **Bento** — search, landscape spread, bookmarks, Content Sync, bilingual UI, copy/share,
  and open source/privacy.
- **Quran 17:9 band**, **Download** cards for Android and iOS, **FAQ**, and a credits footer.

No tracking, no analytics, no third-party runtime requests. Fonts are self-hosted through
`@fontsource`.

## Develop

Requires Node 22+.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve dist/
```

## Structure

```
public/
  app-icon.webp, icon-192.webp, favicon.png, apple-touch-icon.png
  og.png                 social share image (1200×630)
  pattern.svg            eight-point star lattice
  robots.txt, sitemap.xml, _headers
src/
  layouts/Base.astro     document head, fonts, meta
  pages/index.astro      page content, step data, theme data
  components/
    Phone.astro          the six phone screens used in the sticky tour
    QuranPage.astro      reusable Mushaf page (Al-Fatiha + start of Al-Baqarah)
    ThemeGlyph.astro     sun, sunset, moon-horizon and moon glyphs
    Logo.astro, Icon.astro
  scripts/site.ts        nav, reveals, sticky story sync, theme switcher
  styles/
    global.css           imports the partials below
    base.css             tokens, reset, buttons, nav, hero
    story.css            story intro, sticky stage, step copy
    themes.css           four-theme live preview
    bento.css            feature grid
    lower.css            verse band, download, FAQ, footer, reveal
    responsive.css       breakpoints and reduced motion
    phone.css            Mushaf page + phone frame + all six phone screens
```

## How the sticky tour works

The story is a CSS grid where the stage and the steps share one cell:

- `.story-stage` is `position: sticky; top: 0; height: 100svh`, so the phone stays put.
- `.story-step` elements are each `100svh` tall and scroll normally in the same grid cell.
- `src/scripts/site.ts` picks the step nearest the viewport centre on scroll (rAF-throttled)
  and sets `data-step` on the stage and `data-screen` on the phone. CSS transitions then swap
  the phone screen and stage atmosphere.
- On screens up to 960px the phone sits at the top of the stage and each step’s copy rises
  from the bottom as a frosted card.
- Without JavaScript the stage is hidden and the steps become a normal stacked feature list.
- `prefers-reduced-motion` disables smooth scrolling and animation.

To add or edit a beat, update the `steps` array in `src/pages/index.astro` (label, title,
body, bullets, Arabic watermark word) and add a matching `.screen[data-screen="N"]` in
`Phone.astro` with the corresponding CSS in `phone.css`.

## Updating links and version copy

The app repo is `pdyq/Waraq`. Links are defined at the top of `src/pages/index.astro`:

```ts
const repo = 'https://github.com/pdyq/Waraq';
const releases = `${repo}/releases`;
const issues = `${repo}/issues`;
const privacy = 'https://waraq-qf.pdyq.fyi/privacy';
```

The download buttons currently point at the GitHub Releases page so they keep working as
new betas are tagged. When `v0.1.1-beta` (or a later release) is published, they can be
switched to direct asset URLs if desired.

The `v0.1.1 beta` label lives in the hero badge; update it when the version changes.

## Four themes

Colors mirror the app’s mushaf palettes:

| Option | App theme | Page paper | Ink |
| --- | --- | --- | --- |
| Daylight | Paper | `#FFFDF7` | `#231F20` |
| Sunset | Sepia | `#F4ECD8` | `#3B2F22` |
| Evening | Evening | `#211A12` | `#EADFC8` |
| Midnight | Night (OLED) | `#000000` | `#ECE9E1` |

The theme block sets its own preview variables under `.themes[data-theme='…']` in
`src/styles/themes.css`. Glyphs and palette values match `lib/app/theme.dart` and
`lib/app/theme_glyph.dart` in the app repo.

## Deploy (Cloudflare Pages)

- **Framework preset:** Astro
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node version:** 22 (set `NODE_VERSION=22` if needed)
- **Custom domain:** `waraq.pdyq.fyi`

`public/_headers` sets basic security headers and long-lived caching for hashed assets.
`astro.config.mjs` sets `site: 'https://waraq.pdyq.fyi'`, which is used for social meta
tags in `Base.astro`.

## Licenses and credits

- Site code: MIT — see `LICENSE`.
- Inter, Newsreader, Amiri and Amiri Quran: SIL Open Font License 1.1, self-hosted via
  `@fontsource`.
- Quran text samples are from the Quran Foundation Content API; ayah excerpts used in the
  mockups are Al-Fatiha 1:1–7, Al-Baqarah 2:1–5 and 2:255.
- Mushaf artwork, names and marks belong to the Waraq app. The app itself is GPL-3.0;
  content and data credits are listed in the site footer and in the app repo’s `README.md`:
  Quran Foundation, KFGQPC Madani mushaf via Quran Engine (CC BY 4.0), DigitalKhatt letter
  layers (MIT), and Quranic Arabic Corpus morphology (GPL-3.0, © Kais Dukes).

The phone mockups are illustrative. Values used in the mockups (downloads at 64%, audio at
1:42 / 4:08, etc.) are static demo content and can be updated in
`src/components/Phone.astro`.
