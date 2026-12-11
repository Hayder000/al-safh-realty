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

- **Bilingual Arabic & English (`ar` default RTL / `en` LTR):** Static internationalization via `next-intl` with `IBM Plex Sans Arabic`, `Plus Jakarta Sans`, `Instrument Serif` (English editorial display titles), and `IBM Plex Mono` (`tabular-nums` reference codes & metrics), logical CSS spacing (`ps-*`, `pe-*`, `ms-*`, `me-*`), clean route & query preservation across language switching, and unmirrored (`dir="ltr"`) map canvases.
- **30 Typed Properties Across Jordan:** Fictional apartments, villas, offices, and land plots across **Abdoun**, **Sweifieh**, **Dabouq**, **Khalda**, **Jabal Amman**, **Shmeisani**, **Tla' Al Ali**, **Um Uthaina**, **Tala Bay (Aqaba)**, and **University Street (Irbid)** behind a typed repository layer (`src/lib/listings/repository.ts`).
- **Shareable URL-Synchronized Search & Filtering:** Purpose (`sale` / `rent`), property type, neighborhood, min/max price in JOD, min/max area in `m²`, bedrooms, furnished state, keyword/reference search, and sort order persist cleanly in URL query parameters via accessible, RTL-aware custom Radix UI dropdowns (`SelectField`), empty-state recovery, and one-click share links.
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
| `/ar/` (Home AR)                 | **83**      | **100**       | **100**        | **100** |
| `/en/` (Home EN)                 | **85**      | **100**       | **100**        | **100** |
| `/ar/saved/` (Saved Shortlist)   | **99**      | **100**       | **100**        | **100** |
| `/ar/contact/` (Contact)         | **99**      | **100**       | **100**        | **100** |
| `/ar/listings/[slug]/` (Detail)  | **86**      | **100**       | **100**        | **100** |
| `/ar/listings/` (Explorer + Map) | **77**      | **100**       | **100**        | **100** |

- **Why `/listings/` scores lower on Mobile Performance:** Initializing **MapLibre GL JS** (~1 MB uncompressed WebGL engine, worker script, and style parsing) alongside live vector tile & glyph requests from `tiles.openfreemap.org` adds CPU main-thread and network overhead under Lighthouse's simulated mobile throttling (`4x` CPU / `1.6 Mbps`). MapLibre chunks are strictly code-split with `dynamic(..., { ssr: false })` so they never execute on Home, Saved, or Contact pages, and only mount on Listing Detail pages when scrolled into view.
- **Why full-bleed Home and Detail routes score ~83–86 on local simulated 4G:** Both `/[locale]/` and `/[locale]/listings/[slug]/` render prominent crisp-resolution photographic LCP hero surfaces (`73 KB` `960×540` mobile hero WebP and `1920×1080` desktop WebP with responsive `<link rel="preload" fetchPriority="high">`), reaching `90+` Performance over HTTP/2 CDN hosting (`al-safh-realty.pages.dev`) while scoring ~83–86 under local `serve out` single-socket HTTP/1.1 Slow 4G emulation with `0` CLS.

---

## Content & Attribution

- **Arabic Copy Review Note:** All Arabic UI microcopy, neighborhood summaries, and property descriptions were authored for this demonstration and should undergo an editorial review by a native Jordanian Arabic copywriter before production brokerage use.
- **Images:** Dedicated flagship hero visuals (`3` architectural scenes with responsive desktop and mobile `.webp` variants in `public/images/hero/*.webp`), property gallery photos (`90` assets in `public/images/listings/*.webp`, three per listing), and neighborhood corridor visuals (`10` assets in `public/images/neighborhoods/*.webp`) use distinct local `.webp` assets with zero image reuse across listings/corridors and zero external hotlinks (`31` bespoke architectural visuals prepared for this repository plus `72` openly licensed architectural and Jordan photographs from Wikimedia Commons and Openverse, credited below).

