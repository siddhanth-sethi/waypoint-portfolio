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

---

## Phase 3 — motion layer

### D-033 · The whole motion layer is one lazy chunk

`ExperienceMount` (tiny, in the initial bundle) loads `components/experience/Experience` on idle (`requestIdleCallback`, 2.5s timeout), immediately during the boot sequence, or the moment a control asks for it. That chunk holds Lenis, GSAP + ScrollTrigger, Motion, the overlays, the cursor and achievements. Choreography is set up from DOM markers that server components render (`data-wordfill`, `data-route`, `data-node`, `data-process-dot`, `data-wipe`, `data-fan`, `data-stagger`, `data-odometer`), so the static page is complete without it. WordFill, Odometer and MissionIndex became server components as a result (MissionIndex is radio inputs + `:has()`, so it selects without JS; the motion layer adds hover-to-select and the title scramble). `lib/bus.ts` keeps a top-bar click, and the very first key press, until the chunk has loaded, so an early "M" or "⌘K" is never lost.
Measured: `/` 179.1 KB gz, `/?mode=recruiter` 177.4 KB. **Headroom is 0.9 KB.** Anything added to the initial bundle in Phase 4+ must be lazy or pay for itself.

### D-034 · One pre-paint script for theme, motion, HUD opacity and the intro

`lib/prepaint.ts` replaces the theme-only script. It applies `theme` (night / day / realtime → IST 06–18 is Day), `waypoint:motion` (→ `html[data-motion]`) and `waypoint:hud` (→ `--hud-alpha`) before first paint. On the home page only, it sets `html[data-intro]`: `play` runs the CSS intro at once (frame strokes in over 600ms, then the hero parts rise with a 70ms stagger); `pending` holds it behind the boot. Without JS nothing is hidden. A 6s failsafe releases both. The Settings "Reduced" choice behaves exactly like the OS preference (CSS and `prefersReducedMotion()`).
Known risk for Phase 6: the hero H1 fades in, which may delay LCP on the full experience by ~0.5s. Recruiter Mode (the Lighthouse ≥95 target) has no intro.

### D-035 · The boot sequence is one inline script, driven by real events

First home visit per session, never in Recruiter Mode or with reduced motion. Each line resolves on a real event: `document.fonts.ready`, window `load`, the Ranked section's actual LIVE / CACHED result (`[data-stats]`), and the motion layer reporting ready. A line that hasn't resolved after 3.5s shows `late` (violet), never a fake `ok`. Any key or click skips. It costs no bundle bytes.

### D-036 · Background wipe is limited to two biome changes

Without the world, the §7.4E wipe is a soft atmosphere layer (`.atmos-night` on Ranked, `.atmos-vista` on Contact) that clips up from the bottom as the section arrives. Only two, to stay calm (Hard Rule 9); Phase 4 ties them to the real biomes. The Commissions process dot animates `x`, not `left` (transforms only, brief §7.3).

### D-037 · Settings ships without Graphics and Sound rows for now

Settings has three chamfered tabs: **Display** (Theme: Night / Day / Real time, HUD opacity 40–100%, Recruiter Mode), **Motion** (Full / Reduced, defaulting to the OS), **Progress** (explored count, achievements, reset with a confirm step in violet). Graphics tiers and Sound would be dead controls until the world (Phase 4) and audio (Phase 5) exist, the same reasoning as D-032, so each row arrives with its feature. HUD opacity dims only the peripheral chrome (rail, bottom HUD), never content. Overlays use near-opaque glass (`.overlay-glass`, 92%): they hold reading content, so the page behind must not compete (brief §5.2).

### D-038 · Boot overlay lives outside React's tree

