# 02 · Home page

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "Build the complete home page from the attached design, the whole landing page from the header and hero down to the footer, using only our design system components. Use placeholder data shaped like the store data types the wix headless kit skill ships so we can swap in real Wix data later. Match the design at desktop and phone width, then release it." (Attached: the home design, identical to `kix-assets/kix-assets/prompt-assets/wix-home.png`, 774×2032.)

## Goal

`/` is the Kix landing page from the design: nav, hero carousel, Shop by Category, New Arrivals, the "Built for what's next" banner carousel, Popular Right Now, Members Get More and the footer. Every list reads typed mock data shaped exactly like the kit's storefront DTOs, so wiring Wix later swaps the data source and nothing else. It matches the design at 1440px and stacks cleanly at 390px, and it is live on the Wix site.

## Out of scope

- Wiring Wix Stores (no kit deploy, no seed, no cart). Add-to-bag buttons render but do nothing yet.
- The pages the home links to (category, product, membership, cart, account). Their links point at the planned routes and 404 until those plans ship.
- Ratings (no reviews source), the newsletter backend, social links.
- Dark mode, analytics events.

## Decisions

- **Hero and banner images: Kix catalog photos** (user's choice). Stock sneaker photos would show other brands' shoes. Hero slides: Court 1 Retro Team Red/White (slide 1, the design's red high-top), Strap High LX Berry/Pink Foam, Summit High Forest/Gum, Pacer 2 Ocean Blue. Banner slides: Nightshift High Black/White (slide 1, the design's black/white high-top), Drill TR Black/Blaze, Meridian Premium Sail/Black, Tempo Run Silver/Sky. Each slide links to its product.
- **Member perks: neutral copy** (user's choice). Three tiles with the design's icons and no numbers or promises: "Member Shipping Perks / Shipping benefits for members", "Easy Returns / Simple returns from your account", "Exclusive Access / Early drops & member-only releases". Copy lives in `src/data/home.ts`.
- **Newsletter: disabled placeholder** (user's choice). Built from `Input` + `IconButton`, both `disabled`, with a "Coming soon" caption; `data-placeholder="newsletter"`.
- **Social icons: left out** (user's choice) until real profiles exist.
- **Ratings: not shown.** The design's stars have no source and AGENTS.md forbids invented ratings; `ProductCard` already hides `Rating` without a `rating` prop.
- **Brand:** the swoosh becomes the existing KIX wordmark placeholder (nav and footer). Nike product names become catalog products. Footer: "© 2026 Kix. All rights reserved."; the "Company" column reads About Kix, Sustainability, Careers, Investors, News.
- **Data shape:** copy the kit's `storefront/app/wix/storefront/types.ts` verbatim to `src/wix/storefront/types.ts`, the path the kit's deploy uses (deploy never overwrites, so it stays the same file). `src/data/mock.ts` exports `categories: Category[]`, `products: ProductSummary[]`, and `newArrivals` / `popular` (`ProductSummary[]`, the catalog's curated lists), built from `kix-catalog` data. `imageUrl` holds a local `/home/…webp` path until Wix Media URLs replace it. A small mapper `toCardData(p: ProductSummary)` turns a DTO into `ProductCardData`, so the swap later touches only the data source.
- **Lists:** New Arrivals = the catalog's New Arrivals (Court 1 Retro, Strap High LX, Summit High). Popular = Meridian Premium, Nightshift High, Orbit High, Sandlot Suede. Categories = the five sport categories in the design's order (Lifestyle, Running, Basketball, Skate, Training) with `categories/*.png`.
- **Carousels work:** a vanilla script (`src/scripts/carousel.ts`) for both carousels: prev/next arrows, dots, arrow keys, `aria-roledescription="carousel"`, slide `aria-label` "n of 4", no autoplay, instant switch under `prefers-reduced-motion`. No new dependency.
- **Design system only:** pages compose the existing `src/components/ui/` primitives. The design needs pieces the sheet doesn't have, added as primitives with `.k-*` classes in `global.css`: `SectionHeader` (title + "View All" link), `CategoryTile`, `PerkTile`, and a `ProductCard` variant `layout="inline"` (name left, price right, as in New Arrivals). Home-only composites (`HomeHero`, `PromoBanner`, `SiteFooter`) live in `src/components/site/` and use primitives only. The new primitives are added to `/design-system` so the sheet stays complete.
- **Canvas scale:** 1440 ÷ 774 = 1.86. Page gutter 30px for full-bleed panels (hero, banner), 84px for content sections, content max 1272px.
- **Phone layout (390px):** nav collapses to wordmark + bag + menu (existing). Hero and banner stack: copy on top, shoe below, arrows and dots under the image. Categories become a horizontal scroll row (tiles 140px). New Arrivals and Popular become 2-column grids (New Arrivals' third card spans the row start; inline layout switches to stacked). Perks stack in one column. Footer: wordmark, then link columns in 2 columns, then newsletter full width.

## Context

- Read: `AGENTS.md`, `prompt/01-design-system.md`, `src/components/ui/{ProductCard,NavBar,Button,IconButton,Rating}.astro`, `icons.ts`, `global.css` tokens, `site.css`, `Layout.astro`, `kix-catalog/README.md`, `catalog.json`.
- Skill loaded: `wix-headless-kit` (folder shape `wix-project`, publisher `cli`); templates `storefront/app/wix/storefront/types.ts`.
- Lucide check: `arrow-left`, `arrow-right`, `truck`, `rotate-ccw`, `lock` exist; brand icons don't.
- Builds on plan 01.

## Approach

- **Data:** `src/data/mock.ts` (DTO-shaped catalog), `src/data/home.ts` (hero slides, banner slides, perks, footer columns: page copy, not store data).
- **Images:** convert the chosen catalog PNGs to WebP with Pillow (already on the machine): 640px for cards and category tiles, 1200px for hero/banner slides, into `public/home/`. About 22 files, ~20 KB / ~60 KB each.
- **Proposed tokens** (estimated from the image): `text-hero` 92/88 (hero title), `text-banner` 80/80, `tile-lavender #D9D8EC`, `tile-lilac #E8DDF4`, `tile-peach #F6C9BE`, `hero-bg #EBDCCB`, `banner-bg #D9C4BE`, `space-gutter 30px`, `space-section 84px`. Icons added to `icons.ts`: `arrow-left`, `arrow-right`, `returns` (rotate-ccw), `lock`.
- **Page:** `src/pages/index.astro` replaces the starter `Hero`/`Welcome` (deleted) and sets title "Kix | Sneakers built for what's next" and a description in `Layout`, plus one `h1` (hero slide 1 title; other slides use `h2`), OG tags and alt text.
- No Wix calls, no secrets, no events.

## Steps

- [x] 1. Copy `types.ts`, write `mock.ts`, `home.ts` and the mapper; convert images (check: `npm run check` passes; files in `public/home/` load).
- [x] 2. Tokens + icons + new primitives (`SectionHeader`, `CategoryTile`, `PerkTile`, `ProductCard` inline) and add them to `/design-system` (check: sheet renders them).
- [x] 3. `HomeHero` + `PromoBanner` + `carousel.ts` (check: arrows, dots and arrow keys switch slides; focus ring visible).
- [x] 4. Category, New Arrivals, Popular, Members sections and `SiteFooter`; assemble `index.astro` (check: page renders top to bottom).
- [x] 5. Desktop pass: screenshot at 1440, compare with the design, list differences, fix, repeat.
- [x] 6. Phone pass: 390px screenshot (CDP emulation), no horizontal scroll.
- [x] 7. `npm run check`, `npm run build`, hex grep (check: all pass).
- [x] 8. Commit, then `npm run release -- --version-type minor --comment "Home page"` (check: live URL shows the page at 1440 and 390).

## Files

- Create: `src/wix/storefront/types.ts`, `src/data/mock.ts`, `src/data/home.ts`, `src/components/ui/{SectionHeader,CategoryTile,PerkTile}.astro`, `src/components/site/{HomeHero,PromoBanner,SiteFooter}.astro`, `src/scripts/carousel.ts`, `public/home/*.webp`.
- Change: `src/pages/index.astro`, `src/components/ui/ProductCard.astro`, `src/components/ui/icons.ts` (+ `Icon.astro`/`react/Icon.tsx` maps), `src/styles/global.css`, `src/styles/site.css`, `src/layouts/Layout.astro` (description + OG props), `src/pages/design-system.astro`, `prompt/README.md`.
- Delete: `src/components/Hero.astro`, `src/components/Welcome.astro`, `src/assets/{astro,background,wix}.svg` (starter leftovers, once nothing imports them).

## Acceptance criteria

- WHEN `/` opens at 1440px THE SITE SHALL show the design's eight sections in order with its layout, spacing, type, colors and icons, Kix brand and products in place of Nike's.
- WHEN a carousel arrow, dot or arrow key is used THE SITE SHALL show that slide and update the active dot.
- WHEN `/` opens at 390px THE SITE SHALL stack sections as listed in Decisions with no horizontal page scroll.
- WHEN the mock data is replaced by kit data THE SITE SHALL need no component changes (components take `ProductSummary` / `Category`).
- THE SITE SHALL show no ratings, no shipping or returns promises, and no working newsletter submit.

## Verification

- `npm run check` and `npm run build` output.
- Screenshots of `/` at 1440 and 390 next to the design, with the remaining differences listed.
- `grep -rnE "#[0-9A-Fa-f]{3,6}" src --include=*.astro --include=*.tsx` → no hits.
- The release output's live URL, opened at 1440 and 390.

## Risks and open questions

- Catalog photos carry their own pastel backgrounds, so hero and banner shoes sit on a square photo, not floating on the panel as in the design. Mitigation: place the photo as a rounded block whose background matches; report it.
- Links to `/products/<slug>`, `/category/<slug>`, `/membership` 404 on the live site until those pages exist.
- Inter Tight is wider than the design's condensed face; hero titles may wrap differently.
- Release is public and was requested in the prompt. No money or Wix AI credits are spent.

## Result

Shipped `/` with all eight sections, released to https://headless-vvqxwkgqbsx-deyasaleh2-140a.wix-site-host.com (commits df0779f, 77eb7db). Store data is `src/data/mock.ts` (12 `ProductSummary`, 11 `Category`), typed with the kit's `types.ts` copied to `src/wix/storefront/types.ts`. Checked at 1440 and 390 locally and live: carousels (next, prev with wrap, dots, arrow keys), one `h1`, no broken images, no horizontal scroll at 390.

**Differences from the plan**

- One `site/StageCarousel.astro` serves both hero and banner (`variant`), instead of separate `HomeHero` and `PromoBanner`.
- Scale: the design runs about 1.86× the sheet's base sizes. The plan's DS-size controls looked half-size next to the design, so storefront-scale tokens were added (`text-stage` 96, `text-section` 52, `text-lead` 30, `text-card-lg` 22, `text-price-lg` 28, `control-xl` 76 and others) with new variants: `NavBar variant="bar"`, `Button size="xl"`, `IconButton variant="round"`, `ProductCard size="lg"` / `layout="inline"` / `aspect`, plus `CarouselDots`. All are on `/design-system` in a new Storefront panel.
- Stage backgrounds are six `stage-*` tokens sampled from each photo's edge; the photo fades into them with a radial mask so the shoe floats.
- The card bag button links to the product page (`Choose options for …`), following the kit's rule that products with options are picked on the PDP.
- Nav marks no link as current: MEN is bold in the design, but the home page isn't the Men page.
- Layout now emits a description, canonical and Open Graph tags, forced to https off localhost (a second release fixed `http://` URLs from the Wix worker).
- Starter `Hero`/`Welcome` components and their SVGs were removed.

**Remaining differences from the design:** hero stage is tan (the Court 1 Retro photo's backdrop) rather than cream; the banner is mint with a low-top rather than dusty pink with a high-top; no star ratings; card bag buttons are 52px (design ~70px); member perk copy is neutral; no social icons; Inter Tight is wider than the design's condensed face.

**Values estimated from the image:** every storefront type size, stage heights (752 / 543), section spacing (88–96px), grid gaps, perk tile height, footer column widths, dot and arrow sizes.

**Lessons**

- An image with `height: 100%` inside an auto-sized grid row doesn't resolve; the row grows to the image's intrinsic size. Pin the row (`grid-template-rows: minmax(0, 1fr)`) with a fixed container height.
- `Astro.url` on Wix hosting is `http:`; absolute URLs for SEO tags must be forced to https.
- `curl` in this shell fails TLS (exit 60); verify live pages through headless Chrome instead.

**One-pass prompt:** "Build plan 02 home page: storefront-scale tokens (design ≈1.86× sheet), one StageCarousel for hero + banner with photo-matched stage tokens and a radial fade, catalog photos as WebP, neutral perks, disabled newsletter, no socials, https SEO URLs, then release."

