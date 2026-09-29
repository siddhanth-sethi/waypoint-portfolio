# DECISIONS.md

Choices made where `PORTFOLIO_BRIEF.md` was silent, or where reality forced a deviation. Newest at the bottom of each phase. Each entry: **decision** · why · how to reverse.

---

## Phase 0 — setup

### D-001 · Placeholder tokens live in `/content` only and never render

Section 19 answers are not blocking the build (Siddhanth's instruction, 2026-09-28). Missing values are written into `/content` as bracketed tokens (`[LOGSTREAM_REPO]`, `[DARWIX_DATES]`, …) and tracked in `CONTENT_TODO.md`.
To keep Hard Rule 4 ("no placeholders") intact, a shared `isPlaceholder()` helper (Phase 2) treats any string matching `/^\[[A-Z0-9_]+\]$/` as _missing_. The component then hides that field, link or card, and the section-level `enabled` flag goes false when nothing real is left. A Vitest test will fail the build if a placeholder token ever reaches rendered HTML.

### D-002 · Profile links taken from the resume PDF's embedded hyperlinks

The resume's icons link to real profiles, so these Section 19 items were resolved without asking. Siddhanth later confirmed GitHub and LinkedIn:

- GitHub `https://github.com/siddhanth-sethi`
- LinkedIn `https://www.linkedin.com/in/siddhanthsethi1105/`
- LeetCode `https://leetcode.com/u/sid_1105/`

The certificate and Techugo proof links (Google Drive) were matched by their position on the page. They are listed in `CONTENT_TODO.md` for confirmation, not treated as final.

### D-003 · Stack versions (checked on npm 2026-09-28)

Next 16.3.6 (App Router, Turbopack) · React 19.2.8 (as pinned by create-next-app 16.3.6; 19.3.0 exists and is fine to adopt) · Tailwind 4.3 · TypeScript strict · ESLint 9 flat config (as scaffolded; eslint-config-next's peer range allows ESLint 10, so upgrading is optional) · Prettier 3 + tailwind plugin · Vitest 5 · Playwright 1.63 + @axe-core/playwright · zod 4.
Runtime libraries (motion, gsap, lenis, three/R3F/drei/postprocessing, zustand, next-themes, detect-gpu, resend, web-vitals, shiki) are installed in the phase that first uses them, so the lockfile only ever holds code that ships. Latest versions at check time: motion 13.4, gsap 3.15, lenis 1.3, three 0.186, R3F 9.8, drei 10.7, postprocessing 3.1, zustand 5.0, next-themes 0.4, detect-gpu 5.0, resend 6.30, web-vitals 6.2, shiki 4.4.

### D-004 · npm as the package manager

It is the only package manager installed on this machine. Node 20 is pinned via `.nvmrc`; `engines.node >= 20.9` matches Next 16's floor.

### D-005 · `/reference` is git-ignored

It holds third-party site screenshots (not ours to redistribute) and the private resume (it has the phone number, which must not be public, per brief §2). The brief already says it is never deployed; ignoring it also keeps it out of a possibly public repo. The docs that reference it (`PORTFOLIO_BRIEF.md`) stay tracked.

### D-006 · `/public/resume.pdf` is not published yet

The only resume PDF on hand includes the phone number. Serving it would publish the number. `[DOWNLOAD PDF]` ships once a phone-free PDF is supplied (see `CONTENT_TODO.md`). `/resume` (the HTML page) will render from `/content` and never include the phone.

### D-007 · Content model: typed TS + zod now, MDX collection tool chosen in Phase 2

`/content/*.ts` files are validated with zod schemas at build time. The choice between Velite and content-collections is deferred to Phase 2, when the first MDX (case studies) is written. Velite is 0.x, content-collections is 0.15; both are pre-1.0, so the pick depends on Next 16 / Turbopack compatibility at that point.

### D-008 · Fonts for the Phase 0 preview

The scaffold's Geist Sans / Geist Mono (brief-approved options for body and mono) are used as-is. The three display candidates (Unbounded, Syne ExtraBold, Space Grotesk Bold) are set up in Phase 1 for Checkpoint 1.

### D-009 · CI without deploy (updated in Phase 1)

`.github/workflows/ci.yml` runs lint → typecheck → format check → unit tests → Playwright + axe. The Vercel hello-world deploy from Phase 0 is **not done**: the repo has no GitHub remote yet. Siddhanth's Vercel account (domain `siddhanthsethi.com`) is connected to GitHub, so the deploy path is push → import in Vercel, with no CLI needed. Tracked in `CONTENT_TODO.md` under "Accounts & infra". The stats-snapshot cron and Lighthouse CI workflows arrive with the features they gate (Phase 2 / Phase 6).

### D-010 · Typecheck runs `next typegen` first

Next 16 generates global route types (`LayoutProps`, `PageProps`). `npm run typecheck` = `next typegen && tsc --noEmit`, so CI doesn't need a full build to typecheck.

### D-011 · Colour rules are enforced by a test from day one

`lib/color.ts` implements the brief's banned-hue checks (red 340°–20°, saturated orange 20°–45° except pale gold). `lib/color.test.ts` scans `app/globals.css`. Phase 6 extends the same helpers into the screenshot pixel-sampling script from the acceptance checklist.

---

## Phase 1 — design system

### D-012 · Codeforces is removed from the site entirely

Siddhanth's instruction (2026-09-28): Codeforces must not appear anywhere. This overrides the brief in §2 (achievements), §10.04 (Codeforces card), §11 (`/api/stats/codeforces`), §12 (route list) and §10.11 (link row). Ranked shows LeetCode, GitHub and the JEE legacy card only. The "Codeforces rating 1000+" achievement is dropped from every surface, including `/resume` and Recruiter Mode.

### D-013 · Day accents darkened to pass WCAG AA

The brief's Day tokens failed AA on `--bg` (#E8EDF3): accent #0E9E86 2.85:1, accent-3 #2F8FD6 2.96:1, gold #B9A66A 2.04:1. They were darkened within the same hue families: accent **#0A7664** (4.71), accent-3 **#216EA7** (4.63). Gold is graphics-only (sigils, emblems, never text), so it needs 3:1 (WCAG 1.4.11): **#95854B** (3.11). Night passes as specified. `lib/contrast.test.ts` reads the tokens from `globals.css` and fails the build if any pair regresses.

### D-014 · The hero name is fitted to its column, not sized by a fixed scale

The brief's display-xl (72→200px) cannot fit "SIDDHANTH" at 320–768px in a wide grotesk: Unbounded at 72px is ~535px wide. `type-display-xl` now fills its size container exactly (`--xl-fit` = 10000 ÷ the name's width at 100px, measured in Chromium per candidate font) and is capped at 200px. The same ratio drives the lab specimens.
Tracking per candidate: Syne −0.035em and Space Grotesk −0.045em follow the brief's "about −0.04em". Unbounded uses **−0.01em**, because its heavy E has an angled stem that visibly collides with the S in "SETHI" at anything tighter. This is a glyph-design limit (it happens with kerning and contextual alternates off), not a CSS bug.

### D-015 · All three display candidates load until Checkpoint 1; only Unbounded preloads

The brief says to preload the display font only. Until a candidate is picked, Unbounded is preloaded (it is closest to KPR's wide display) and Syne / Space Grotesk load on demand, with `preload: false`. After the pick, the other two and the `[data-display]` switch are deleted. Body and mono are Geist and Geist Mono: one family, so fewer bytes, and both are brief-approved options.

### D-016 · Custom scramble instead of GSAP ScrambleText

The decode effect is a ~40-line pure function (`lib/scramble.ts`, unit-tested) driven by rAF in `useScramble`. That keeps GSAP out of the initial bundle, since every page renders scrambled labels in the frame. GSAP (with ScrollTrigger) is dynamically imported only by scroll-scrubbed components (WordFill now; camera spline and pins in Phase 3). Motion runs through `LazyMotion` + `domAnimation` with `strict`, so only `m.*` components are allowed.

### D-017 · Word-fill a11y: full text for screen readers, audit the settled state

The brief's 18%-ink interim state can't meet contrast by definition. WordFill server-renders at full ink (readable without JS or with reduced motion). Screen readers get the statement once, via an `sr-only` copy; the animated word spans are `aria-hidden`. The e2e axe audit scrolls the page through first, so it checks the settled state. Statements use a new `type-statement` style (Geist 500, large) rather than the display face, so they never compete with headings.

### D-018 · Frame landmarks, bottom HUD and 44px targets

The Frame's content area is `<main id="content">` (with a skip link); the bottom HUD is a `<footer>` glass bar at every width. Originally it was transparent on desktop, but scrolling content collided with the clock. The HUD shows `IST hh:mm · India` (`profile.base`) rather than repeating "IST". Icon buttons and chamfer buttons are ≥44px on touch; the small chamfer button is 36px tall only at `lg` (fine pointer).

### D-019 · Hero stand-in until the world exists

`/lab/hero` uses `StaticVista`: CSS blue-hour gradients, soft cloud bands and an original SVG wireframe bipyramid on a plinth, with the IGLOO-style leader line drawn in the crystal's own coordinate space. It is procedural, original and orange-free. Phase 4 replaces it with the WebGL crystal; the poster fallback keeps this composition. The brief's "distant beam of light" was tried as a CSS line and removed, because it read as a stray rule; it returns as a real volumetric beam in the world.

### D-020 · Hero "Resume" CTA points to the Loadout section

`/resume` does not exist until Phase 2, and a link to it produced a prefetch 404. The hero's `[ RESUME ↓ ]` (down arrow = in-page) now targets `#loadout`, which is where the brief puts the download and "view as page" CTAs anyway.

### D-021 · Checkpoint screenshots live in `/checkpoints` (git-ignored)

Review images are saved per phase (`checkpoints/phase-1/…`) so Siddhanth can open them locally. They are not committed or deployed.

### D-022 · Keep Motion and GSAP out of the initial bundle

Measured on the production build: React DOM + the Next 16 runtime alone are ~166 KB gz, so the 180 KB budget leaves ~14 KB for our own code. The first Phase 1 build shipped 218 KB on `/`, because `LazyMotion` + `domAnimation` + `MotionConfig` were in the root Providers and toasts were eagerly mounted. Now:

- HUD primitives use native `useInViewOnce` / `usePrefersReducedMotion` (`lib/hooks.ts`) instead of Motion's hooks.
- `LazyMotion` wraps only the components that animate with Motion (`MotionScope` in Odometer and Toast), with features loaded asynchronously and `m` imported from `motion/react-m`.
- The toast viewport is dynamically imported the first time a toast is pushed (the live region itself is always present).
- GSAP is only ever dynamically imported.

Result: `/` is 172 KB gz. `tests/e2e/budget.spec.ts` fails CI above 180 KB. `/lab/hero` is 181 KB because the mock is a client component (for the lab-only headline switcher); the production hero in Phase 2 is a server component with client islands (RoleCycler, ChamferButton). **Phase 2 constraint:** every section is a server component by default, and interactive parts are small islands or lazy.

---

## Phase 2 — content and structure

### D-023 · Content is typed TS + zod; MDX tooling is deferred until there is long-form content

Every `/content` module is validated by `lib/content.ts` at import, so invalid content fails the build. The same module strips placeholders (D-001) and derives section `enabled` flags and waypoint indices; hidden sections leave no gaps in `001 / 010`. Case studies are structured fields rather than MDX, because the only real long-form content today is the resume bullets. Velite / content-collections gets picked when Siddhanth writes the first case study or article. Adding it now would ship tooling with nothing to process.

### D-024 · Darwix AI is shown without dates

Reverses the Phase 0 note. The internship is stated as fact in both the brief and `portfolio-vision.md`; only the dates, scope and impact are unconfirmed. Hiding the only PM role would hide the Product Manager claim's main evidence. The Journey node, the Direction attunement and Recruiter Mode show role, org and "Conversational AI for the BFSI sector"; the dates and impact bullets are placeholders.

### D-025 · Live stats: server fetchers, zod, snapshot fallback, no token required

`lib/stats/fetchers.ts` calls LeetCode's public GraphQL and GitHub's REST API plus the public contributions calendar (the same data as the profile page). `GITHUB_TOKEN` is optional, and only raises rate limits. Results are validated with zod; any failure falls back to `content/stats.snapshot.json`, labelled **CACHED**. The snapshot was generated from the live APIs (not written by hand) and is refreshed every 6h by `.github/workflows/stats-snapshot.yml`, which only commits when a stat actually changes. Pages and `/api/stats/*` revalidate hourly (ISR). Zero-valued vanity stats (GitHub stars) are omitted rather than shown as 0; everything else is exactly what the API returns.

### D-026 · Staying inside 180 KB: dependencies removed

Next 16 + React 19 take ~166 KB gz before any app code. To fit Phase 2:

- `next-themes` was replaced by a 1-line pre-paint script (`lib/theme.ts`) plus a `useSyncExternalStore` hook. Same `localStorage("theme")` key, no flash.
- `zustand` was replaced by a ~30-line external store (`lib/store.ts`).
- Client components use inline SVG icons (`components/hud/Icons.tsx`). `lucide-react` remains only in server components, where it ships no JS.
- Toasts and the commission form are split with `React.lazy`, not `next/dynamic`, which saves its loadable runtime. The form is still server-rendered, and posts as a plain `<form>` before hydration.
- The Odometer uses CSS transitions (overshoot curve) instead of Motion springs.

Result: `/` 179.9 KB, `/?mode=recruiter` 176.4 KB. `tests/e2e/budget.spec.ts` measures the scripts the server HTML requests; the earlier version counted chunks loaded later on demand, which is wrong. **Phase 3 constraint:** Lenis, the overlays, the cursor and achievements must load lazily (after idle or on first use), or the budget breaks.

### D-027 · Commission form: server action + Resend REST, honeypot, in-memory limiter

React 19 `useActionState` with a server action; zod validates; a hidden `company` honeypot "succeeds" silently; 3 submissions per IP per 10 minutes. Delivery goes through Resend's REST endpoint with `fetch`, so there's no SDK dependency. Without `RESEND_API_KEY`, the form tells the visitor it isn't connected and gives the email address; it never pretends to send. Known limit: the rate limiter is per server instance, so on Vercel it resets across cold starts and regions. Upgrade to Vercel KV / Upstash in Phase 6 if spam appears.

### D-028 · Recruiter Mode is its own static route behind a proxy rewrite

Reading `searchParams` on `/` would make the home page dynamic. Instead, `proxy.ts` (Next 16's renamed middleware) rewrites `/?mode=recruiter` to `/recruiter`, and both stay static with ISR. The canonical URL for the dossier is `/?mode=recruiter`, the link Siddhanth pastes into applications.

### D-029 · Phase 2 visuals are real, static architecture, not screenshots

Missions show an SVG schematic of LogStream's architecture (from the resume bullets) and GraphSTL's own example graph, with the Dijkstra path lit, beside the matching C++. The path comes from `lib/graph/dijkstra.ts`, which is unit-tested against the claim shown in the code comment ("cost = 8, path = A C D F"). Phase 5 replaces both with the playable simulations. On phones, the LogStream schematic scrolls sideways at a legible size instead of shrinking.

### D-030 · GraphSTL facts come from its repository, not the brief

The repo shows namespace `custom_stl`, `graph<T, Weight = int, bool IsDirected = false>`, 12 algorithms (11 free functions + `cyclePresent()`), 46 tests, g++ CI with `-Wall -Wextra -Wpedantic`, vcpkg, and a Dijkstra benchmark. The site says "46 unit tests" (the resume says "45+"). TypeScript is **not** listed in GraphSTL's stack, because the repo contains none; the resume's claim is queued in CONTENT_TODO.

### D-031 · No placeholder, phone number or Codeforces can reach a page

`tests/e2e/smoke.spec.ts` fetches every route (plus `/rss.xml`) and fails on any `[TOKEN]` in the rendered HTML, any "codeforces", or the phone number. The same suite runs axe on six routes × two themes × two viewports, after scrolling so scrubbed reveals are settled.

### D-032 · Frame changes for real pages

- The Map and Settings icons are removed until Phase 3, rather than shipping dead buttons.
- Night/Day moves into the bottom HUD, since Settings doesn't exist yet.
- The HUD hint is empty unless a real hint exists; the hero keeps its own "Scroll down to explore."
- A scroll-spy (one IntersectionObserver per consumer) drives the active nav item and the `003 / 010` index.
- Sub-pages use `nav={false}`. Recruiter Mode swaps the top-right button to "Explore full experience" and drops the rail and grain.