The first version rendered the boot markup in JSX and let the inline script mutate and remove it. That is a hydration mismatch (React #418), and React's recovery re-renders from `<html>` down, which silently reset `data-theme` to Night for Day visitors. The script now builds the overlay itself and appends it as `<body>`'s last child after `DOMContentLoaded`, where React 19 hydration ignores it. `tests/e2e/experience.spec.ts` fails on any page error during hydration.

### D-039 · Keyboard map, command palette and cursor details

- Keys: `M` map, `⌘K` / `Ctrl K` palette, `Esc` settings or close, `R` jump to Loadout, Konami → _Old School_. Keys are ignored while typing in a field. `F` (Scan) and `P` (Photo) arrive with those features in Phase 5. Every key has a visible button; the palette's search button is desktop-only, since touch devices have no ⌘K.
- The palette reaches every waypoint, mission case study, article (none yet) and action (theme, map, settings, resume page, commission form, copy email, Recruiter Mode). Ranking is `lib/search.ts` (unit-tested).
- On phones the Map is the main navigation, so below 768px it renders as a vertical trail of 56px rows instead of a pannable contour map.
- The cursor (fine pointers, no reduced motion) hides itself over readable text and inputs so the native I-beam handles selection; the ring becomes `[ ]` brackets over anything interactive and leans toward primary buttons within 40px.
- The first-visit controls toast shows once, on fine pointers only.
- Achievements available now: First Steps, Cartographer, Completionist, Old School. The rest stay hidden until their mechanic exists. The Contact credits show `You explored n/N waypoints in mm:ss` once the visitor reaches the end.

---

## Phase 4 — the world

### D-040 · The world is one lazy canvas on the home page, loaded inside the motion chunk

`WorldMount` lives in the Phase 3 motion chunk, so the world adds **0 bytes** to initial JS (`/` stays at 179.1 KB gz). It mounts only on `/`, never in Recruiter Mode or on sub-pages. It then imports `detect-gpu` and the scene (`WorldCanvas`) on demand. Everything it loads lazily totals **378 KB gz** (JS only), against the brief's ≤3 MB on High and ≤1 MB on Low, because the world uses no models, textures or audio. drei is not used: the only piece needed was a performance monitor, and the brief's rule (under 45 fps for 2s → one tier down, never up) is ~40 lines in `lib/world/quality.ts`, unit-tested.

### D-041 · Layers between the world and the text; posters when the world is off

z-order behind content: posters (−3) < WebGL canvas (−2) < scrim/veil (−1). The hero keeps a left scrim behind the text (a solid `--bg` shaped by a mask, so it cross-fades with the theme). Every other section gets a 66% `--bg` veil, so text never depends on the world for contrast (brief §5.2). The CSS `StaticVista` stays as the stand-in while the world loads, and without JS.
The world is **off** with reduced motion, the Off setting, no WebGL2, a lost context, or after the watchdog steps below Low. detect-gpu also rates software renderers (SwiftShader, as in CI) as tier 0 → Off. The pre-paint script sets `data-world="off"` before first paint when it already knows. Off shows an AVIF poster of the current biome (`data-biome`, set by the motion layer's scroll-spy). Only the active biome's image for the current theme is ever downloaded (9–105 KB). The posters are rendered from the real world by `npm run posters` (Ultra, DOM hidden, 1920×1200) and must be regenerated when the world changes.

### D-042 · Framework friction from React Three Fiber, handled narrowly

- R3F adds every three.js element to the global JSX namespace, which collapses the props of polymorphic `as: ElementType` components to `never`. The five HUD components now take an `HtmlTag` and render through `as as "div"` (`lib/tags.ts`).
- The React Compiler's `react-hooks/immutability` rule flags R3F's intended pattern: mutating three.js objects inside `useFrame` so React doesn't re-render at 60 fps. It is switched off for `components/world/**` only.

### D-043 · detect-gpu's benchmark data is self-hosted

By default detect-gpu fetches its data from a third-party CDN at runtime. The files are copied byte-for-byte to `/public/benchmarks` (712 KB on disk; one ~20–150 KB file is fetched per device, from our origin) and excluded from Prettier so they stay identical. Credited in `CREDITS.md`. Re-copy them when upgrading detect-gpu.

### D-044 · Quality tiers as built, and what was measured

| Tier   | DPR  | Grass | Stars | Post                      | Crystal               |
| ------ | ---- | ----- | ----- | ------------------------- | --------------------- |
| Ultra  | 2    | 40k   | 3000  | bloom, god rays, vignette | physical transmission |
| High   | 1.75 | 28k   | 2400  | bloom, god rays, vignette | physical transmission |
| Medium | 1.5  | 12k   | 1500  | bloom, vignette           | fresnel shader        |
| Low    | 1    | 3k    | 800   | none                      | fresnel shader        |

Auto starts from detect-gpu (phones capped at Medium) and never steps up during a session (the cap is kept in `sessionStorage`). A deliberate choice in Settings clears it. Every material is precompiled with `compileAsync` before the world reports ready. Otherwise the first sight of a new material while scrolling caused ~1s stalls that tripped the watchdog on healthy GPUs. Ultra dropped its 4× MSAA: at DPR 2 it added cost and little visible benefit. Measurements are in `checkpoints/phase-4/fps.md` (`npm run fps`). On an M4, Auto chooses High and holds 60 fps. Ultra is a user-selectable ceiling that can dip in the mid-50s there; Auto never picks it.

### D-045 · Composition choices

- One island (radius 36) holds every biome: vista (hero, Character, Loadout, Off-Duty), ruins (Missions), sky (Ranked, Contact), library (Archive, Training), path (Journey, Commissions). Each waypoint's shot has a _night bias_, so Ranked and Contact bring out the stars even by day, passing through lavender blue hour, never orange.
- The Ranked constellation is GraphSTL's own example graph, with Dijkstra's A→C→D→F path lit in mint (computed by `lib/graph/dijkstra.ts`, not drawn by hand).
- Portrait screens blend to their own framing (the hero crystal sits low, under the text), because the same vertical FOV sees far less width.
- The hero's IGLOO leader line is now a DOM label that the crystal positions every frame, so it stays attached to the real 3D object.
- The beacon's sweeping light cone was removed: from the hero camera it read as a pale wedge across the text. The lamp and a small halo remain.
- Clicking the crystal (outside any text or control) shatters and re-forms it and unlocks _Shatterproof_. Hovering a Character card lights its sigil stone.
- The Day/Night DOM cross-fade is now 1.6s, in step with the world (was 0.9s).

---

## Phase 5 — signature features

### D-046 · The LogStream simulation follows LogPort's code, not the brief's wording

Every rule in `lib/sims/logstream.ts` comes from `Projects/LogPort/backend/src`:

- **Rate limiting:** per key and endpoint, a sorted-set sliding window of 20 batch requests per 10s. Rejected requests are recorded too, because the ZADD runs in the same pipeline, so a flooding key stays locked out.
- **Ingest:** LPUSH plus a Pub/Sub publish per request.
- **Worker:** `LMPOP … COUNT 100` every 500ms; flush at 100 or every 2s; on insert failure, back off 500 → 1000 → 2000ms, then send the batch to the DLQ. A graceful stop flushes the buffer first.
- **Dashboard:** the socket reconnects after a fixed 3s, missing what was published meanwhile; pause buffers into a pending count.

Three deviations from the brief:

1. "LPUSH/BRPOP" became **LMPOP**, the call the code actually makes (also corrected on the site; logged in CONTENT_TODO).
2. The brief's single "Kill worker" toggle is split into **Stop worker** (the queue grows) and **ClickHouse down** (retries, then DLQ), because in the real code backoff and the DLQ happen on insert failure, not on worker death.
3. The throughput slider runs **30–300 logs/s**, not 100 → 50k. With LogPort's defaults one worker drains about 200 logs/s, so 50k would imply a capacity the code doesn't have; above 200 the sim shows real backpressure.

A dot is one batch request. Nine unit tests pin each behaviour.

### D-047 · GraphSTL's algorithms run for real, ported line by line

`lib/graph/algorithms.ts` ports all 10 of GraphSTL's algorithms as step generators: BFS, DFS, Dijkstra, A*, Bellman-Ford, Floyd-Warshall, Kruskal, Tarjan, Kosaraju and Kahn. They keep the C++ return shapes and quirks: early exit at the target, Bellman-Ford's early stop and `{min, {}}` negative-cycle sentinel, and Kahn's `{}` on a cycle. Kruskal treats undirected edges once, and **Kahn and Kosaraju refuse undirected graphs, mirroring GraphSTL's `static_assert(IsDirected)`**.

Tests cross-check 200 random graphs: all four shortest-path algorithms agree, Kruskal equals a brute-force Prim, Tarjan equals Kosaraju, and Kahn yields only valid orders. Constellations use weights `ceil(distance / 60)`, which keeps the straight-line A* heuristic admissible (tested). The C++ panel shows GraphSTL's real public call, plus a condensed excerpt of `graph_algorithms.h` whose highlighted line tracks every step. "TS run" is the measured time of the whole algorithm, averaged over 25 runs.

### D-048 · Simulations replace the static diagrams only when near the viewport

Missions and the case-study pages server-render the Phase 2 architecture diagram inside `[data-sim]`. The motion layer portals the simulation in (its chunk loads on demand) and hides the diagram only once the simulation has rendered. Without JS, and in Recruiter Mode, the diagram remains. LogStream draws to Canvas 2D and pauses offscreen and in hidden tabs; GraphSTL is SVG, so every star is a keyboard-operable button. With reduced motion, both start paused. The engine lives outside React's render path: the DOM reads a snapshot published four times a second, as the React Compiler rules require.

Fast travel now pins its destination for 3s after arriving, or until the visitor scrolls, because simulations mounting mid-flight made the page taller and landings short. The anchor offset also became 0: Lenis already honours each section's `scroll-margin-top`, so the old −96 offset was being applied twice.

### D-049 · Scan Mode is an honest self-inspection

- **Registry:** `content/scanRegistry.ts` describes 15 components (name, purpose, stack, data source), checked against the code. Elements opt in with `data-scan`.
- **Live data:** the Ranked cards' annotations read the real LIVE / CACHED result and sync time from the page.
- **Perf HUD:** live FPS, draw calls, triangles, JS heap, LCP / CLS / INP (via `web-vitals`, started on idle) and the active tier. Fields a browser can't measure say "n/a"; nothing is estimated.
- **World:** a depth-Laplacian edge pass draws cyan → violet silhouettes behind a wave from the pointer (tiers with post-processing), and a CSS 30% desaturation (all tiers).
- **Triggers:** hold F (desktop), the HUD button, the mobile FAB, or `/?scan=1` for a sticky scan. The pre-paint script reads and strips `?scan=1` before the App Router initialises; stripping it later raced Next's own URL handling. The "How this site is built" link in the footer and in Recruiter Mode uses `/?scan=1`.
- **Cards:** placed beside their element when there is room, so they never hide what they describe. Cards and the perf panel are opaque, without backdrop blur, and re-render only when the layout changes.

### D-050 · Photo Mode details

Desktop only (fine pointer), and only while the world is live. **P**, the HUD button, ⌘K or the Konami code (which also unlocks _Old School_) enter it; Esc, P or Exit leave it.

- **Camera:** orbits the current waypoint. Drag rotates, the wheel zooms within 0.45–1.8× of the starting distance, and it drifts slowly when idle.
- **Controls:** time-of-day slider (overrides theme and night bias) and depth-of-field focus on the orbit target (tiers with post-processing).
- **Capture:** grabs the next composed frame, adds a small `WAYPOINT · SIDDHANTH` watermark and downloads a PNG. The grab is mounted for that single frame only, because a positive-priority `useFrame` takes over rendering; on Low (no composer) it renders the frame itself.
- **Esc** is consumed by Photo / Scan in the capture phase, so it never also opens Settings.

### D-051 · Sound is not built yet

The brief lists sound in Phase 5, but the Phase 5 request named only the simulations, Scan Mode and Photo Mode, and the audio-source question (§19 Q12) is still open. No sound control appears until audio exists (D-037).

### D-052 · E2E timing in software rendering

CI's headless Chromium renders WebGL and backdrop blur on the CPU (SwiftShader) across parallel workers. Global `expect` timeout is 10s. The two tests that run the world in software use small viewports so they don't starve other workers. The suite passed 414/414 across three runs at 2× repetition.

---

## Phase 6 — hardening

### D-053 · Fonts: only the display face preloads; body and mono use `display: optional`

The baseline Recruiter mobile score was 92, with LCP 3.25s. The LCP element is body text that actually paints at first paint (~50ms observed). But when Geist arrived it re-rendered the text slightly larger, and Chrome recorded that redraw as a new, later LCP. Changes:

- **Geist and Geist Mono:** `display: optional`, no preload (the brief already says to preload the display font only).
- **Mono fallback:** the system monospace (`ui-monospace`, Menlo, Consolas, Roboto Mono), not Next's Arial-based metric match, so a first paint before Geist Mono arrives still reads as the mono HUD.
- **Unbounded:** preloaded, one weight (800, the only weight used), `swap`.

**Tested and rejected:** Next's experimental `inlineCss`. It duplicated the styles into the RSC payload (HTML grew from 9 KB to 52 KB gz), made LCP worse (2.77s) and introduced layout shift.

### D-054 · A simulation already on screen waits for a click

On the case studies the diagram is visible at load, and swapping in the taller simulation caused CLS 0.10–0.11. Diagrams that are offscreen when the motion layer reaches them still swap automatically. Diagrams already on screen get an overlaid **▶ Run simulation** button: no layout change, the chunk prefetches, and the swap follows user input (which CLS excludes). Case-study CLS is now 0.

### D-055 · Self-hosted, tightly subset fonts

`scripts/subset-fonts.py` (fontTools) builds `app/fonts/*.woff2` from Google's latin subsets (`assets/fonts/`, OFL). It keeps Basic Latin plus the 38 non-ASCII characters the site renders, and trims the variable weight axis to the 400–600 range in use. Total: **33 KB, against 72 KB.** It also emits static TTFs to `assets/og/` for `next/og`, which reads neither WOFF2 nor variable fonts. The 26 KB scaffold `favicon.ico` (High priority on the critical path) is replaced by an original 0.3 KB SVG emblem (`app/icon.svg`). Re-run the script when copy gains new characters.

### D-056 · Analytics without bundle cost

Vercel Web Analytics and Speed Insights load through their plain-script integration, injected after `load`, and render only for builds on Vercel (`VERCEL=1`). Both are cookieless; Speed Insights reads the buffered vitals. They add nothing to initial JS. They still need enabling in the Vercel dashboard (CONTENT_TODO §11).

### D-057 · Lighthouse is measured over HTTP/2, as deployed

`next start` speaks HTTP/1.1. Lighthouse's simulation then queues the page's 13 early requests over 6 connections, which made Recruiter LCP **bimodal: 1.81s or 2.31s with identical requests**. Its 5-run median failed the 2.0s budget. Production (Vercel) serves HTTP/2, so `scripts/h2-proxy.mjs` / `serve-h2.mjs` put the local production build behind an HTTP/2 + TLS proxy, and both Lighthouse CI gates measure that. Over HTTP/2 the result is stable: Recruiter LCP 1.86s in every run. Both protocols' numbers are recorded in `checkpoints/phase-6/report.md`; the budget itself is unchanged.

The CI gate (`.github/workflows/ci.yml`, `lighthouserc.*.json`) takes the median of 5 runs and asserts:

- **Mobile:** Recruiter perf ≥ 95, LCP ≤ 2.0s, TBT ≤ 200ms, CLS ≤ 0.05, and a11y / best practices / SEO at 100. Resume and case study: perf ≥ 90, CLS ≤ 0.05, a11y and SEO 100.
- **Desktop:** full experience perf ≥ 85, Recruiter perf ≥ 95.

CI runners have no GPU, so there the world is Off. Own runs with the M4 GPU are in the report.

### D-058 · SEO surfaces

- `app/sitemap.ts`: every public page; `/lab` unlisted.
- `app/robots.ts`: disallows `/lab` and `/api/`.
- Canonical URLs on every page.
- Open Graph and Twitter defaults.
- Dynamic Open Graph cards (`next/og`, prerendered) for home and each mission, in the site's frame / mono / Unbounded / aurora language.
- JSON-LD: `Person` and `WebSite` (home), `Person` (Recruiter), `SoftwareSourceCode` (missions), `Article` (local posts). Serialised with `<` escaped, built only from confirmed content. Personal-profile placeholders such as X are already stripped.

A smoke test checks all of it.

### D-059 · Cross-browser and low-end

- **Engines:** Playwright now runs the e2e suite on Chromium (desktop, plus Pixel for Android Chrome), Firefox, WebKit (desktop Safari) and WebKit iPhone. 179 tests pass; 15 are skipped by design (keyboard-only tests on touch projects, and Chromium-only SwiftShader checks).
- **Interaction latency:** at 6× CPU throttling (Event Timing API, the data behind INP), every interaction stays ≤ 112ms on desktop and ≤ 160ms on a phone viewport (budget 200ms). Under that load, Auto stepped the world down to Medium.
- **Pixel audit:** `npm run colors` checks 32 frames (every section × both themes, Scan Mode, Recruiter Mode, sub-pages, 404, with the live world) and finds 0 red pixels and 0 orange areas. A built-in self-test proves the detector catches planted red and orange first. The first version silently passed everything, because it fed 0–255 values to a 0–1 colour function.

### D-060 · Budget headroom is now 0.2 KB

`/` ships 179.8 KB gz of initial JS (Recruiter 178.1 KB): React + Next take ~166 KB before any app code. Phase 7 polish must not add client JS to the initial bundle; anything new goes into a lazy chunk.

---

## R1 — cleanup pass (before Phase 7)

Siddhanth's R1 instruction (2026-11-02) overrides `PORTFOLIO_BRIEF.md` wherever they conflict. It supersedes, in whole or in part: D-020 (Resume CTA target), D-025 (GitHub stats), D-027 (commission form), D-035 (boot steps), D-036 (Ranked atmosphere), D-039 (Konami, achievements, controls toast), D-045 (beacon, path, constellation, six stones), D-049 (scan HUD button, "How this site is built" link) and D-050 (Photo Mode).

### D-061 · Five sections, no gaming language, no availability

- **Sections:** Hero, About, Work, Skills, Contact (`content/sections.ts`). Deleted with everything tied to them: Ranked (live-stats section, `/api/stats/*`, GitHub fetcher, Charts, SyncAge), Training Grounds, Journey Log, Commissions (form, server action, `lib/commission`, Resend wiring and env vars) and Off-Duty (game covers, `content/games.ts`). The rail, indices, map, nav, palette and camera path all derive from the enabled list, so they renumber themselves (`001 / 005`).
- **Writing stays, hidden:** the Writing section (was "Archive"), `/writing/[slug]` and RSS are kept but render only once an article exists, as before. It would become a sixth section then. Reverse by deleting `components/sections/Writing.tsx` and the `writing` entry in `content/sections.ts`.
- **Facts that had a home in deleted sections:** roles and education now live in the About facts table, Recruiter Mode and `/resume` only (`content/experience.ts`). LeetCode and JEE remain in About and Skills. The stats snapshot cron stays, LeetCode only.
- **Renames:** Character Sheet → About, Missions → Work, Loadout → Skills (ids `#about`, `#work`, `#skills`; the hero is `#hero`). Inside Skills, Equipped/Inventory/Badges/Stats → Core/All skills/Certifications/Numbers; on project cards, Objective/Loadout/Objectives completed → Problem/Stack/Highlights; the Map is "Site map" with no explored count or visited markers; Settings has no Progress tab; 404 says "Back to home".
- **Removed:** the availability chip, the "Player" role, the commissions link, the closing marquee, the credits/session/build footer, achievements and their toasts, the toast system itself (copy confirms in its own button), the Konami code, Photo Mode, section coordinates, the `WAYPOINT_01 · ORIGIN` leader label, the play sigil, and the `[HOLD F · SCAN] [P · PHOTO]` footer buttons. The footer is one line: `© 2026 Siddhanth Sethi` with Email, LinkedIn, GitHub and LeetCode.
- **Scan Mode stays:** hold F, ⌘K → "Toggle scan mode", the touch-screen button and `?scan=1`. Desktop no longer has a visible Scan button, an accepted exception to "every key has a visible button" until Scan Mode's future is decided.
- **Internal names are unchanged:** `waypoint:*` localStorage keys and window events, the `components/hud/` folder, the `hud-*` CSS classes and the package name. Renaming storage keys would reset visitors' saved preferences. A Playwright test (`smoke.spec.ts`) fails if any banned word reaches a page's user-facing HTML.

### D-062 · LogStream is LogPort

Both of the project's `package.json` files (`logport-backend`, `logport-frontend`) and its code (`logport:queue`, `issuer: 'logport'`) use LogPort; the project has no README. The site, slug (`/work/logport`), simulation and diagrams now use it. The site has never been deployed, so `/work/logstream` simply 404s with no redirect. The resume PDF still says LogStream (CONTENT_TODO §2). Reverse by renaming `name` and `slug` in `content/projects.ts`.

### D-063 · Case studies are written from the code

`/work/[slug]` now shows: simulation, Problem, Constraints, Architecture (diagram + components), Key decisions & trade-offs, Failure modes handled, What I'd do differently, Results, Stack and Links. Every statement was checked against the source. LogPort: `backend/src`, `frontend/src`, `docker-compose.yml`, `clickhouse-config/init.sql` and CI. GraphSTL: the public repo, cloned fresh. Where a claim is about reasoning, it comes from the code's own comments. "What I'd do differently" is a code review written in Siddhanth's voice and is flagged as a draft (CONTENT_TODO §0).

Numbers: LogPort's test counts were counted, not run (the suites need Redis and ClickHouse). GraphSTL's 46 tests were compiled and run locally, and all pass. Its benchmark was run three times on an Apple M4 at -O2 and is shown as a range with that context; that is a measurement, not an estimate, but it is flagged for Siddhanth to keep or replace. Throughput and latency remain placeholders and stay hidden. Content shape: `content/schema.ts → project`.

### D-064 · LogPort's diagram: the API publishes

`enqueueLog()` does LPUSH and then PUBLISH for every log, on the API's request path; the worker never publishes. The old schematic and the simulation placed Redis Pub/Sub directly above the Redis list, so the branch read as the list or worker publishing. Pub/Sub now sits above the API, with a labelled `PUBLISH` wire, and the diagram description says so. The dashboard's label was also wrong: its throughput comes from polling `GET /api/v1/metrics`, not from the WebSocket. Both case studies render one `ArchDiagram` from data in `content/projects.ts`.

### D-065 · World props tied to deleted sections are gone

Removed: the harbour beacon and stepping-stone path (Journey/Commissions), the GraphSTL constellation lines and node stars (Ranked), the sixth sigil stone (Play), Photo Mode's orbit camera, depth of field and capture. Biomes are now vista, ruins, sky (Contact) and library (Writing). The camera path runs hero → about → work → skills → contact. The vista, ruins and sky posters were re-rendered from the current world (`npm run posters`). The library poster is kept until Writing is visible: the script now skips biomes whose section isn't on the page.

### D-066 · Housekeeping

- `playwright.config.ts` reads `E2E_PORT` (default 3100), because another project's server was holding 3100 during R1.
- A running `next dev` from before R1 keeps regenerating `.next/dev/types/validator.ts` with the deleted `/api/stats/*` routes, which breaks `tsc` and `next build`. Restart the dev server once after pulling R1.
- The "1 Issue" dev-overlay badge could not be reproduced. On this repo's dev server, across Chromium, Firefox and WebKit, at 1440 and 375, with full motion and reduced motion, every overlay, Scan, Photo, every graphics tier and both themes, Next's MCP `get_errors` and `get_compilation_issues` were empty. The only console output is two warnings: R3F's `THREE.Clock` deprecation, and postprocessing's GodRays asking for `<EffectComposer autoClear={false}>`. Neither is counted as an issue. The badge may have come from code R1 deleted, or from a browser extension (a hydration mismatch on `<body>`).
- Initial JS after R1: `/` 178.7 KB gz (was 179.8), Recruiter 177.5 KB (was 178.1).
