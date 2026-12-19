# waraq-site

The landing site for **Waraq** — a mushaf-first Quran reader for Android and iOS.

Live at [waraq.pdyq.fyi](https://waraq.pdyq.fyi). Deployed to GitHub Pages from `main` via `.github/workflows/deploy.yml`; the custom domain is set with `public/CNAME`.

## What is here

A small, plain, static page built with [Astro](https://astro.build):

- **Hero** — app icon, version line, a single headline, short description, two download
  buttons and three short facts. No illustrations, gradients or floating widgets.
- **Looping phone tour** — a centred phone automatically cycles through six feature screens
  (every 4.8s), looping back to the first, with left/right arrow buttons beside it for manual
  jumps. Dots and a `01 / 06` counter sit under the phone. One feature card is shown at a
  time, alternating sides (left, right, left, …); nothing overlaps and no other cards are
  visible or dimmed. The screens inside the phone are **real Waraq app screenshots**
  (captured from the Android app on an emulator), not mock UI. The frame and `9:41` status
  bar are CSS around those screenshots.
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
  scripts/site.ts        nav, looping tour autoplay/arrows, theme switcher
  styles/
    global.css           imports the partials below
    base.css             theme tokens, reset, buttons, nav, hero
    story.css            story intro, 3-column looping tour, arrows, rail
    lower.css            extras, download, FAQ, footer
    responsive.css       breakpoints, mobile tour, reduced motion
    phone.css            phone frame + screenshot crossfade
```

## How the looping tour works

The tour is a three-column CSS grid (phone in the middle, active copy on one side):

- `.tour-grid` is `grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)`, vertically
  centred in a normal section (no tall scroll track, no `position: sticky`).
- `.tour-center` holds `.tour-phone-row` — previous button, phone, next button — with the
  dots and `01 / 06` counter in `.tour-rail` beneath it.
- `.tour-steps--left` (grid column 1) holds steps 1, 3 and 5; `.tour-steps--right` (grid
  column 3) holds steps 2, 4 and 6. Only `.tour-step.is-active` is displayed (`display:
  none` for the rest), so there are never transparent/dimmed cards or overlapping phone and
  text. The active card enters with a small slide and no opacity fade.
- `src/scripts/site.ts` owns an `activeStep` index from 0–5 and a single `showStep()` that
  updates the visible card, the phone screen (`data-screen`), the dots, the counter and
  `aria-current`. Navigation wraps: previous from step 1 goes to step 6, next from step 6
  goes to step 1.
- **Autoplay:** a `setTimeout` chain advances one step every 4.8s while the tour is in view
  (`IntersectionObserver`, threshold 0.25), the tab is visible and
  `prefers-reduced-motion` is off. It does not pause on hover; clicking an arrow, dot or
  pressing an arrow key resets the 4.8s timer. Keyboard focus on a control via Tab pauses
  autoplay until focus leaves the tour.
- **Manual controls:** `#tour-prev` / `#tour-next` buttons, clickable dots, and the
  Left/Right arrow keys while the tour is in view all call the same jump function.
- `overflow-anchor: none` on `body` (and `.tour`) keeps the phone and buttons from shifting
  when the active card changes height in the left/right column.
- `.tour` has enough top padding to clear the fixed navbar (`90px` on desktop,
  `nav + 12px` on mobile), so the phone is fully visible at the section's resting position.
- On screens up to 768px, `.tour-grid` becomes a centred column: phone row with arrows,
  dots/counter, then the active card underneath with a top rule. Nothing is sticky and the
  phone never overlaps a card.
- Without JavaScript the first feature card remains visible and the phone shows the first
  screenshot.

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

`public/screens/*.webp` are 900×1950 crops of Android emulator captures from the Waraq Android beta:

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
tagged. The `v0.3.1 beta` label lives in the hero kicker.

## Deploy (GitHub Pages)

The site deploys automatically from `main`:

- `.github/workflows/deploy.yml` builds with Node 22 (`npm ci`, `npm run build`) and publishes
  `dist/` with `actions/deploy-pages`.
- In the GitHub repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- `public/CNAME` contains `waraq.pdyq.fyi`, which Astro copies to `dist/CNAME`.
- `public/_headers` sets basic security headers and long-lived caching for hashed assets.
  GitHub Pages does not apply `_headers`; it is there for a future Cloudflare Pages setup.
- `astro.config.mjs` sets `site: 'https://waraq.pdyq.fyi'`, used for social meta tags.

### Custom domain with Cloudflare DNS

1. In the Cloudflare dashboard for `pdyq.fyi`, open **DNS → Records** and add:
   - **Type:** `CNAME`
   - **Name:** `waraq`
   - **Target:** `pdyq.github.io`
   - **Proxy status:** **DNS only** (grey cloud). GitHub Pages needs a direct DNS record to
     issue its HTTPS certificate.
2. In `pdyq/waraq-site` on GitHub: **Settings → Pages → Custom domain**, confirm
   `waraq.pdyq.fyi`, then enable **Enforce HTTPS** once the DNS check passes.
3. Wait for the `Deploy to GitHub Pages` workflow to finish; DNS usually propagates within a
   few minutes.

If you would rather host on **Cloudflare Pages** instead, create a Pages project from
`pdyq/waraq-site` with build command `npm run build`, output directory `dist`, then add
`waraq.pdyq.fyi` as a custom domain and point Cloudflare DNS at the Pages project (remove
`public/CNAME` so GitHub Pages does not also claim the domain).

## Licenses and credits

- Site code: MIT — see `LICENSE`.
- Inter, Amiri and Amiri Quran: SIL Open Font License 1.1, self-hosted via `@fontsource`.
- App screenshots: from the Waraq app (GPL-3.0). Quran text shown in them is from the app's
  bundled Madani mushaf / Quran Foundation content; credits are listed in the site footer
  and in the app repo's `README.md`: Quran Foundation, KFGQPC Madani mushaf via Quran Engine
  (CC BY 4.0), DigitalKhatt letter layers (MIT), and Quranic Arabic Corpus morphology
  (GPL-3.0, © Kais Dukes).
