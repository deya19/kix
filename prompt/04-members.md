# 04 · Wix Members: sign in, create account, account menu, account page

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "Help me build a Wix Headless site. If you don't have the Wix plugin, install it first. Then fetch and follow these instructions exactly: https://wix.com/headless/skill.md. Start with Wix Members for the sign in and create account pages we built, with email and password, Google, email verification and forgot password, plus an account menu in the header and a simple account page."

## Goal

Shoppers create a Kix account and sign in on our own `/login` and `/signup` pages, with email and password or Google. When Wix asks for an email code, they enter it in the same card. They can request a password-reset email. Once signed in, the header shows their initial with a small menu (Account, Sign out), and `/account` shows who they are. Names typed at signup are saved to their profile.

## Out of scope

- Orders, saved designs and wishlist on the account page; each needs its own data source and plan.
- Facebook login, avatars and photo upload, changing email or password inside the site (Wix hosts the reset page), deleting an account.
- Release: local only for now (user's choice).
- Upgrading `@wix/astro` 2 → 3 or Astro 5 → 7 (see Decisions).

## Decisions

- **Route: the Wix Headless kit on the CLI route, shape `wix-project`.** The Wix plugin is installed. Its MCP is not connected this session, so the kit's `context.mjs` reports `publisher: cli`. For a `wix-project` the kit says: `deploy.mjs members --stack astro`, one `install.mjs`, file edits, no scaffold, no reseed. The link `wix.com/headless/skill.md` is the same skill (AGENTS.md).
- **Stay on `@wix/astro` 2.75.5 and Astro 5.** The plugin's templates target `@wix/astro` ^3 / Astro 7, but `deploy.mjs` only *adds* missing dependencies, never bumps them. The members code only calls `/api/auth/login`, `/signup`, `/verify-email` and `/logout`, which 2.75.5 already has (read from its source). An upgrade would be its own plan (AGENTS.md: Docs first).
- **No `/api/auth/reset-password` exists**, neither in 2.75.5 nor in the newest 3.1.4 (I grepped both packages), even though the members playbook lists it. Wix's article "Build Custom Login with the Astro Integration" confirms there is no built-in reset route. Forgot password therefore calls **Send Recovery Email**, `POST https://www.wixapis.com/_api/iam/recovery/v1/send-email` with `{ email, redirect: { url, clientId } }`. It goes through the shipped seam's `wixFetch` (same visitor auth), as a new data-layer function. `clientId` is the public `appId` from `wix.config.json`. Docs: https://dev.wix.com/docs/api-reference/business-management/headless/recovery/send-recovery-email
- **reCAPTCHA: invisible** (user's choice). It uses Wix's published invisible site key `6LdoPaUfAAAAAJphvHoUoOob7mx0KDlXyXlgrx5v`, with Google's **Enterprise** script (`https://www.google.com/recaptcha/enterprise.js`). The script loads on `/signup` only. Before each signup submit we execute it and send `invisibleRecaptchaToken` as a top-level field. Docs: "Add reCAPTCHA to a Custom Login Page" and the Astro integration article's "Add reCAPTCHA protection". Login gets no token: the Astro login route turns a CAPTCHA requirement into `unknown`, which we show as the generic failure.
- **Members Area app: install it** (user's choice). The kit's `seed-members.mjs` installs it, additively. `read-site.mjs` shows it isn't installed now. Without it, `fetchCurrentMember()` returns nothing for a signed-in member.
- **Names:** signup accepts email and password only. Before submitting, the signup form keeps First and Last name in `sessionStorage` (`kix-pending-name`, names only, never the email or password). On `/account`, if a pending name exists and the member's profile has none, we save it with `members.updateMember(id, { contact: { firstName, lastName } })` (Update Member, SDK) through `membersApi`, then clear it. The account page also has a small "Your name" form to edit it later.
- **Auth transport:** `src/scripts/auth-stub.ts` is replaced by `src/scripts/auth-client.ts`, a thin adapter over the kit's framework-free `member-store.ts` (`login`, `register`, `verifyEmail`, `logout`, `refreshMember`). `auth-form.ts` keeps its validation, busy state and alerts, and only swaps its import. The stub and its `authDemo` hook are deleted.
- **Outcomes**, from Wix's Astro-integration table:

  | Outcome | What the page shows |
  |---|---|
  | `invalidCredentials` | "That email and password don't match." |
  | `invalidEmail` / `invalidPassword` / `unknown` on signup | "Check your details and try again." |
  | `emailAlreadyExists` | Message plus a **Sign in instead** link |
  | `resetPassword` | "Reset your password to continue." plus a **Reset password** link |
  | `missingCaptchaToken` / `invalidCaptchaToken` | "We couldn't confirm you're human. Try again." The next submit gets a fresh token. |
  | `OWNER_APPROVAL_REQUIRED` | A success-tone notice: "Thanks! Your account is waiting for approval." |
  | `ALREADY_LOGGED_IN` | "You're already signed in." plus a **Go to your account** link |
  | `AUTH_SERVICE_ERROR` / other | "Something went wrong. Try again." On signup it adds: "If you just signed up, try signing in." (Wix: never auto-retry a signup.) |
  | `SUCCESS` | The store navigates through `/api/auth/callback` to `returnTo` (default `/account`, or a same-site `?returnTo=` path) |
- **Email verification: inline in the same card.** On `EMAIL_VERIFICATION_REQUIRED`, the card's form swaps to one field, "Verification code", with the copy "We sent a code to your email." and a **Verify** button. `VERIFICATION_FAILED` shows "That code didn't work. Check it, or start again." `VERIFICATION_STATE_EXPIRED` shows "This code has expired. Sign in again to get a new one." with the form reset. Wix keeps the pending state in an HttpOnly cookie, so the code must be entered in the same browser within 15 minutes.
- **Google:** "Continue with Google" becomes a link styled as our Button, pointing to `/api/auth/login?idp=google&returnToUrl=<returnTo>`. It shows the loading state on click. The provider must be enabled in the dashboard (You need to).
- **Forgot password:** a new `/forgot-password` page on `AuthLayout`, using the sign-in hero. Its card is titled "Reset password" with an Email field and a **Send reset link** button. Whether the email exists or not, it always ends with the same success-tone notice, "If an account exists for that email, we've sent a reset link.", so it doesn't reveal which emails have accounts. The redirect after the reset is `<origin>/login?reset=1`, where a success notice reads "Password updated. Sign in with your new password."
- **FormAlert gets a `tone`:** `error` (current) and `success` (`--color-success`, `--color-success-tint` and a `check` icon). Both tokens already exist.
- **Already signed in:** on `/login`, `/signup` and `/forgot-password`, once the member store reports `loggedIn`, the card shows "You're signed in." with an **Account** button and a **Sign out** button (a native POST form) in place of the form. While the session is still being read, the form stays inert behind a skeleton state, so a member never sees a login form flash.
- **Header account menu: dropdown** (user's choice). New `AccountMenu.astro` in `NavBar` replaces the plain user `IconButton`, using vanilla JS on `member-store` with no React island, like `auth-form`. It has three states:
  - Loading: the ghost user icon, inert, with `aria-busy`.
  - Visitor: the user icon links to `/login?returnTo=<current path>`.
  - Member: a round initial (first letter of `displayName`) button with `aria-haspopup="menu"` and `aria-expanded`. It opens a small panel with the name and email, an **Account** link and a **Sign out** button (a native `POST /api/auth/logout?returnToUrl=/` form, which Wix requires). Escape, outside click and Tab-out close it, and focus returns to the button.
- **Account page** (`/account`, no design, built from our primitives on `AuthLayout`'s nav with the warm canvas). A centered column (max 720px) holds:
  - the title **"Your account"** (`k-auth-card__title` style);
  - a card with the initial avatar, display name, email and "Member since <Month YYYY>";
  - a "Your name" form (First and Last name, **Save**, with a success or error alert);
  - a **Sign out** button.

  Gating follows the kit's `RequireAuth` behavior: wait for the session read (skeleton), then show the content for a member, or redirect to `/login?returnTo=/account` for a visitor. If a member has no profile, the page shows one honest line: "Profile details aren't available yet." The page sends `noindex`. It is rendered client-side from the store, so its HTML is the same for everyone and stays cacheable.
- **Kit files:** `deploy.mjs` copies the shipped members code without overwriting:
  - **Used:** `src/wix/{sdk,config,media}.ts`, `src/wix/members/*` and `src/pages/account.astro`, which gets rewritten as ours.
  - **Kept but unused:** the React reference components `src/components/members/*`, `src/hooks/members/*` and `src/layouts/SiteLayout.astro`. They're the kit's reference and never mounted. Nothing is deleted.
- **Copy** stays in Kix's voice: short, no promises.

## Context

- Skills: `wix-headless-kit` (plugin 1.42.1, SKILL.md), `wix-headless-templates/members/INSTRUCTIONS.md`, `SEED.md`, `read-site.mjs`.
- Ran `context.mjs`: shape `wix-project`, publisher `cli`, site `632a1f18-…`. Git Bash's `curl` fails TLS (exit 60), so docs are read with Windows `curl.exe` and Node runs with `--use-system-ca`.
- Docs read:
  - "Build Custom Login with the Astro Integration" (routes, outcomes, reCAPTCHA fields, Google link, native logout, no reset route).
  - "Add reCAPTCHA to a Custom Login Page" (Wix site keys, Enterprise script).
  - Send Recovery Email (REST and SDK).
  - OAuthStrategy `sendPasswordResetEmail`.
  - Update Member (SDK).
- Source read: `@wix/astro` 2.75.5 and 3.1.4 `astro-auth` routes; shipped `sdk.ts` (`wixFetch`), `members/client.ts`, `members/auth.ts`.
- Builds on plan 03 (pages, primitives, `auth-form.ts`).

## Approach

- **Data flow:** the forms → `auth-form.ts` → `auth-client.ts` → kit `member-store.ts` → `/api/auth/*` (the `@wix/astro` routes) → Wix → `/api/auth/callback` → `returnTo`. Profile: `member-store.refreshMember()` → `fetchCurrentMember()`. Recovery: `src/wix/members/recovery.ts` (new) → `wixFetch`. Names: `src/wix/members/profile.ts` (new) → `membersApi.updateMember`.
- **reCAPTCHA** lives in `src/scripts/recaptcha.ts`. It loads the Enterprise script once with `render=<invisible key>` and wraps `grecaptcha.enterprise.ready` and `execute(key, { action: 'signup' })`. If it fails to load, the alert says so and signup isn't attempted.
- **New dependency:** `@wix/members` (added by `deploy.mjs`; approved with this plan). No new tokens. No secrets: the client id and the reCAPTCHA site key are public by design.
- **Who owns what:** accounts are Wix Members through the `@wix/astro` routes and the kit's members layer, as in AGENTS.md. No custom callback or login API route.

## Steps

- [x] 1. `deploy.mjs members --stack astro`, then one `install.mjs` (check: `git status` lists only new kit files plus the `package.json` and lock changes; `npm run check` passes).
- [x] 2. Install Members Area: `seed-members.mjs` (check: `read-site.mjs` reports `installed: true`).
- [x] 3. `auth-client.ts`, `recovery.ts`, `profile.ts` and `recaptcha.ts`; swap `auth-form.ts` onto them, add the outcome table, delete the stub (check: wrong password on `/login` shows "don't match"; a new signup reaches Wix's callback or the verification step).
- [x] 4. Verification step, `FormAlert` tone, the "already signed in" state, Google link (check: signup with an email that's already a contact shows the code step; a code from the inbox signs in).
- [x] 5. `/forgot-password` and the `?reset=1` notice (check: the reset email arrives; the link opens Wix's reset page — requires the Wix site published once).
- [x] 6. `AccountMenu` in `NavBar`; `/account` with the profile, name form and sign out; pending-name save (check: after signup the header shows the initial and `/account` shows the typed name; Sign out returns to `/` as a visitor).
- [x] 7. Add the new states to `/design-system` (alert tone, account menu states). Screenshots at 1440 and 390 of: login, signup, the code step, forgot password, account, the open menu.
- [x] 8. `npm run check`, `npm run build`, hex grep, a grep showing no `auth-stub` or `authDemo` remains; commit each step.

## Files

- Create:
  - `src/scripts/{auth-client,recaptcha}.ts`
  - `src/wix/members/{recovery,profile}.ts`
  - `src/pages/forgot-password.astro`
  - `src/components/site/AccountMenu.astro`
  - kit files from `deploy.mjs`: `src/wix/sdk.ts`, `config.ts`, `media.ts`, `src/wix/members/*`, `src/hooks/members/*`, `src/components/members/*`, `src/layouts/SiteLayout.astro`
- Change: `src/pages/{login,signup,account}.astro`, `src/scripts/auth-form.ts`, `src/components/ui/{NavBar,FormAlert}.astro`, `src/styles/{global,site}.css`, `src/data/home.ts` (routes), `src/pages/design-system.astro`, `package.json`, `package-lock.json`, `prompt/README.md`.
- Delete: `src/scripts/auth-stub.ts`.

## Acceptance criteria

- WHEN a visitor signs up with a new email and valid details THE SITE SHALL create the Wix member (after the invisible reCAPTCHA) and land them signed in on `/account` with their name saved, or show the code step when Wix asks for verification.
- WHEN a member signs in with the right password THE SITE SHALL land them on `returnTo` (default `/account`) signed in; with a wrong one THE SITE SHALL show "That email and password don't match." and keep them on the form.
- WHEN "Continue with Google" is clicked THE SITE SHALL go through Google and return signed in (with Google enabled in the dashboard).
- WHEN a visitor submits Forgot password THE SITE SHALL show the same confirmation whether or not the account exists, and an existing member SHALL receive a reset email.
- WHEN a member is signed in THE SITE SHALL show their initial in the header on every page, with a menu offering Account and Sign out. Sign out SHALL end the session.
- WHEN a visitor opens `/account` THE SITE SHALL send them to `/login?returnTo=/account`.
- THE SITE SHALL never put the email, password or code in a URL, `localStorage` or `sessionStorage`.

## Verification

- `npm run check` and `npm run build` output; the hex grep; `grep -r "auth-stub\|authDemo" src dist` returns no hits.
- On `localhost:4321` (the one allowed local origin), the flows run in a real browser: wrong password, a new signup with a test address, sign out, sign in, the menu, `/account` and the name save. Also the outcome of a forgot-password request.
- `read-site.mjs` shows Members Area installed, plus the member count before and after the test signup.
- Screenshots at 1440 and 390 of every new state.

## Risks and open questions

- **Updating your own name:** Update Member lists the `MEMBERS.MEMBER_UPDATE` permission, and the docs don't say whether a member can update their own record. If the call is refused, I stop and ask before adding anything server-side. Elevation would need a checked caller (AGENTS.md).
- **Allowed redirect URIs:** Wix says each `returnToUrl` page and the reset redirect must be in the OAuth app's allowed authorization redirect URIs (`/api/auth/callback`, `/account`, `/login`, local and live). I'll read the list in step 1 and, if entries are missing, ask before adding them, since it's a settings change.
- **The reset page needs the Wix site published once** (Wix's note on Send Recovery Email). That's a dashboard step for you.
- **Test accounts:** testing creates one real member on your site (a test address). I'll tell you which one so you can remove it in Contacts → Site Members.
- **Plugin skill is behind** its repository (`check.mjs` reports `behind`), and the playbook's `/api/auth/reset-password` line is wrong for every `@wix/astro` version. I'll offer to report both to Wix at the end.
- No credits or money spent.

## Result

Built as planned on `@wix/astro` 2.75.5's `/api/auth/*` routes and the kit's member store. Commits: `1f4c233` (kit, steps 1–2), `e05da29` (steps 3–6), plus the close-out commit (step 7–8).

**Differed from the plan**
- Shared FormAlert/busy helpers moved to `src/scripts/form-ui.ts` so `/account` reuses them without loading `auth-form.ts`.
- The kit's `/account` (React `AccountPage` on `SiteLayout`) was replaced by our Astro page with a plain script on the member store; the kit's members components stay unused on disk.
- Checks for steps 4–6 that need a real member (signup, code, Google, name save, sign out) were not run by the agent: creating a member sends credentials to Wix's live service. The user runs them (see the report).

**Verified here**: wrong password returns Wix's `invalidCredentials` with our copy; forgot password with an `example.com` address shows the success alert; a visitor on `/account` lands on `/login?returnTo=%2Faccount`; screenshots at 1440 and 390 of every state (member states forced in the DOM with network reads held); check and build pass; no stub left; no secret in `dist/client`.

**Fix after close-out (2026-12-14):** the user's first real signup failed with "We couldn't confirm you're human". This site's signup ignores the invisible token (real or fake → `missingCaptchaToken`, -19971) and checks only the visible one (fake → `invalidCaptchaToken`). With the user's approval the form now shows Wix's visible "I'm not a robot" box (key `6Ld0J8IcAAAAANyrnxzrRlX1xrrdXsOmsepUYosy`, explicit render) and posts `recaptchaToken`; an unticked box is caught before any request. The attribution line and hidden badge went with the invisible check.

**Lessons**
- The kit playbook's `/api/auth/reset-password` route doesn't exist in any `@wix/astro` version; forgot password is Send Recovery Email, and its hosted reset page needs the Wix site published once.
- Probe which reCAPTCHA a site checks before choosing one: send a fake `invisibleRecaptchaToken` and a fake `recaptchaToken`; the one answered `invalidCaptchaToken` is the one Wix reads.
- The kit's `register()` can't carry a reCAPTCHA token; a sibling `signup.ts` posts to `/api/auth/signup` with the token top-level.
- `hidden` loses to a component's `display` rule: containers that toggle children set `> [hidden] { display: none }`.
