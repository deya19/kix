# 01 · Design system

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "Build the design system exactly as shown in the attached image." (Attached: the design-system sheet, the same as `kix-assets/kix-assets/prompt-assets/wix-design-system.png`.)

## Goal

Every later page (home, sign in, create account, explore, product, cart) is built from one set of tokens and primitives. A `/design-system` page reproduces the attached sheet at 1440px with real components, so anyone can check a token or a primitive state at a glance.

## Out of scope

- Real pages (home, explore…), Wix data wiring, the cart and auth logic. The primitives render static or mock data only.
- React twins for every primitive. Only the primitives that islands will need first get twins (Button, IconButton, QuantityStepper, SizeSelector, ColorSwatch). The rest get twins when an island needs them.
- Dark mode. The sheet doesn't show it.

## Decisions

- **Styling: Tailwind v4** (user's choice). Add `tailwindcss` and `@tailwindcss/vite`, and import Tailwind from `src/styles/global.css`. Tokens go in `@theme`, and primitive styles go in `@layer components` as `.k-*` classes, so Astro components and React twins share the same classes.
- **Icons: Lucide** (user's choice). Add `@lucide/astro` for Astro components and `lucide-react` for islands, at 24px with a 1.5 stroke (the sheet's line weight). The 20 icons on the sheet map to search, user, shopping-bag, heart, menu, layout-grid, chevron-left/right/up/down, plus, minus, x, square-pen (customize), lock (Lucide's closest match to the sheet's lock-bag icon), truck, shield-check, refresh-cw, gift, star, plus share (upload), bookmark and eye.
- **Font: free lookalike** (user's choice). Self-host Inter Tight (600/700, for the condensed headlines, uppercase product names, buttons and nav) and Inter (400/500, for body, captions and inputs) through `@fontsource`. No CDN.
- **Images: Kix catalog photos** (user's choice). Copy 4 product photos and 2 extra colorway photos into `public/design-system/` for the sheet's mock data, and record this in AGENTS.md.
- **Brand mark:** the sheet's swoosh is replaced by a "KIX" text wordmark (Inter Tight 700 italic), clearly marked as a placeholder in code (`<!-- PLACEHOLDER: Kix wordmark -->`) and in the report.
- **Product names:** real-brand names from the sheet are swapped for catalog products. The four cards become Kix Court 1 Retro ($229), Kix Summit High ($139), Kix Sandlot Suede (badge NEW, $119) and Kix Nightshift High (badge 16% OFF, sale $159, was $189). The Typography sample reads "New Release / Kix Court 1 Retro". The breadcrumb reads "Home / Men / Kix Meridian Premium / Customize".
- **Sale price:** the catalog has one price per product and no sale prices, so the 16% OFF card's prices on the sheet are demo props only, labelled `demo` in `src/data/design-system.ts`. They never reach real pages.
- **Ratings:** there's no reviews source yet, and AGENTS.md forbids invented ratings. A `Rating` primitive is built (full, half and empty stars), and ProductCard shows it only when it's given a `rating` prop. On the sheet, the cards pass sample values from `design-system.ts`, marked as a sheet-only specimen. Real pages pass nothing until a reviews source exists.
- **Thumbnails:** the catalog has one photo per colorway and no Side/Front/Back/Top/Bottom views. The sheet's strip uses the Court 1 Retro's two colorway photos plus four marked placeholders (on the surface color, labelled with the view name). The "3D View" tile is a placeholder that the 3D viewer plan will hook up later.
- **Canvas scale:** the image is 1536px wide and the target is 1440px, so sizes are scaled by 0.9375 (1440 ÷ 1536). The named type scale (56/64 … 12/16) is taken as stated, since it's a spec, not a measurement.
- **Plans folder:** AGENTS.md says `prompts/`, but the repo has `prompt/`. This plan uses the existing `prompt/` folder, and close-out will propose aligning AGENTS.md.
- **Phone layout (390px):** sheet panels stack in one column in sheet order. Product cards become a 2-column grid, the nav collapses to wordmark + bag + menu icon, chips and sizes wrap, and thumbnails scroll horizontally.

## Context

- Read: `AGENTS.md`, `prompt/TEMPLATE.md`, `astro.config.mjs`, `package.json`, `src/layouts/Layout.astro`, `kix-assets/kix-assets/kix-catalog/README.md`, `catalog.json`, `products/kix-court-1-retro/product.json`.
- Resolved versions: astro 5.18.2, @astrojs/react 4.4.2, react 18.3.1, @wix/astro 2.75.5. Node 24.22.1.
- To read before building: Tailwind v4 "Using Vite" + Astro guide (tailwindcss.com/docs/installation/framework-guides/astro), Astro 5 styling docs, Lucide Astro + React package docs, Fontsource Inter / Inter Tight install pages.
- No earlier plans.

## Approach

**Tokens** (`src/styles/global.css`, `@theme`). These are the only place these values live.

| Group | Tokens (from the sheet) |
|---|---|
| Color | `primary #E10600`, `ink #111111`, `background #F7F1E9`, `surface #EDE3DB`, `text-secondary #6B7280`, `success #2F6B3A`, `warning #F6A21A`, `info #2563EB`, `sale #FF6B6B`, `border #E5E7EB`, `white #FFFFFF` |
| Derived (proposed) | `ink-hover #3A3A3A`, `ink-pressed #555555`, `disabled-bg #D1D5DB`, `disabled-fg #F3F4F6`, `panel #FBF7F2` (the sheet's panel fill), badge tints `primary-tint #FDE3E1`, `sale-tint #FFE4E4`, `info-tint #DBEAFE`, `success-tint #DCEBDD`, `surface-tint #F1ECE6`, `custom-tint #F3E6D8` (text `#8A5A2B`), plus card-tile pastels `tile-rose #F5E9E7`, `tile-mint #DDF1EE`, `tile-apricot #FBE3C8`, `tile-pink #F8D4D4` |
| Type | `font-display: "Inter Tight"`, `font-sans: "Inter"`. Scale: display 56/64, h1 40/48, h2 32/40, h3 24/32, body 16/24, small 14/20, caption 12/16. Weights 400/500/600/700. Product names are uppercase 600 with letter-spacing 0.01em |
| Radius | `radius-sm 4px` (buttons, inputs, size tiles, badges), `radius-md 8px` (panels, cards, thumbnails), `radius-full` (chips, swatches) |
| Space | Tailwind's 4px base. Panel padding 24px, panel gap 16px |
| Size | `control-lg 48px` (primary button, inputs), `control-md 44px` (Shop Now, Save Design), `icon-btn 52px`, `size-tile 48×36`, `swatch 32px`, `icon 24px` |
| Shadow | `shadow-panel: 0 1px 2px rgb(17 17 17 / .04)` (the sheet's panels are nearly flat) |
| Motion | `ease-out cubic-bezier(.2,.8,.2,1)`, `duration-fast 120ms`, `duration-base 200ms` |

**Primitives** (`src/components/ui/*.astro`; classes in `@layer components`; callers pass layout classes only):

- `Button`: variants `primary` (ink fill, white text, leading + trailing icon), `secondary` (white fill, 1px border, trailing chevron), `outline-icon` (Save Design). States default, hover, pressed, disabled, focus-visible (2px primary ring). Sizes `lg` and `md`.
- `IconButton`: variants `outline` (heart, share, bookmark) and `solid` (bag), size 52.
- `Input` (text/email/password, optional leading icon such as search, password eye toggle), `Select` (native `<select>` styled, chevron icon), `QuantityStepper` (− value +).
- `NavBar` (wordmark, MEN active + WOMEN, KIDS, CUSTOMIZE, MEMBERSHIP, bag + user icons), `Breadcrumb`, `Chip` / `ChipGroup` (All active ink pill; Running, Basketball, Skate, Training, Lifestyle).
- `ProductCard`: pastel tile with image, optional badge top-left, bag IconButton (small, solid) bottom-right, uppercase name, price or sale price + struck old price, optional `Rating`.
- `Rating` (0–5 in halves, star icons, sr-only text).
- `Thumbnail` / `ThumbnailStrip` (selected = 1.5px ink border, caption under each).
- `ColorSwatch` (selected = 2px ink ring with a gap), `SizeSelector` (5-column grid; selected = ink border; disabled = struck).
- `Badge`: variants `new-release` (primary fill, white), `sale` (sale-tint, primary text), `bestseller` (info-tint, info), `limited` (surface-tint, text-secondary), `in-stock` (success-tint, success), `customizable` (custom-tint, brown).
- `Icon` wrapper: maps a name to a Lucide icon at 24px with a 1.5 stroke.

**Sheet page:** `src/pages/design-system.astro` lays out the sheet's three rows on the panel grid in `site.css`. Row 1 holds Brand Colors, Typography, Buttons and Input Fields. Row 2 holds Navigation and Product Card Variations. Row 3 holds Thumbnails, Selectors, Badges and Icons. Each panel has a title and subtitle copied from the sheet. Mock data lives in `src/data/design-system.ts`.

**Layout:** `Layout.astro` imports `global.css`, sets the background token, `lang`, and a `title` prop.

No new events, secrets or Wix calls.

## Steps

- [x] 1. Install `tailwindcss @tailwindcss/vite @lucide/astro lucide-react @fontsource/inter @fontsource/inter-tight`, and add the Vite plugin to `astro.config.mjs` (check: `npm run check` passes and the dev server starts).
- [x] 2. Write `global.css` tokens + base, `site.css`, and wire them into `Layout.astro` (check: a test div with `bg-primary font-display` renders red with Inter Tight).
- [x] 3. Build Button, IconButton, Icon and Badge (check: all states render on the sheet; the hover and pressed classes also work inside a real `<button>`).
- [x] 4. Build Input, Select, QuantityStepper and the password toggle (check: keyboard focus ring and the eye toggle work).
- [x] 5. Build NavBar, Breadcrumb and Chip (check: matches the sheet's Navigation panel).
- [x] 6. Build Rating and ProductCard, and copy the photos (check: 4 cards match the sheet, including badge, sale and pastel tiles).
- [x] 7. Build Thumbnail, ColorSwatch and SizeSelector (check: selected states match).
- [x] 8. Build React twins for Button, IconButton, QuantityStepper, SizeSelector and ColorSwatch with the same classes (check: one island demo on the sheet renders the same as its Astro version).
- [x] 9. Assemble `/design-system` (check: screenshot at 1440 vs the image; list differences, fix, repeat).
- [x] 10. Phone pass (check: 390px screenshot through a same-origin iframe or emulation).
- [x] 11. `npm run build` ✅. `npm run check` not run: the script and `@astrojs/check` don't exist yet (see Result).

## Files

- Create: `src/styles/global.css`, `src/styles/site.css`, `src/components/ui/{Button,IconButton,Icon,Input,Select,QuantityStepper,NavBar,Breadcrumb,Chip,ProductCard,Rating,Thumbnail,ColorSwatch,SizeSelector,Badge}.astro`, `src/components/ui/react/{Button,IconButton,QuantityStepper,SizeSelector,ColorSwatch}.tsx`, `src/data/design-system.ts`, `src/pages/design-system.astro`, `public/design-system/*.png` (6 catalog photos).
- Change: `astro.config.mjs` (Tailwind Vite plugin), `package.json` / `package-lock.json`, `src/layouts/Layout.astro`, `AGENTS.md` (image source record, at close-out with approval), `prompt/README.md` (index).

## Acceptance criteria

- WHEN `/design-system` is opened at 1440px THE SITE SHALL show all 10 panels in the sheet's arrangement, with the sheet's colors, type scale, radii, copy (except brand marks and product data) and icons.
- WHEN a button is hovered, pressed, disabled or keyboard-focused THE SITE SHALL show the matching state style.
- WHEN a size, swatch or thumbnail is selected THE SITE SHALL show the selected border or ring from the sheet.
- WHEN the page is opened at 390px THE SITE SHALL stack panels in one column with no horizontal page scroll.
- WHEN any color, font, radius or motion value is used THE SITE SHALL take it from a token in `global.css`; `grep` finds no hex values outside it, except shoe data.

## Verification

- `npm run check` and `npm run build` output.
- Screenshots of `/design-system` at 1440px and 390px placed next to the sheet, with a list of remaining differences.
- `grep -rnE "#[0-9A-Fa-f]{3,6}" src --include=*.astro --include=*.tsx` → no hits outside data files.
- Keyboard tab-through of the Buttons and Input Fields panels (focus visible).

## Risks and open questions

- Inter Tight is close to Helvetica Now Condensed but not identical: headlines will be a little wider. Estimated values (badge tints, panel fill, hover/pressed grays, tile pastels, spacing) are read from the image and listed as estimates in the report.
- Four new dependencies (Tailwind + its Vite plugin, Lucide for Astro and React, Fontsource ×2). Approved in principle by the answers above; versions will be checked at install.
- The catalog photos have their own backgrounds. If they aren't transparent, the pastel tiles will show only as a frame. That will be checked in step 6 and reported.
- No money or Wix AI credits are spent.

## Result

Shipped `/design-system`: all 10 panels of the sheet built from tokens in `global.css` and 15 Astro primitives in `src/components/ui/`, plus React twins (Button, IconButton, QuantityStepper, SizeSelector, ColorSwatch, Icon). Build passes. The page was compared with the sheet at 1440px (1148px tall vs the sheet's ~960) and 390px (no horizontal scroll).

**Differences from the plan**

- Photos are converted to 640px WebP (15–22 KB each, not 1 MB PNGs). Only 4 ship: Court 1 Retro, Summit High, Sandlot Suede, Nightshift High. The catalog photos have their own pastel backgrounds, so the tile tones only show while an image loads.
- Thumbnails: the Side tile is the Court 1 Retro photo. Front, Back, Top, Bottom and 3D View are marked placeholders ("No photo", `data-placeholder="product-view"`), because the catalog has no per-view photos.
- The 16% OFF card uses the `sale-solid` badge (coral fill, white text), because the sheet's card badge differs from the Badges panel's "16% OFF" (tint).
- The Selectors island uses `client:load`. `client:visible` never hydrated in headless Chrome during verification. The island is small and only on this page.
- Panel column ratios were set to the sheet's measured panel widths, not the first estimate.
- `npm run check` doesn't exist in `package.json`, and `astro check` needs the new dependency `@astrojs/check`. Not added without approval.

**Values estimated from the image:** panel fill, hover and pressed grays, disabled colors, badge tints and text colors, swatch navy and olive, card tile pastels, every spacing and size, and the panel title size (19px).

**Lessons**

- Grid tracks for panels need `minmax(0, …fr)`: inputs and nowrap buttons otherwise stretch their track past the page.
- `@lucide/astro` takes `stroke-width` (kebab-case). `lucide-react` takes `strokeWidth`.
- Headless verification: Chrome won't size a window below about 500px. `Emulation.setDeviceMetricsOverride` over CDP (Node 24's built-in WebSocket) gives true 390px shots with no new dependency.

**One-pass prompt:** "Build plan 01 design system from the attached sheet: Tailwind v4, Lucide, Inter Tight + Inter, catalog photos as WebP, Selectors island client:load."