<details>
<summary>Photography Attributions (72 Open-License Assets)</summary>

| Asset                                         | Photographer / Contributor                                                       | License       | Source                                                                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/images/neighborhoods/abdoun.webp`           | روخو                                                                             | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Abdoun_Bridge36.jpg)                                                                                         |
| `/images/neighborhoods/dabouq.webp`           | Freedom's Falcon                                                                 | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Villa_in_Amman.jpg)                                                                                          |
| `/images/neighborhoods/sweifieh.webp`         | Freedom's Falcon                                                                 | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Abdali_Boulivard_Amman_1.jpg)                                                                                |
| `/images/neighborhoods/khalda.webp`           | Rami Tarawneh                                                                    | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Queen_Rania_Street,_Amman,_Jordan.jpeg)                                                                      |
| `/images/neighborhoods/jabal-amman.webp`      | andryn2006                                                                       | CC BY-SA 2.0  | [Source](https://commons.wikimedia.org/wiki/File:Dusk-_Amman_Cityscape.jpg)                                                                                   |
| `/images/neighborhoods/shmeisani.webp`        | Adeeb Atwan                                                                      | CC BY 3.0     | [Source](https://commons.wikimedia.org/wiki/File:Second_Circle_-_panoramio.jpg)                                                                               |
| `/images/neighborhoods/tla-al-ali.webp`       | Daniel Case                                                                      | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Amman_cityscape_and_skyline_from_Citadel_Hill.jpg)                                                           |
| `/images/neighborhoods/um-uthaina.webp`       | Daniel Case                                                                      | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Amman_cityscape_from_Citadel_Hill.jpg)                                                                       |
| `/images/neighborhoods/aqaba-tala.webp`       | Are G Nilsen                                                                     | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Aqaba_in_Jordan_-_panoramio.jpg)                                                                             |
| `/images/neighborhoods/irbid-university.webp` | Hassan hamaideh                                                                  | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Irbid_city_at_night.jpg)                                                                                     |
| `/images/listings/lst-03-3.webp`              | Foto Miki Digital                                                                | PDM 1.0       | [Source](https://www.flickr.com/photos/96511847@N04/9202908406)                                                                                               |
| `/images/listings/lst-04-1.webp`              | alanmayers                                                                       | BY-SA 2.0     | [Source](https://www.flickr.com/photos/11266694@N06/5207170226)                                                                                               |
| `/images/listings/lst-04-2.webp`              | Middle East Minorities                                                           | CC BY 4.0     | [Source](https://commons.wikimedia.org/wiki/File:View_over_Amman_from_the_Citadel,_Jordan,_2023.jpg)                                                          |
| `/images/listings/lst-04-3.webp`              | Fatbooo                                                                          | BY 2.0        | [Source](https://www.flickr.com/photos/81788338@N00/574666448)                                                                                                |
| `/images/listings/lst-05-2.webp`              | Jeremy Levine Design                                                             | BY 2.0        | [Source](https://www.flickr.com/photos/25186605@N04/3640924252)                                                                                               |
| `/images/listings/lst-05-3.webp`              | Foto Miki Digital                                                                | PDM 1.0       | [Source](https://www.flickr.com/photos/96511847@N04/9200419155)                                                                                               |
| `/images/listings/lst-07-3.webp`              | w_lemay                                                                          | BY-SA 2.0     | [Source](https://www.flickr.com/photos/59081381@N03/54210255906)                                                                                              |
| `/images/listings/lst-08-2.webp`              | Tuantranseo                                                                      | CC BY 4.0     | [Source](https://commons.wikimedia.org/wiki/File:3D_Rendering_of_Modern_Luxury_Villa_Exterior_with_Pool.jpg)                                                  |
| `/images/listings/lst-08-3.webp`              | flooringclarity                                                                  | BY 2.0        | [Source](https://www.flickr.com/photos/187837216@N04/49862231446)                                                                                             |
| `/images/listings/lst-09-3.webp`              | lizzie.datify                                                                    | BY 2.0        | [Source](https://www.flickr.com/photos/133418222@N05/17503500234)                                                                                             |
| `/images/listings/lst-10-1.webp`              | Deror_avi                                                                        | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Amman_P1090320.JPG)                                                                                          |
| `/images/listings/lst-10-2.webp`              | Shixart1985                                                                      | CC BY 2.0     | [Source](https://commons.wikimedia.org/wiki/File:Modern_living_room_with_stylish_furniture_and_a_view_of_the_outdoors_in_a_cozy_apartment_setting.jpg)        |
| `/images/listings/lst-10-3.webp`              | ChrisCaparro                                                                     | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:8527-Brier-Dr-1.jpg)                                                                                         |
| `/images/listings/lst-11-2.webp`              | Taha Al-Hayali                                                                   | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Landscape_View_Amman.jpg)                                                                                    |
| `/images/listings/lst-11-3.webp`              | Kai Schreiber                                                                    | BY-SA 2.0     | [Source](https://commons.wikimedia.org/w/index.php?curid=201851602)                                                                                           |
| `/images/listings/lst-12-3.webp`              | Ajay Suresh from New York, NY, USA                                               | CC BY 2.0     | [Source](<https://commons.wikimedia.org/wiki/File:Bed_%26_Nightstand_(49875912823).jpg>)                                                                      |
| `/images/listings/lst-13-1.webp`              | Matt Bango                                                                       | CC0 1.0       | [Source](https://stocksnap.io/photo/modern-design-DTZVUDUTRV)                                                                                                 |
| `/images/listings/lst-13-2.webp`              | J.Stiegler                                                                       | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:7.5_Wohnzimmer._Poliert.jpg)                                                                                 |
| `/images/listings/lst-13-3.webp`              | Category:Government of the United States Virgin Islands                          | Public domain | [Source](https://commons.wikimedia.org/wiki/File:USVI_IMG_5427_-_Modern_white_kitchen_with_stainless_steel_sink_appliances_and_marble_floor.jpg)              |
| `/images/listings/lst-14-2.webp`              | theilr                                                                           | BY-SA 2.0     | [Source](https://www.flickr.com/photos/90863480@N00/14976290563)                                                                                              |
| `/images/listings/lst-14-3.webp`              | Tom Anderson                                                                     | BY 2.0        | [Source](https://www.flickr.com/photos/56167057@N00/7060284229)                                                                                               |
| `/images/listings/lst-15-2.webp`              | Freedom's Falcon                                                                 | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Armenian_Quarter_in_Amman_1.jpg)                                                                             |
| `/images/listings/lst-15-3.webp`              | Paintzen                                                                         | BY 2.0        | [Source](https://www.flickr.com/photos/147489968@N06/29813588502)                                                                                             |
| `/images/listings/lst-16-3.webp`              | Freedom's Falcon                                                                 | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Z_Red_Stone_House_Amman.jpg)                                                                                 |
| `/images/listings/lst-17-2.webp`              | w_lemay                                                                          | BY-SA 2.0     | [Source](https://www.flickr.com/photos/59081381@N03/54209321147)                                                                                              |
| `/images/listings/lst-17-3.webp`              | 大阪市立自然史博物館 Osaka Museum of Natural History                             | CC BY 2.0     | [Source](https://commons.wikimedia.org/wiki/File:202303musnh_b_facility022.jpg)                                                                               |
| `/images/listings/lst-18-2.webp`              | No machine-readable author provided. Fj6231 assumed (based on copyright claims). | CC0           | [Source](https://commons.wikimedia.org/wiki/File:Aoi_osaki.jpg)                                                                                               |
| `/images/listings/lst-18-3.webp`              | Sandstein                                                                        | CC BY 3.0     | [Source](https://commons.wikimedia.org/wiki/File:Bernerhof_Chandelier_Hall.jpg)                                                                               |
| `/images/listings/lst-19-1.webp`              | The Building Envelope                                                            | CC0 1.0       | [Source](https://stocksnap.io/photo/glass-wall-GID9EW0L7Z)                                                                                                    |
| `/images/listings/lst-19-2.webp`              | Divyakantl                                                                       | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:0X8A2797.jpg)                                                                                                |
| `/images/listings/lst-19-3.webp`              | vitroid                                                                          | BY 2.0        | [Source](https://www.flickr.com/photos/77581941@N00/4079638719)                                                                                               |
| `/images/listings/lst-20-1.webp`              | FOCA Stock                                                                       | CC0 1.0       | [Source](https://stocksnap.io/photo/glass-building-CRXV0EN5I8)                                                                                                |
| `/images/listings/lst-20-2.webp`              | The Building Envelope                                                            | CC0 1.0       | [Source](https://stocksnap.io/photo/building-perspective-HZT7MU3I7S)                                                                                          |
| `/images/listings/lst-20-3.webp`              | lyng883                                                                          | BY 2.0        | [Source](https://www.flickr.com/photos/87616709@N00/4193828455)                                                                                               |
| `/images/listings/lst-21-1.webp`              | Image Catalog                                                                    | CC0 1.0       | [Source](https://www.flickr.com/photos/132795455@N08/21894316762)                                                                                             |
| `/images/listings/lst-21-2.webp`              | Moc hoa binh                                                                     | CC BY-SA 4.0  | [Source](<https://commons.wikimedia.org/wiki/File:1-_TANG_TRET_(2).jpg>)                                                                                      |
| `/images/listings/lst-21-3.webp`              | Openverse contributor                                                            | CC0 1.0       | [Source](https://www.rawpixel.com/image/6077468/dsc09505)                                                                                                     |
| `/images/listings/lst-22-1.webp`              | w_lemay                                                                          | BY-SA 2.0     | [Source](https://www.flickr.com/photos/59081381@N03/52454870275)                                                                                              |
| `/images/listings/lst-22-2.webp`              | Jkrona - https://www.alternate-immobilien.de/                                    | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Alternate_Art_%26_Design.jpg)                                                                                |
| `/images/listings/lst-22-3.webp`              | Category:Government of the United States Virgin Islands                          | Public domain | [Source](https://commons.wikimedia.org/wiki/File:USVI_IMG_5428_-_Modern_white_kitchen_with_sleek_cabinets_marble_flooring_and_stainless_steel_appliances.jpg) |
| `/images/listings/lst-23-1.webp`              | w_lemay                                                                          | BY-SA 2.0     | [Source](https://www.flickr.com/photos/59081381@N03/51752274699)                                                                                              |
| `/images/listings/lst-23-2.webp`              | Freedom's Falcon                                                                 | CC BY-SA 3.0  | [Source](https://commons.wikimedia.org/wiki/File:Abdoun_Park.jpg)                                                                                             |
| `/images/listings/lst-23-3.webp`              | dalecruse                                                                        | BY 2.0        | [Source](https://www.flickr.com/photos/91873384@N04/53945568809)                                                                                              |
| `/images/listings/lst-24-1.webp`              | Producer (talk)                                                                  | CC BY-SA 3.0  | [Source](<https://commons.wikimedia.org/wiki/File:Cars_driving_past_a_house_in_Amman,_Jordan_(31_July_2007).jpg>)                                             |
| `/images/listings/lst-24-2.webp`              | Openverse contributor                                                            | CC0 1.0       | [Source](https://www.rawpixel.com/image/5925977/photo-image-frame-light-public-domain)                                                                        |
| `/images/listings/lst-24-3.webp`              | jjes84                                                                           | BY 2.0        | [Source](https://www.flickr.com/photos/37779177@N03/52179477482)                                                                                              |
| `/images/listings/lst-25-2.webp`              | imgugler                                                                         | BY 2.0        | [Source](https://www.flickr.com/photos/132660005@N06/19234978525)                                                                                             |
| `/images/listings/lst-25-3.webp`              | ReneS                                                                            | BY 2.0        | [Source](https://www.flickr.com/photos/63504485@N00/14862958)                                                                                                 |
| `/images/listings/lst-26-1.webp`              | Rania al-Bahara                                                                  | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:%D8%AF%D8%B1%D8%AC_%D8%AC%D8%A8%D9%84_%D8%B9%D9%85%D8%A7%D9%86_%D9%82%D9%88%D8%B3_%D9%82%D8%B2%D8%AD.jpg)    |
| `/images/listings/lst-26-2.webp`              | Dan Lundberg                                                                     | CC BY-SA 2.0  | [Source](<https://commons.wikimedia.org/wiki/File:20110301_Jordan_0114_Amman_rev_(6151640748).jpg>)                                                           |
| `/images/listings/lst-26-3.webp`              | Mike Moloney                                                                     | CC0 1.0       | [Source](https://stocksnap.io/photo/city-buildings-ZJAMY1RLNW)                                                                                                |
| `/images/listings/lst-27-1.webp`              | Martin Nikolaj Christensen from Sorø, Denmark                                    | CC BY 2.0     | [Source](<https://commons.wikimedia.org/wiki/File:Sunset_from_Radisson_Blu_in_Tala_Bay,_Aqaba_(6156241010).jpg>)                                              |
| `/images/listings/lst-27-2.webp`              | Foto Miki Digital                                                                | PDM 1.0       | [Source](https://www.flickr.com/photos/96511847@N04/9199999759)                                                                                               |
| `/images/listings/lst-27-3.webp`              | Basile Morin                                                                     | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Canopy_bed_of_Khan_Pool_Suite_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg)                 |
| `/images/listings/lst-28-2.webp`              | Sarahamjad                                                                       | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Aqaba_from_Red_sea.jpg)                                                                                      |
| `/images/listings/lst-28-3.webp`              | Aroobhj                                                                          | CC BY 4.0     | [Source](<https://commons.wikimedia.org/wiki/File:Aqaba_jordan_gandor_2024_(1).jpg>)                                                                          |
| `/images/listings/lst-29-1.webp`              | w_lemay                                                                          | BY-SA 2.0     | [Source](https://www.flickr.com/photos/59081381@N03/52174597824)                                                                                              |
| `/images/listings/lst-29-2.webp`              | jubybivin                                                                        | CC0 1.0       | [Source](https://wordpress.org/photos/photo/3646b01489/)                                                                                                      |
| `/images/listings/lst-29-3.webp`              | nenad53                                                                          | BY 2.0        | [Source](https://www.flickr.com/photos/202780880@N02/54522167498)                                                                                             |
| `/images/listings/lst-30-1.webp`              | Alexandre Prevot                                                                 | BY-SA 2.0     | [Source](https://www.flickr.com/photos/32569229@N06/54360787328)                                                                                              |
| `/images/listings/lst-30-2.webp`              | Loroli                                                                           | Public domain | [Source](https://commons.wikimedia.org/wiki/File:AlberoNataleLor.JPG)                                                                                         |
| `/images/listings/lst-30-3.webp`              | Evolve&amp;Co                                                                    | CC BY-SA 4.0  | [Source](https://commons.wikimedia.org/wiki/File:Hotel_Flor_Guest_Room_Double_Queen.jpg)                                                                      |

</details>
- **Map Data & Engine:** Interactive street maps rendered via [MapLibre GL JS](https://maplibre.org/) using free community vector tiles from [OpenFreeMap](https://openfreemap.org/) (`positron` style).

---

**Made by Hayderov · المصمم و المطور: حيدروف**
