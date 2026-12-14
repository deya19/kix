# 03 · Sign in and Create account pages

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "Build the sign in and create account pages from the two attached designs using our design system components." Follow-up: "Include field validation, loading and error states, the password visibility toggle and the Continue with Google button, and make both pages work on phones. Don't connect real sign in yet." (Attached: sign-in design and create-account design, each 1448×1086.)

## Goal

`/login` and `/signup` look like the two designs at 1440px and stack cleanly at 390px. Shoppers get inline field validation, a password show/hide toggle, a loading state on submit and on Continue with Google, and a form-level error message. Nothing talks to Wix yet. Both forms submit through one stub module that has the same result shape the kit's members layer returns, so the wiring plan only swaps the transport and leaves the UI alone.

## Out of scope

- Real authentication: `/api/auth/*` calls, the kit's members layer, the Members Area app install, saving names, reCAPTCHA, the email-verification code step, the owner-approval notice, forgot-password email. All of this goes into the next plan (see "Decided for the wiring plan").
- `/account`, `/terms`, `/privacy` and `/forgot-password` pages. Links point at those routes and return 404 until they exist.
- Analytics events, dark mode, footer (neither design shows one).

## Decisions

- **No real sign-in** (user's follow-up). `src/scripts/auth-stub.ts` exports `signIn(email, password)`, `signUp({ firstName, lastName, email, password })` and `continueWithGoogle()`. Each waits about 900ms and returns an `AuthResult` shaped like the kit's `LoginResult` (`{ state: 'SUCCESS' | 'EMAIL_VERIFICATION_REQUIRED' | 'OWNER_APPROVAL_REQUIRED' | 'FAILURE', errorCode?, error? }`). It always returns `FAILURE` with `errorCode: 'notConnected'`, and the page shows "Sign in isn't live yet. Check back soon." In dev only (`import.meta.env.DEV`), the query string `?authDemo=invalidCredentials|emailAlreadyExists|serviceError` forces that outcome, so every error message can be screenshotted. The production build ignores it.
- **"Remember me" dropped** (user's choice). Wix sessions always persist, so the checkbox would do nothing. "Forgot password?" sits right-aligned on that row by itself and links to `/forgot-password`.
- **Name fields kept** (user's choice: save names after signup). They are validated now and passed to the stub. Saving them to the profile is part of the wiring plan.
- **Brand:** the existing `NavBar variant="bar"` with the KIX wordmark placeholder, using the home's `navLinks`, and no `current` link (the designs highlight "MEN", but these pages don't belong to a section). Google's official G is the one outside brand mark allowed (AGENTS.md), stored as `public/brand/google-g.svg`.
- **Hero images: Kix catalog photos**, matching what the home plan did. Stock photos would show other brands' shoes, and the designs' shoes are Nike references only. Sign in uses Court 1 Retro Team Red/White, the design's red and white high-top (`public/home/stage/kix-court-1-retro--team-red-white.webp`, already 1200px). Create account uses Strap High LX Burgundy/Sail, the closest match to the design's burgundy high-top. It gets converted to a 1200px WebP at `public/auth/kix-strap-high-lx--burgundy-sail.webp`. **Difference from the design:** each page shows one shoe. The create-account design stacks two shoes on plinths, but our photos have their own backgrounds and can't be combined. No plinths.
- **Panel color matches the photo edge** so the shoe floats, as on the home stages. Sign in reuses `--color-stage-sand`, create account reuses `--color-stage-blush`. The photo sits at the bottom of the panel, and a top `mask-image` fade blends it into the panel color.
- **Getting between the two pages:** neither design links sign in and create account. Under each card I add one small centered line: "New to Kix? **Create account**" and "Already a member? **Sign in**". This is an addition to the designs.
- **Validation**, in a vanilla script with no new dependency. It runs on blur after the shopper has typed, and on submit. Each field gets `aria-invalid`, plus a message under it linked with `aria-describedby`. On submit, focus moves to the first invalid field.
  - Sign in: email is required and must look like an email; password is required. Sign in has no length rule, so it doesn't leak the password policy.
  - Create account: first and last name are required. Email is required and must look like an email. Password must be at least 8 characters. Confirm password must match. The terms box must be checked.
  - Messages: "Enter your first name", "Enter your last name", "Enter your email", "Enter a valid email", "Enter your password", "Use at least 8 characters", "Passwords don't match", "Agree to the terms to continue".
- **Loading:** the submit button gets `aria-busy="true"`, a spinner and the label "Signing in…" or "Creating account…". The form's fields and the Google button are disabled until the stub answers. The Google button has its own loading state the same way.
- **Error:** a form-level `FormAlert` with `role="alert"` above the submit button, red tint and an icon. Messages: `invalidCredentials` → "That email and password don't match.", `emailAlreadyExists` → "An account with this email already exists. Sign in instead." (with a link), `serviceError` / unknown → "Something went wrong. Try again.", `notConnected` → see above. Editing any field clears the alert.
- **Primitives:** pages compose `src/components/ui/` only. New or extended primitives, each added to `/design-system`:
  - `Input`: an optional visible label (`labelVisible`), `error` text, a `size="lg"` variant, and the existing password toggle. Sign in shows labels as the design does; create account uses placeholders and keeps its labels visually hidden.
  - `Button`: a `loading` prop (spinner, `aria-busy`) and a `leading` slot for an image such as the Google G.
  - New `Checkbox`: 28px box with a check icon, and a label slot that can hold links.
  - New `Divider`: rule, "OR", rule.
  - New `FormAlert`.
  - New `AuthCard`: white card with a title and a slot.

  `AuthHero` (headline, subtitle, photo panel) and `AuthLayout` (nav plus the two-column split) live in `src/components/site/`.
- **Icons** (Lucide): `eye` and `eye-off` exist already. Add `check` (Check), `alert` (CircleAlert) and `loader` (LoaderCircle) to `icons.ts`, `Icon.astro` and `react/Icon.tsx`.
- **Canvas scale:** 1448 ÷ 1440 ≈ 1.0, so design pixels are used as measured. The two designs disagree slightly on nav height (120 and 92) and card sizes. I use the existing 96px nav bar and one card spec for both pages.
- **Phone layout (390px):**
  - The nav collapses to wordmark, bag and menu (existing behavior).
  - The hero comes first: headline at `--text-stage-sm` (44px), the subtitle, then the shoe photo cropped to 240px tall on the panel color.
  - The card follows at full width with a 16px gutter on the page background. Card padding drops to 24px and the title to 36px.
  - Names stay as two columns (`minmax(0,1fr)` each). Buttons and inputs stay full width, and no row overflows.
- **Page meta:** title "Sign in | Kix" and "Create account | Kix", each with a short description. Both send `<meta name="robots" content="noindex">`.

## Decided for the wiring plan (not built here)

- reCAPTCHA: add a widget (user's choice). The site requires it: a probe POST to `/api/auth/signup` on 2026-12-12 returned `422 {"errorCode":"missingCaptchaToken"}`, and no member was created. `@wix/astro` 2.75.5's credentials route accepts `recaptchaToken` / `invisibleRecaptchaToken`. Which site key Wix headless expects still has to be confirmed with `wix-docs`. This adds Google's reCAPTCHA script, a new service, and was approved in principle.
- Names: deploy the kit's members layer, install the Members Area app, and save names with `updateMember` after the callback (user's choice).
- `@wix/astro` 2.75.5 has these routes: `/api/auth/login` (GET with `?idp=google` for Google), `/signup`, `/verify-email`, `/logout`, `/callback`, `/logout-callback`. It has no `/reset-password` route, even though the kit playbook lists one. Forgot password will call Send Recovery Email.

## Context

- Read: `AGENTS.md`, `prompt/02-home-page.md`, `src/layouts/Layout.astro`, `src/components/ui/{Input,Button,NavBar,Icon}.astro`, `icons.ts`, `global.css` (tokens and primitives), `src/pages/index.astro`.
- Read the `@wix/astro` 2.75.5 auth runtime source (`build/dependencies/astro-auth/backend-runtime/`): routes, response shapes and the JSON or form `failureUrl` behavior.
- Skills: `wix-headless-kit` → `wix-headless-templates/members/INSTRUCTIONS.md` (the `LoginResult` contract and error codes), `auth-core.ts` (how captcha is handled).
- Catalog photo edge colors: Court 1 Retro Team Red/White is about `#c5a480` (matches `--color-stage-sand`). Strap High LX Burgundy/Sail is about `#cc9f9f` to `#f5c3c5` (`--color-stage-blush`).
- Builds on plans 01 and 02.

## Approach

- **Pages:** `src/pages/login.astro` and `src/pages/signup.astro`. Each is `Layout` + `AuthLayout` (`AuthHero` and `AuthCard` containing the form). The forms are plain `<form novalidate>` with `name` attributes that match the kit's (`email`, `password`). That keeps a no-JS fallback possible later, when the forms post to `/api/auth/*` with `failureUrl`.
- **Script:** `src/scripts/auth-form.ts` binds every `[data-auth-form]`: validation rules declared with `data-rules`, submit handling that calls the stub, loading and error rendering, and the Google button. It is framework-free so the kit's framework-free `member-store.ts` can replace the stub later.
- **Copy:**
  - Sign in hero: "SNEAKERS MOVE CULTURE FORWARD" / "Same passion. A more personal experience."
  - Create account hero: "JOIN A BIGGER SNEAKER CULTURE" / "Create an account to track orders, save your favorites, and get early access to new releases."
  - Terms line: "I agree to the Terms of Service and Privacy Policy." The two links are underlined (preflight removes underlines, so set them explicitly).
  - Copy that promises features we don't have yet ("track orders", "early access") is the design's own copy and stays; flag it in Notes.
- **Design measurements** (px at 1440, estimated from the images):
  - Left panel: 788 wide (55%). Headline starts 85px below the panel top, 80px from the left.
  - Right side: `--color-panel` background. The card is centered vertically in the upper third: 520 wide, 40 padding, `--radius-md`, 1px `--color-border`, `--shadow-panel`.
  - Card title cap height is 40, followed by a 32 gap.
  - Field label 18px with 12px below it. Inputs are 60 tall with a 24 gap between fields (create account) or 32 (sign in, which has labels).
  - Submit button 68 tall, label 22px uppercase. Divider gap 24 above and below. Google button 68 tall, 20px label.
- **Proposed new tokens** (estimated):
  - Text: `--text-auth-title: 72px` (line-height 0.95), `--text-auth-card-title: 48px` (1), `--text-auth-lead: 20px` (30px), `--text-field-lg: 18px`, `--text-btn-auth: 22px`.
  - Sizes: `--size-control-auth: 60px`, `--size-btn-auth: 68px`, `--size-checkbox: 28px`, `--width-auth-card: 520px`.
  - Colors: none. Errors use `--color-primary` and `--color-primary-tint`; the panels reuse the stage tokens.
- No Wix calls, no secrets, no events, no new dependencies.

## Steps

- [x] 1. Tokens, the 3 icons, and the Google G asset. Convert the Strap High photo to WebP with Pillow (check: `npm run check`; the asset loads).
- [x] 2. Extend the primitives (`Input` label, error and lg; `Button` loading and leading slot), add the new ones (`Checkbox`, `Divider`, `FormAlert`, `AuthCard`), and add all of them to `/design-system` (check: the sheet renders every state, and the Button loading state is tested inside a real `<button>`).
- [x] 3. `auth-stub.ts` and `auth-form.ts`: validation, loading, error, `authDemo` in dev only (check: on `/design-system` or a scratch page, empty submit shows field errors and focuses the first one; a valid submit shows loading, then the alert).
- [x] 4. `AuthHero`, `AuthLayout`, and the `/login` and `/signup` pages (check: both render top to bottom; Tab order is logical).
- [x] 5. Desktop pass: screenshot at 1440, compare with each design, list the differences, fix, repeat.
- [x] 6. Phone pass: 390px screenshots through CDP emulation, with no horizontal scroll and the keyboard flow checked.
- [x] 7. `npm run check`, `npm run build`, hex grep, and a check that the `authDemo` string is absent from the built client JS (check: all pass).
- [x] 8. Commit each step. No release: AGENTS.md says to ask first, and sign-in isn't connected yet.

## Files

- Create: `src/pages/{login,signup}.astro`, `src/components/ui/{Checkbox,Divider,FormAlert,AuthCard}.astro`, `src/components/site/{AuthHero,AuthLayout}.astro`, `src/scripts/{auth-form,auth-stub}.ts`, `public/brand/google-g.svg`, `public/auth/kix-strap-high-lx--burgundy-sail.webp`.
- Change: `src/components/ui/{Input,Button,Icon}.astro`, `src/components/ui/icons.ts`, `src/components/ui/react/{Icon,Button}.tsx` (keep the twins in step), `src/styles/global.css`, `src/styles/site.css`, `src/pages/design-system.astro`, `prompt/README.md`.

## Acceptance criteria

- WHEN `/login` or `/signup` opens at 1440px THE SITE SHALL match its design's layout, spacing, type, colors and icons, except for the brand mark, the photos and the listed differences.
- WHEN a shopper submits with an empty or invalid field THE SITE SHALL show that field's message under it, mark it `aria-invalid`, and focus the first invalid field, without calling the stub.
- WHEN the shopper presses the eye button THE SITE SHALL show or hide the password and update the button's label.
- WHEN a valid form is submitted, or Continue with Google is pressed, THE SITE SHALL show the loading state, disable the form, and then show the form-level message from the stub's result.
- WHEN either page opens at 390px THE SITE SHALL stack hero then card, with no horizontal scroll.
- THE SITE SHALL send no credentials anywhere: there are no network requests on submit.

## Verification

- `npm run check` and `npm run build` output.
- Screenshots of both pages at 1440 and 390 next to the designs, with remaining differences listed. Also screenshots of the field-error, loading and alert states.
- `grep -rnE "#[0-9A-Fa-f]{3,6}" src --include=*.astro --include=*.tsx` returns no hits. `grep -r authDemo dist/` returns no hits.
- The browser network panel shows no request when a form is submitted.

## Risks and open questions

- Sizes are estimated from the images, and the design's condensed face is rendered in Inter Tight, which is wider. The headline may need a smaller size to fit 3 lines in a 788px panel. I'll tune that in the desktop pass.
- The 8-character password minimum is our own rule. When the forms are wired, Wix's own rule may differ: align with it then.
- No credits or money spent.

## Result

**Shipped:** `/login` and `/signup` from the designs, on new and extended primitives. Validation, the password toggle, loading and the form alert all run against `auth-stub.ts`, which sends nothing. The production bundle has no `authDemo`. `npm run check` and `npm run build` pass, the hex grep is clean, and screenshots were compared at 1440 and 390.

**Differences from the plan:**
- **New token `--color-stage-rose: #d6abaa`.** The plan reused `--color-stage-blush`, but that matches the Berry/Pink Foam photo. The Burgundy/Sail photo's edge is darker, so blush showed a seam.
- **`--text-auth-title` is 66px, not 72.** At 72, Inter Tight wraps "SNEAKER CULTURE" onto a third line; the design's condensed face fits it on two.
- **Smaller additions:**
  - `--text-btn-auth-sm` (20px Google label) and `--duration-spin` (spinner).
  - `.k-link` / `.k-link--muted` for the underlined "Forgot password?".
  - A `head` slot in `Layout.astro` for the `noindex` meta.
  - Routes `login`, `signup`, `forgotPassword`, `terms` and `privacy` in `src/data/home.ts`, and hero copy in `src/data/auth.ts`.
- **Buttons inside a busy form** keep their own colors at 50% opacity instead of the gray disabled style, so only the working button reads as "busy".
- **Busy fields** use the existing disabled-field style (`--color-surface-tint`). No new rule.
- **Steps 1–7** were built and checked in order, then committed together, not one commit per step.

**Remaining differences from the designs:**
- The nav is the site's 96px bar. The designs show it at 120px and 92px, with condensed link type.
- One shoe per page and no plinths.
- The headline and titles use Inter Tight, which is wider than the design's condensed face.
- The eye icon means "show password" on both pages. The create-account design shows a crossed eye at rest.
- A "New to Kix? / Already a member?" line sits under each card.
- "Remember me" is gone.

**Estimated from the images:** every size token in the "Auth pages" block of `global.css`, the panel split (788/652), the hero padding (88/80), the card padding (40) and the field gaps.

**Lessons:**
- Catalog photos carry their own background, so measure each photo's edge color before reusing a stage token.
- Input is now a wrapper `div.k-input` (label, field, error). A caller's `class` lands on the wrapper.
- Errors are linked through `aria-describedby`, so a hidden error must have empty text.
- Scripts can drive `.k-btn[aria-busy]` and `data-loading-label` without re-rendering.

**One-pass prompt:** "Build /login and /signup from the attached designs on our primitives: visible-label and error fields, a checkbox, an OR divider, a form alert, a busy button, and a card. Use one catalog shoe per page on a panel matching its photo edge. Validate inline, add the password toggle, loading and error states, and a Google button. Run everything against a stub that sends nothing. Drop Remember me, and stack hero then card on phones."
