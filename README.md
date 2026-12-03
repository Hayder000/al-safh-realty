# Al-Safh Realty | السفح العقارية

A bilingual Arabic-first (RTL) and English (LTR) static real estate portal for a fictional Jordan brokerage across Amman, Aqaba, and Irbid, featuring URL-synchronized filters and interactive MapLibre GL JS maps.

> **Demo Mode Notice:** Al-Safh Realty (`السفح العقارية`) is a fictional portfolio agency. All 30 property listings, JOD prices, advisor details, and the reserved demonstration phone line (`+962 70 000 0000`) are synthetic sample data stored locally in JSON. Saved shortlists persist only in browser `localStorage`, and the JOD mortgage calculator is an illustrative estimate only.

---

## Live Demo

- **Live Site:** https://al-safh-realty.pages.dev
- **Hosting:** Static export (`out/`) deployed on **Cloudflare Pages** (`$0` tier).
- Preview locally from the static build:
  ```bash
  pnpm build
  pnpm start
  ```

---

## Screenshots

| Arabic Home (RTL)                                                                                                                          | Arabic Listings & Map (RTL + Unmirrored Map)                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Al-Safh Realty Arabic home page with limestone hero, search bar, and featured Amman listings](./.github/screenshots/home-ar-desktop.png) | ![Al-Safh Realty Arabic listings explorer with URL filters and synchronized MapLibre GL JS map](./.github/screenshots/listings-ar-desktop.png) |

| English Listing Detail                                                                                            | Mobile Listings View (`390px` Arabic RTL)                                                                                           |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| ![Al-Safh Realty English property detail gallery and specifications](./.github/screenshots/detail-en-desktop.png) | ![Al-Safh Realty mobile listings view with list/map toggle and filter drawer trigger](./.github/screenshots/listings-ar-mobile.png) |

---

## Key Features

- **Bilingual Arabic & English (`ar` default RTL / `en` LTR):** Static internationalization via `next-intl` with `IBM Plex Sans Arabic` and `Plus Jakarta Sans`, logical CSS spacing (`ps-*`, `pe-*`, `ms-*`, `me-*`), clean route & query preservation across language switching, and unmirrored (`dir="ltr"`) map canvases.
- **30 Typed Properties Across Jordan:** Fictional apartments, villas, offices, and land plots across **Abdoun**, **Sweifieh**, **Dabouq**, **Khalda**, **Jabal Amman**, **Shmeisani**, **Tla' Al Ali**, **Um Uthaina**, **Tala Bay (Aqaba)**, and **University Street (Irbid)** behind a typed repository layer (`src/lib/listings/repository.ts`).
- **Shareable URL-Synchronized Search & Filtering:** Purpose (`sale` / `rent`), property type, neighborhood, min/max price in JOD, min/max area in `m²`, bedrooms, furnished state, keyword/reference search, and sort order persist cleanly in URL query parameters with empty-state recovery and one-click share links.
- **Synchronized Split Map & Mobile Drawer:** Powered by **MapLibre GL JS** and **OpenFreeMap** (`positron` vector style — zero API key required) with color-coded price markers (**Teal** for sale, **Bronze** for rent) and a concise legend directly above the map. Hovering or focusing cards highlights the corresponding pin, clicking a pin opens a synchronized preview card, and mobile screens use a List/Map switcher with a bottom filter sheet (`overscroll-behavior: contain` and `safe-area-inset-*` support).
- **Static Listing Detail Pages (`74` exported routes):** Pre-rendered HTML pages via `generateStaticParams` with a multi-photo lightbox, property specification table, viewport-lazy map (`IntersectionObserver`), interactive JOD mortgage estimator for sale properties with clear estimate-only disclosure, similar properties, and `localStorage` shortlist saving (`al_safh_saved_v1`).
- **WhatsApp-First Contact Flow:** Pre-fills WhatsApp (`https://wa.me/962700000000`) and contact inquiries with the selected property title, reference code, and canonical URL using an unassigned `070` demonstration number so no real mobile subscriber is contacted.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: 'export'`, `trailingSlash: true`)
- **Language & Styling:** TypeScript (`strict: true`), Tailwind CSS v4, Radix UI primitives
- **Localization:** `next-intl` (Arabic default `/ar/`, English `/en/`)
- **Mapping:** `maplibre-gl` + OpenFreeMap vector tiles (client-only dynamic chunks; absent from Home, Saved, and Contact bundles)
- **Verification:** Playwright (`Mobile Safari`, `iPhone SE`, `Mobile Chrome`, `Desktop Chrome`), ESLint, Prettier, Google Lighthouse

---

## Local Development & Verification

### Prerequisites

- Node.js 20+
- `pnpm` 9+

### Setup & Commands

```bash
# Install dependencies
pnpm install

