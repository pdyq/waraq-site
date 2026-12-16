# waraq-site

The landing site for **Waraq** — a mushaf-first Quran reader for Android and iOS.

Live at [waraq.pdyq.fyi](https://waraq.pdyq.fyi) (Cloudflare Pages, planned).

## What is here

A small, plain, static page built with [Astro](https://astro.build):

- **Hero** — app icon, version line, a single headline, short description, two download
  buttons and three short facts. No illustrations, gradients or floating widgets.
- **Sticky phone tour** — on desktop a pinned phone stays vertically centred while six feature
  steps scroll past it in alternating side columns. The screens inside the phone are **real
  Waraq app screenshots** (captured from the Android app on an emulator), not mock UI. The
  frame and `9:41` status bar are CSS around those screenshots. On phones the tour becomes a
  static phone followed by plain stacked cards, so nothing overlaps and no card is dimmed.
- **Website themes** — four themes switchable from **icon-only buttons in the navbar**:
  Daylight, Sunset, Evening and Midnight. The choice applies to the whole site and is
  remembered in `localStorage`.
- **Also included** — a plain two-column text list: search, spread, bookmarks, Content Sync,
  copy/share and bilingual UI.
- **Download** — two simple bordered cards for Android and iOS.
- **FAQ** and a plain footer with credits.

No tracking, no analytics, no third-party runtime requests. Fonts are self-hosted through
`@fontsource` (Inter and Amiri).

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
  robots.txt, sitemap.xml, _headers
  screens/               real app screenshots used in the phone frame
    page.webp, ayah.webp, words.webp, tajweed.webp, player.webp, downloads.webp
src/
  layouts/Base.astro     document head, fonts, meta, theme init script
  pages/index.astro      page content, tour steps, extras
  components/
    Phone.astro          phone frame + six screenshot screens + fake status bar
    ThemeGlyph.astro     sun, sunset, moon-horizon and moon icons
    Logo.astro, Icon.astro
  scripts/site.ts        nav, sticky tour observer, theme switcher
  styles/
    global.css           imports the partials below
    base.css             theme tokens, reset, buttons, nav, hero
    story.css            story intro, 3-column sticky tour, progress rail
    lower.css            extras, download, FAQ, footer
    responsive.css       breakpoints, mobile tour, reduced motion
    phone.css            phone frame + screenshot crossfade
```

## How the sticky tour works

The tour is a three-column CSS grid inside a tall section (437vh on desktop):

- `.tour-grid` is `grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)`.
- Six `.tour-step` blocks are placed in rows 1–6, alternating `grid-column: 1` (left) and
  `grid-column: 3` (right), each with `min-height: 55vh`.
- `.tour-center` is the middle column and spans all seven rows (six steps + a 62vh
  `.tour-end` buffer that lets the phone stay pinned until the final step is centred).
- `.tour-sticky` uses `position: sticky; top: 50%; transform: translateY(-50%)`, so the
  phone stays fixed at the vertical centre while the page scrolls.
- `.tour` has 45vh of top padding. Because `translateY(-50%)` visually shifts the phone half
  its height above its sticky box, that clearance keeps the phone below the story-intro
  heading while it scrolls into view, so it never covers “Less app. More mushaf.”
- `src/scripts/site.ts` observes the steps with `IntersectionObserver` and
  `rootMargin: '-45% 0px -45% 0px'`. Cards are never transparent or dimmed — every step
  stays at full opacity. The observer sets `data-step` on the tour and `data-screen` on the
  phone, which crossfades/slides the matching screenshot and updates the dots/counter.
- The vertical dots + `01 / 06` counter beside the phone are clickable; clicking a step block
  also smooth-scrolls to that step.
- Once the last step has been passed, the sticky phone unpins and scrolls up with the section.
- On screens up to 768px, `.tour` drops the top padding and `.tour-grid` becomes a single
  column. `.tour-center` is a normal static block with the phone, dots and counter at the top;
  each `.tour-step` is a full-width, full-opacity card beneath it with a top rule. Nothing is
  sticky, there is no overlay/fade, and the phone can never cover a card. The observer keeps
  using `-45% 0px -45% 0px` so the active screen/dot follows the card nearest the viewport
  centre, and tapping a dot smooth-scrolls that card to the centre. The card click overlay
  (`.tour-step-hit`) is disabled on mobile so text can be selected.
- No ancestor of the sticky element uses `overflow: hidden`; the page uses
  `overflow-x: clip` on `body` instead.
- Without JavaScript the steps are a normal stacked list and the phone column stays hidden.
- `prefers-reduced-motion` disables smooth scrolling and animation.

To edit a beat, update the `steps` array in `src/pages/index.astro` and, if needed, reorder
the matching entries in `Phone.astro` / `public/screens/`.

## The four website themes

The theme is stored as `data-theme` on `<html>`: `paper`, `sepia`, `evening` or `night`.
An inline script in `Base.astro` applies the saved theme from
`localStorage['waraq-theme']` before first paint.

| Navbar icon | `data-theme` | App equivalent | Site paper | Site ink | Accent |
| --- | --- | --- | --- | --- | --- |
| Sun | `paper` | Daylight | `#fbf7ee` | `#18231e` | deep green `#0b2e24` |
| Sunset | `sepia` | Sunset | `#f4ecd8` | `#3b2f22` | brown `#6d4120` |
| Moon horizon | `evening` | Evening | `#17110c` | `#eadfc8` | gold `#d6b46a` |
| Moon | `night` | Midnight (OLED) | `#000000` | `#ece9e1` | muted gold `#c9b27c` |

All colour tokens live at the top of `src/styles/base.css`. The icons are the same glyphs as
the app (`ThemeGlyph.astro` mirrors `lib/app/theme_glyph.dart`). The navbar buttons are
icon-only, with `aria-label` and `title` for accessibility; arrow keys cycle the group.

The real app screenshots in the phone remain Daylight captures (the emulator was running the
app in its Daylight theme). When other captures are available, add them under
`public/screens/` and swap the `src` in `Phone.astro`.

## Replacing app screenshots

`public/screens/*.webp` are 900×1950 crops of Android emulator captures from Waraq 0.1.1:

- the Android status-bar strip was painted over so the website's fake `9:41` status bar is
  the only one visible;
- the bottom Android gesture bar was cropped out;
- the original 1080×2400 captures are kept out of the repo.

Source screens, in order: clean Al-Fatiha mushaf, ayah sheet (translation + tafsir),
word-by-word sheet, tajweed-coloured mushaf, recitation player sheet, and Downloads
(Translation tab). The phone screen aspect ratio is `290 / 630`, which matches the 900×1950
crops closely; images use `object-fit: cover; object-position: center top`.

To recapture: run the Android build on an emulator, use `adb exec-out screencap -p > file.png`
at each screen, apply the same crop, and replace the files. Keep the 900×1950 size so the
phone frame doesn't shift.

## Updating links and version copy

The app repo is `pdyq/Waraq`. Links are defined at the top of `src/pages/index.astro`:

```ts
const repo = 'https://github.com/pdyq/Waraq';
const releases = `${repo}/releases`;
const issues = `${repo}/issues`;
const privacy = 'https://waraq-qf.pdyq.fyi/privacy';
```

The download buttons point at the GitHub Releases page so they keep working as new betas are
tagged. The `v0.1.1 beta` label lives in the hero kicker.

## Deploy (Cloudflare Pages)

- **Framework preset:** Astro
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node version:** 22 (set `NODE_VERSION=22` if needed)
- **Custom domain:** `waraq.pdyq.fyi`

`public/_headers` sets basic security headers and long-lived caching for hashed assets.
`astro.config.mjs` sets `site: 'https://waraq.pdyq.fyi'`, used for social meta tags.

## Licenses and credits

- Site code: MIT — see `LICENSE`.
- Inter, Amiri and Amiri Quran: SIL Open Font License 1.1, self-hosted via `@fontsource`.
- App screenshots: from the Waraq app (GPL-3.0). Quran text shown in them is from the app's
  bundled Madani mushaf / Quran Foundation content; credits are listed in the site footer
  and in the app repo's `README.md`: Quran Foundation, KFGQPC Madani mushaf via Quran Engine
  (CC BY 4.0), DigitalKhatt letter layers (MIT), and Quranic Arabic Corpus morphology
  (GPL-3.0, © Kais Dukes).