# Start development server (also syncs local MapLibre worker script)
pnpm dev

# Code quality checks
pnpm format:check
pnpm lint
pnpm typecheck

# Generate full static export into ./out (74 routes)
pnpm build

# Serve the static ./out directory at http://localhost:3000
pnpm start

# Run end-to-end user flow & mobile Safari/Chrome verification tests
pnpm test:e2e
```

---

## Lighthouse & Performance Notes

Mobile Lighthouse audits against the static production export (`pnpm build && pnpm start`, default Simulated Slow 4G mobile throttling):

| Route                            | Performance | Accessibility | Best Practices | SEO     |
| -------------------------------- | ----------- | ------------- | -------------- | ------- |
| `/ar/` (Home AR)                 | **100**     | **100**       | **100**        | **100** |
| `/en/` (Home EN)                 | **100**     | **100**       | **100**        | **100** |
| `/ar/saved/` (Saved Shortlist)   | **99**      | **100**       | **100**        | **100** |
| `/ar/contact/` (Contact)         | **99**      | **100**       | **100**        | **100** |
| `/ar/listings/[slug]/` (Detail)  | **85**      | **100**       | **100**        | **100** |
| `/ar/listings/` (Explorer + Map) | **55**      | **100**       | **100**        | **100** |

- **Why `/listings/` scores lower on Mobile Performance:** Initializing **MapLibre GL JS** (~1 MB uncompressed WebGL engine, worker script, and style parsing) alongside live vector tile & glyph requests from `tiles.openfreemap.org` adds CPU main-thread and network overhead under Lighthouse's simulated mobile throttling (`4x` CPU / `1.6 Mbps`). MapLibre chunks are strictly code-split with `dynamic(..., { ssr: false })` so they never execute on Home, Saved, or Contact pages, and only mount on Listing Detail pages when scrolled into view.
- **Why `/listings/[slug]/` scores ~85 on simulated mobile 4G:** Unlike the Home page (where static `<h1>` copy serves as immediate LCP), detail pages display the high-resolution `16:10` listing photography at the very top of the viewport (`56 KB` local `.webp` with `fetchPriority="high"`), placing image decode at ~3.9s under Lighthouse Slow 4G throttling while FCP remains `0.9s` and CLS remains `0`.

---

## Content & Attribution

- **Arabic Copy Review Note:** All Arabic UI microcopy, neighborhood summaries, and property descriptions were authored for this demonstration and should undergo an editorial review by a native Jordanian Arabic copywriter before production brokerage use.
- **Images:** The 14 local property, interior, commercial office, and land visuals stored in `public/images/listings/*.webp` are bespoke architectural renders created specifically for this demo repository with zero external hotlinks.
- **Map Data & Engine:** Interactive street maps rendered via [MapLibre GL JS](https://maplibre.org/) using free community vector tiles from [OpenFreeMap](https://openfreemap.org/) (`positron` style).

---

**Made by Hayderov · المصمم و المطور: حيدروف**
