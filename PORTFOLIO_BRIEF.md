# WAYPOINT — Master Build Prompt
### Siddhanth Sethi's open-world portfolio · for Claude Code

> **To Claude Code:** This document is your complete brief. Read all of it before you write any code. It is the single source of truth for concept, design, motion, content, architecture and quality bars. When this brief and your instincts disagree, follow the brief. When the brief is silent, choose the option that is more restrained, faster and more accessible, then note the decision in `DECISIONS.md`.

---

## 0. How to work on this project

1. **Read the reference material first.** Look in `/reference`: the screenshots, the design-intelligence report, `portfolio-vision.md` and `resume.pdf`. View every screenshot. Section 3 explains what to take from each one.
2. **Persist this brief.** Save this file as `/PORTFOLIO_BRIEF.md` at the repo root. Create a `CLAUDE.md` that tells future sessions to read `PORTFOLIO_BRIEF.md` and `DECISIONS.md` before doing any work, and copy the **Hard Rules** (section 16) into `CLAUDE.md` word for word.
3. **Ask before you build.** Section 19 lists the open questions. Ask them in one batch at the start. Only the items marked **[BLOCKING]** should stop you. Build everything else with the known content and track the gaps in `CONTENT_TODO.md`.
4. **Work in phases.** Section 17 lists them. Stop at each checkpoint marked 🛑, show Siddhanth what you built (screenshots at 375 / 768 / 1440 px, in Day and Night), and wait for his approval before moving on.
5. **Never ship placeholder UI.** No lorem ipsum, no "Your project here" and no invented testimonials, numbers or articles. If a section has no real content yet, hide it behind a content flag and keep building.
6. **Verify visually.** After every meaningful UI change, open the page in a browser (Playwright or the browser tool), take screenshots and look at them. Judge them against this brief. Seeing the page is part of the work.

---

## 1. Mission and success criteria

**Mission:** build the portfolio that makes a senior engineer, hiring manager or founder stop and say "how did he build this?". Within ten seconds they should also understand that Siddhanth is a **Product Manager, Full-Stack Engineer, UI/UX Designer, Writer, Educator and Gamer**, and that they can **hire him** (full-time roles first, freelance second).

**What success looks like:**
- **Recruiters** can get the key facts in 30 seconds (role, top projects, stats, resume, contact) without watching a single animation. That is what Recruiter Mode is for.
- **Senior engineers** find real engineering depth: playable system simulations, a page that inspects itself in Scan Mode, visible performance metrics and clean architecture.
- **Freelance clients** see what he offers, how he works and one clear "Start a commission" path.
- **Everyone** remembers it. It should feel like the start screen of a AAA game, designed by Apple.

**Emotional target:** *calm awe*. Think of the first time you walk onto a cliff in a beautiful open-world game and the world opens up in front of you. Heavy in craft and light in noise. Every animation earns its place. It should never feel busy.

---

## 2. Who Siddhanth is (source-of-truth facts)

Use these facts exactly. Do not embellish them. Anything marked ⚠️ must be confirmed with Siddhanth.

**Identity**
- Name: **Siddhanth Sethi**
- Email: `siddhanth1105@gmail.com` · Phone: +91-8005514308 (do **not** show the phone number publicly unless he says so)
- LinkedIn / GitHub / LeetCode / Codeforces URLs: ⚠️ ask
- Education: **B.Tech, Computer Science and Engineering, Indian Institute of Information Technology (IIIT) Agartala, 2022–2026**

**Roles to communicate:** Product Manager · Full-Stack Developer · UI/UX Designer · Writer (technical blogs + research papers) · Educator · Gamer. He is available for full-time developer and PM roles and takes freelance work (websites, UI/UX, automation).

**Experience**
- **Darwix AI — Product Management Intern.** Conversational AI for the BFSI sector. ⚠️ Confirm dates, scope and impact metrics. This role is in his notes but not on his resume.
- **Techugo — UI/UX Trainee (Internship).** Worked with senior designers on wireframes and interactive Figma prototypes, kept designs consistent, and helped improve UI layouts and overall UX. ⚠️ Confirm dates.

**Flagship projects**

1. **LogStream: real-time log ingestion pipeline.** Stack: React.js, Node.js (Fastify), Redis, ClickHouse, WebSocket, Docker.
   - High-throughput ingestion through a Fastify REST API that accepts batched writes. Logs are queued in Redis with `LPUSH`/`BRPOP` and written to ClickHouse by a separate background worker that does batched inserts, exponential backoff and dead-letter-queue handling for fault tolerance.
   - Real-time streaming to a React dashboard over Redis Pub/Sub and WebSocket. The dashboard has live connection status, auto-reconnect, pause/resume and a throughput metric charted with Recharts.
   - Dual authentication (JWT bearer tokens and API keys) plus a Redis sorted-set rate limiter that enforces per-key, per-endpoint limits across distributed server instances.

2. **GraphSTL: header-only C++17 graph library.** Stack: C++17, CMake, TypeScript.
   - Zero dependencies and header-only. Templated on node type, weight type and directionality. Supports directed and undirected weighted graphs with O(1) average-case lookup.
   - 12 algorithms written as STL-style free functions, including Dijkstra, Bellman-Ford, Floyd-Warshall, A*, Kruskal's MST, Tarjan's SCC and Kahn's topological sort.
   - 45+ unit tests, with CI on GitHub Actions.
   - ⚠️ Ask what the TypeScript part is (a visualizer? bindings?) and ask for the repo URL.

**Competitive programming and achievements**
- **LeetCode Knight**, contest rating **1950+** (global top ~3%)
- **200+** algorithmic problems solved (⚠️ the resume doesn't say on which platform; ask)
- **Codeforces** rating **1000+**
- **JEE Main 2022:** AIR **39,725** of ~900,000 candidates (top 4.4 percentile)

**Certifications:** Data Analytics Essentials (Cisco) · Software Engineering Virtual Experience (JPMorgan Chase & Co.) · Microsoft Azure Cloud Career Boost Challenge

**Leadership (feeds the Educator story)**
- Vice-President, **CODE**, IIIT Agartala
- Design Team Lead, **Developers & Coders Club (DCC)**, NIT Agartala
- Core Team Member, **Entrepreneurship Cell (E-Cell)**, NIT Agartala

**Skills**
- Languages: C, C++, JavaScript (plus TypeScript, per GraphSTL)
- Technologies: HTML5, CSS3, Tailwind CSS, React.js, Node.js
- Databases: MongoDB, SQL, Redis, ClickHouse
- Fundamentals: DSA, OOP, Operating Systems, DBMS, distributed systems
- Tools: Git, GitHub, VS Code, Docker, Figma, Canva, Filmora, Adobe Acrobat

**Games he loves:** Apex Legends, Fortnite, The Last of Us, Horizon Zero Dawn and Horizon Forbidden West, and Genshin Impact (above all, the beauty of its world).

---

## 3. Reference material: what to take, what to leave

The reference folder has three sites (screenshots plus a written analysis). **Do not clone any of them.** Take the underlying principles and build something none of them are.

| Reference | Take | Leave |
|---|---|---|
| **IGLOO** (icy 3D world, HUD corners) | The HUD pushed to the corners; monospace metadata (`// Copyright`, coordinates, `TEMP 23.92`); an object assembling from fragments; a scroll-scrubbed camera travelling through one continuous world; thin leader lines from HUD labels to 3D objects; the bracketed selector (`[ X / Twitter ]`); "Sound: Off" in the bottom-left; the scroll prompt | Its grey monochrome palette, and the fact that it has almost no real content |
| **KPR** (framed game-lore site) | The inset **1px frame** around the whole viewport, with a left rail holding an emblem and progress ticks; mono nav with a small ■ marking the active item; section indices (`■ 001`, `■ 002`); huge wide display type set tight; **chamfered / cut-corner** cards and buttons (the SIGN IN button, the folder-shaped image cards); the card fan-out; `//INITIALIZING… LOADING [47%]` data readouts; the section background wipe | Its illustrated characters, its saturated pink/orange sunset palette and its NFT tone |
| **ERIC COLE** (retro-tech dev portfolio) | The **split-screen project index** (numbered list on the left, sticky media on the right); 1px-bordered structural tables; numbered "approach" cards; the **word-by-word scroll reveal** of large statements (grey text filling in to full ink); the credits-style scrolling testimonials; the plus-prefixed footer links (`+ GITHUB`); the live local clock | The CRT television, the script-letter swap in headings (that is his signature, not ours) and the off-white paper background as the default look |

The report's closing recommendation was a dark, grid-based terminal look with cinematic depth. **We go further.** WAYPOINT keeps that structured DOM grid as the readable layer and puts a living, stylized WebGL world behind it.

---

## 4. The concept: WAYPOINT

> **"An open world you explore to discover a person."**

The site is a single continuous **stylized world**, painterly and anime-inspired with soft light, in the spirit of the vistas in Genshin Impact and Horizon. It is entirely original and procedural. The visitor travels through it as they scroll. Every section is a **waypoint**: a place in the world with its own light, weather and camera angle. On top of the world sits a precise, Apple-restrained **HUD layer** (1px frame, mono metadata, huge wide type) that holds all the real content. The HUD is always readable and never fights the world.

It is a portfolio built like a game, with the game features that genuinely help a visitor:

1. **The World.** One WebGL scene, flown through on a scroll-scrubbed camera spline. The Day/Night theme is literally the time of day.
2. **Scan Mode** (hold `F`, or tap the scan button on mobile). Inspired by the idea of an augmented-reality scanner in games, but visually original. When active, **the site inspects itself**: holographic brackets annotate components with their name, stack, data source and live performance numbers, and project scenes reveal their architecture. *This is the feature no portfolio has.*
3. **Playable projects.** LogStream and GraphSTL aren't screenshots. They are **interactive simulations** the visitor can operate.
4. **Recruiter Mode** ("Skip Cutscenes"). A one-click, shareable (`?mode=recruiter`), minimal-motion dossier. The heavy experience never stands between a recruiter and the facts.
5. **Waypoint Map and Fast Travel** (`M`). A stylized map is the site navigation. Visited waypoints light up.
6. **Photo Mode** (`P`, also the reward for the Konami code). Hides the HUD, adds a gentle orbit camera and exports a PNG. Pure delight, and cheap to build once the world exists.
7. **Quiet achievements.** A few tasteful toasts for exploring (for example "Curious Mind: used Scan Mode").

**Nothing here should feel like a gimmick.** Each game mechanic maps to a real UX job: navigation, skimming, proof of depth, delight. If a mechanic doesn't serve one of those, cut it.

---

## 5. Design principles (the Apple rules)

1. **One hero moment per viewport.** Each screen gets one signature motion. Everything else supports it quietly.
2. **Content is the interface.** The world is atmosphere; the HUD is information. Text must never depend on the world for contrast. Put a scrim, blur or panel behind text wherever it's needed.
3. **Precision over decoration.** 1px lines, exact alignment, consistent spacing. Luxury comes from restraint.
4. **Motion has physics.** Everything decelerates. Nothing moves linearly except scroll-scrubbed motion and continuous loops.
5. **Prove, don't claim.** Every claim about a skill links to evidence (a project, an article, a stat). No self-rated percentages anywhere.
6. **Numbers over adjectives.** "1950+ rating, top 3%" beats "strong problem solver".
7. **Fast is a feature.** Heavy visuals load after the page is usable. The page works fully with no WebGL at all.
8. **Respect the player.** Honour reduced motion, never autoplay sound, never trap scroll, always offer a skip.

---

## 6. Visual system

### 6.1 Colour: hard constraints first
- 🚫 **RED IS BANNED.** No hue between **340° and 20°** anywhere in the UI, the WebGL world, gradients, error states, charts, focus rings or skies. This includes pink-reds and crimson.
- 🚫 **ORANGE MUST NEVER DOMINATE.** Keep saturated hues from **20° to 45°** out of the UI completely. The only warm tone allowed is a **pale, desaturated gold** (saturation ≤ 35%, lightness ≥ 75%), and only for achievement toasts and the rank-tier emblem. Keep it under about 3% of any screen.
- **Sunsets and dusk must not be orange.** Day↔Night transitions pass through **blue hour**: lavender, violet, teal and deep indigo. The sky shader clamps its hue so it can never produce red or orange.
- **Error and destructive states** use **violet plus an icon plus text**, never red. Rejected packets in the simulation are violet as well.

### 6.2 Palette tokens (starting point; tune by eye, stay in these families)

**Night (default)**
```css
--bg:            #070A12;  /* deep blue-black void */
--bg-elev:       #0D1220;  /* panels */
--surface-glass: rgba(13,18,32,0.55); /* blurred HUD panels */
--line:          rgba(226,236,255,0.10); /* 1px structural grid */
--line-strong:   rgba(226,236,255,0.22);
--text:          #EEF2FA;
--text-muted:    #8A93A8;  /* mono metadata */
--accent:        #6EE7C8;  /* "aurora" mint-teal: primary accent, CTAs, live dots */
--accent-2:      #A78BFA;  /* "electro" violet: secondary, scan holograms, errors */
--accent-3:      #9AD7FF;  /* "cryo" ice blue: highlights, rim light */
--gold-pale:     #EADFB4;  /* achievements/rank only, sparingly */
--aurora: linear-gradient(120deg,#6EE7C8 0%,#9AD7FF 45%,#A78BFA 100%);
```

**Day (light mode, "icy morning", a nod to IGLOO's fog)**
```css
--bg:#E8EDF3; --bg-elev:#F4F7FA; --surface-glass:rgba(244,247,250,0.6);
--line:rgba(11,16,32,0.10); --line-strong:rgba(11,16,32,0.22);
--text:#0B1020; --text-muted:#5A6378;
--accent:#0E9E86; --accent-2:#6D4AE0; --accent-3:#2F8FD6; --gold-pale:#B9A66A;
```
All text/background pairs must meet WCAG AA (4.5:1 for body, 3:1 for large text) in both themes. Check this programmatically.

### 6.3 Typography
- **Display:** a **wide, heavy grotesk** for huge headings, set very tight (letter-spacing about −0.04em, leading about 0.9), in the spirit of KPR. Candidates, all free: **Unbounded**, **Syne ExtraBold** or **Space Grotesk Bold**. Show Siddhanth three options at the design checkpoint.
- **Body:** **Inter** or **Geist**. Plain and Apple-like.
- **Mono:** **JetBrains Mono** or **Geist Mono**. Use it for HUD labels, metadata, indices, stats, code and scramble effects. Labels are uppercase with +0.08em tracking.
- **Scale (fluid, `clamp()`):** display-xl 72→200px · display-l 48→120px · h2 32→56px · h3 22→28px · body 16→18px · mono-label 11→12px.
- **Signature type move (our own):** in each section heading, **one glyph renders as a hollow 1px outline** ("unscanned"). It fills solid once the section has been read or scanned. This is our answer to Eric Cole's script swap, and it ties into Scan Mode.
- Load fonts with `next/font`: subset, `display: swap`, preload the display font only.

### 6.4 Layout, frame and grid
- **The Frame (from KPR):** a fixed 1px border inset 16px (mobile) / 24px (desktop) from the viewport, radius 14px, colour `--line-strong`. Inside it:
  - **Left rail** (72px, desktop only): the WAYPOINT emblem, an original crosshair/sigil at the vertical centre that rotates slightly with scroll velocity; the section index (`003 / 011`); a vertical tick-mark scroll progress bar.
  - **Top bar:** the "SS" monogram on the left; mono nav in the centre with a ■ on the active item; a chamfered **Recruiter Mode** button on the right, and next to it the Map (`M`) and Settings (`Esc`) icons.
  - **Bottom-left:** `Sound: Off` toggle · live **IST clock** (`IST 01:32`) · location (⚠️ ask for city).
  - **Bottom-right:** a context hint (`HOLD F TO SCAN`, `SCROLL TO EXPLORE ↓`).
  - On **mobile** the rail becomes a slim bottom HUD bar, and the nav moves into the Map overlay.
- **Content grid:** 12 columns, max content width 1440px, 24px gutters. Structural 1px lines (Eric Cole) are **visible** inside sections: tables, dividers, column rules.
- **Section anatomy:** a mono index label (`■ 004 · RANKED`), coordinates (`N 23°50′ E 91°16′`, fictional world coordinates), a display heading, then content. Generous vertical rhythm: 120–160px between major blocks on desktop.

### 6.5 Motifs and components
- **Chamfer:** a 45° corner cut (10–14px) on the top-left and bottom-right of cards, buttons and panels, done with `clip-path`. Use it on everything interactive. It is the site's visual signature (echoing both KPR and game UI). Draw the 1px border with an SVG outline or pseudo-element so the cut corner is outlined too.
- **Brackets:** `[ LABEL ]` corner brackets for selected or focused states (IGLOO's selector) and for Scan Mode annotations.
- **Leader lines:** thin 1px lines with small `+` terminals connecting HUD labels to objects in the world (IGLOO).
- **Glass panels:** `backdrop-filter: blur(18px) saturate(1.2)` on `--surface-glass`, with a 1px line border. Keep them to about three per screen; they are expensive.
- **Grain:** a very subtle animated film-grain overlay (2–3% opacity, CSS or tiny shader) to unify WebGL and DOM.
- **Icons:** one line-icon set (Lucide or Phosphor) at a 1.5px stroke, plus custom sigils for the six disciplines.
- **Buttons:** chamfered. Primary is `--text` fill with `--bg` text. Secondary is a 1px outline. On hover, a fill sweeps across left to right in 300ms, the label re-runs the scramble, and the arrow `↗` moves diagonally 3px.

### 6.6 Imagery rules
No stock photos, no corny illustrations, no game art, no screenshots from games. Project visuals are real screenshots or recordings of Siddhanth's work, or live simulations. Anything decorative is procedural (shaders, SVG, generative).

---

## 7. Motion system

### 7.1 Library roles (don't overlap them)
- **Lenis:** smooth scroll. Drive it from GSAP's ticker so there is one RAF loop.
- **GSAP + ScrollTrigger:** everything tied to scroll (camera spline, pinned sections, word reveals, background wipes, path drawing). **SplitText** and **ScrambleText** handle text effects. GSAP and all its plugins are now free, so use them.
- **Motion (`motion/react`, formerly Framer Motion):** React state-driven UI such as hover states, the split-screen media swap, overlays, toasts, layout/FLIP transitions and the settings menu.
- **React Three Fiber + drei + postprocessing:** the world. Custom GLSL for the sky, clouds, grass, crystal and scan effect.

### 7.2 Tokens
```ts
export const dur = { micro: 0.15, ui: 0.3, reveal: 0.7, section: 0.9, cinematic: 1.4 };
export const ease = {
  out:   "cubic-bezier(0.16, 1, 0.3, 1)",   // expo-out: all entrances
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",  // camera & theme transitions
  snap:  "cubic-bezier(0.2, 0.9, 0.1, 1)",
};
export const spring = { ui: { stiffness: 320, damping: 32 }, soft: { stiffness: 140, damping: 22 } };
export const stagger = { tight: 0.04, base: 0.06, loose: 0.1 };
```

### 7.3 Choreography rules
- Animate only `transform`, `opacity`, `filter` and `clip-path`. Never animate layout properties directly; use FLIP.
- Entrances: 24–40px translate plus fade, `ease.out`, 0.7s, with 40–80ms staggers. Nothing bounces except KPR-style card fans, which may overshoot slightly.
- Lenis `lerp: 0.1`. ScrollTrigger `scrub: 1` for cinematic scenes and `scrub: true` for text reveals.
- **Never scroll-jack.** Pinned sections take at most 150vh of scroll each, and there are at most four pins on the whole page.
- Pause continuous loops and WebGL work when they are offscreen or the tab is hidden.

### 7.4 Signature effects (exact specs)

**A. Scramble decode**
- Character set: `▓▒░/\|_-+*<>[]{}#0123456789ABCDEF`.
- Resolves left to right over 400–600ms.
- Use it only on mono labels, nav items, button labels, stat values and section indices, and only on first reveal or on hover. **Never on body text.**
- Keep an `aria-label` with the final text and hide the animating spans from screen readers.
- With reduced motion, show the final text instantly.

**B. Word-fill reveal (Eric Cole).** Large statement paragraphs start at 18% opacity ink and fill word by word to 100% as you scroll (scrubbed). Use it for at most two statements on the whole site.

**C. Shard assembly (IGLOO).** The hero crystal monogram assembles from about 60 refractive shards. Each shard flies in from a scattered position, rotation and scale, over 1.4s with `ease.out` and 8ms per-shard stagger. Afterwards it idles with a slow float and rotation. Clicking it shatters and re-forms it (an achievement).

**D. Card fan (KPR).** Mission cards on mobile and Archive datapoints on desktop start stacked, then fan out on enter (±12° rotation, x/y spread) with an 80ms stagger and a slight spring overshoot.

**E. Background wipe (KPR).** The next section's atmosphere wipes up from the bottom with `clip-path: inset()`, scrubbed.

**F. Path draw.** The Journey Log route line draws with SVG `stroke-dashoffset`, scrubbed. Its nodes pop as the line reaches them.

**G. Odometer digits.** Stat numbers roll like mechanical counters with per-digit staggered springs, only when entering the viewport.

**H. Scan sweep.** A radial wave expands from the cursor or the tap point (see section 9.4).

---

## 8. The World (WebGL layer)

### 8.1 Art direction
Stylized, non-photoreal, painterly and anime-inspired. Soft gradient skies, gentle cel-style shading with soft rim light, volumetric god rays and atmospheric depth fog. The mood is a quiet open world with nobody in it: floating sky islands above a sea of clouds, crystalline waypoints humming with light, wind moving through grass, ancient geometric structures with softly glowing holographic panels. **Entirely original.** Take no assets, silhouettes, logos, UI, fonts or sounds from any game.

**Build as much as possible procedurally:** noise-displaced terrain, instanced wind-swayed grass, a shader sky with an analytic sun and moon, layered noise-billboard clouds (don't ray-march at full resolution), crystal geometry made from displaced icosahedra, instanced stars. If any models are needed, use only **CC0** sources (Poly Haven, Kenney, Quaternius), log them in `CREDITS.md`, compress them with Draco or Meshopt, and use KTX2 textures.

### 8.2 One world, many waypoints
One persistent `<Canvas>` fixed behind the DOM. A **camera spline** (CatmullRom) runs through the scenes below. ScrollTrigger maps page scroll to spline progress and to per-scene uniforms (fog density, light colour, cloud speed).

| Waypoint | Scene |
|---|---|
| 01 Hero | High above a cloud sea. A floating island with the **crystal monogram** hovering over a stone plinth, and a distant beam of light rising into the sky. |
| 02 About | Down onto the island's meadow. Wind ripples the grass and six small sigil stones glow (one per discipline). |
| 03 Missions | Into a ring of ancient geometric ruins with floating holographic panels. The project simulations appear to be projected from here. |
| 04 Ranked | Night sky over the ruins. Stars form a **constellation graph**, which doubles as the GraphSTL theme. |
| 05 Archive / 06 Training Grounds | A floating library of monolith slabs drifting slowly. |
| 07 Journey / 08 Commissions | A clear path along the island's edge toward a lit harbour-beacon. |
| 09–11 Loadout / Off-Duty / Final Waypoint | Pull back to the widest vista, then a slow fade to night stars for the credits. |

Group these into **at most five visual biomes** that share materials. Continuity matters more than variety.

### 8.3 Day / Night = theme
- One `timeOfDay` uniform drives the sun and moon position, sky gradient, fog colour, rim light and star opacity.
- Toggling the theme animates `timeOfDay` over 1.6s with `ease.inOut`, passing through **blue hour (violet and teal, never orange)**. The DOM tokens cross-fade in sync.
- Settings has a third option, **"Real time"**, which follows Siddhanth's local time (IST).

### 8.4 Quality tiers (like game graphics settings)
Detect the GPU tier with `detect-gpu` and adapt continuously with drei's `PerformanceMonitor`.
- **Ultra/High:** DPR up to 2, bloom, god rays, 40k grass blades, crystal transmission material.
- **Medium:** DPR 1.5, bloom only, 12k grass, a cheaper crystal shader.
- **Low:** DPR 1, no post-processing, 3k grass, static cloud layer.
- **Off:** no WebGL. A pre-rendered AVIF poster of each biome cross-fades by section. This is also what `prefers-reduced-motion` and Recruiter Mode get.
- If FPS stays below 45 for 2 seconds, step down one tier. Never step back up during a session.

### 8.5 Loading strategy
The DOM and all content render first; they are the LCP. The world bundle is `dynamic(() => import(...), { ssr: false })` and starts loading after first paint via `requestIdleCallback`. Until it is ready, the poster image for the current biome shows, then cross-fades to live WebGL.

---

## 9. Global systems

### 9.1 Boot sequence (first visit per session only)
- About 1.2s in total and skippable with any key or click.
- A black screen shows mono lines that type and scramble, driven by **real** asset loading progress (never fake):
  ```
  > WAYPOINT v1.0 // SIDDHANTH SETHI
  > mounting world ............ ok
  > syncing ranked data ....... ok
  > calibrating scanner ....... ok
  ```
- A thin aurora progress line runs underneath. When it finishes, the lines collapse and the frame draws itself in: the 1px border strokes around the viewport over 600ms, then the hero plays.
- Store a flag in `sessionStorage`. It never shows in Recruiter Mode.

### 9.2 Top-level controls
| Key | Action |
|---|---|
| `M` | Waypoint Map |
| `F` (hold) | Scan Mode |
| `P` | Photo Mode |
| `R` | Resume (Loadout) |
| `⌘K` / `Ctrl K` | Command palette |
| `Esc` | Settings / close |

On first visit, show a small hint toast listing these. Every key action also has a visible button.

### 9.3 Recruiter Mode ("Skip Cutscenes") — critical
- A chamfered button at top-right: `⏭ RECRUITER MODE`. It is also reachable at `/?mode=recruiter` so Siddhanth can paste that link into job applications.
- It switches to a **clean single-column dossier**: world off (static poster or plain background), motion reduced to fades, no boot, no achievements.
- Content order:
  1. Name, roles and a one-line pitch
  2. Availability (full-time roles and freelance)
  3. Download Resume (primary CTA)
  4. Top two projects with 3 metrics each and links
  5. Ranked stats
  6. Experience
  7. Skills (as scannable tag groups)
  8. Writing (top 3)
  9. Contact (email and LinkedIn, one click each)
- It is still beautiful: same type, frame and colours. Everything must be readable **within 30 seconds**.
- A persistent `▶ EXPLORE FULL EXPERIENCE` button switches back.

### 9.4 Scan Mode — the signature feature
- **Trigger:** hold `F` on desktop, or tap the scan FAB on mobile (it toggles).
- **Visuals:** a radial scan wave expands from the pointer. The world desaturates about 30% and gains a violet/cyan wireframe overlay (a post-processing pass that detects edges on depth and normals). DOM elements get animated `[ ]` corner brackets, with leader lines to small glass annotation cards.
- **What gets annotated** (from a `scanRegistry` each component registers with):
  - **Components:** name, purpose, stack. For example: `SplitIndex.tsx · Motion layout + sticky media · 0 layout shift`.
  - **Data:** where it comes from. For example: `RankedCard ← /api/stats/leetcode · ISR 1h · last sync 12m`.
  - **Performance:** a live mini-HUD showing FPS, draw calls, triangles, JS heap, LCP/CLS/INP from `web-vitals`, and the active quality tier.
  - **Projects:** the architecture callouts inside the simulations light up, and each node explains its role.
  - **Headings:** the outlined "unscanned" glyph fills solid.
- Scan Mode must feel like looking behind the curtain of a well-built machine. That is the message to engineers. Hide it in Recruiter Mode, but keep a small "How this site is built" link in the footer.

### 9.5 Waypoint Map and Fast Travel
- Press `M` or click the map icon. A full-screen glass overlay shows a stylized top-down map of the world: an SVG with contour lines, rendered in the palette. Each section appears as a waypoint glyph with a mono label and index.
- **Visited** waypoints are lit; unvisited ones are hollow. A top-corner readout shows `EXPLORED 4/11`.
- Clicking a waypoint closes the map, flies the camera along the spline (1.2s) and scrolls Lenis to that section at the same time.
- On mobile, this map is the main navigation.

### 9.6 Settings (`Esc`)
Glass panel with chamfered tabs:
- **Graphics:** Auto / Low / Medium / High / Ultra / Off
- **Motion:** Full / Reduced (defaults to the OS setting)
- **Theme:** Night / Day / Real time
- **Sound:** On / Off
- **HUD opacity** slider
- **Recruiter Mode** toggle
- **Achievements** list
- **Reset progress**

Persist to `localStorage`.

### 9.7 Achievements (quiet)
About 10 of them, for example:
- *First Steps* (scrolled past the hero)
- *Curious Mind* (Scan Mode)
- *Cartographer* (opened the Map)
- *Stress Test* (killed the worker in the LogStream simulation)
- *Pathfinder* (ran A* in the GraphSTL simulation)
- *Well Read* (opened an article)
- *Shatterproof* (clicked the crystal)
- *Photographer* (Photo Mode)
- *Completionist* (visited all waypoints)
- *Old School* (Konami code)

Each shows as a chamfered toast bottom-right: pale-gold sigil, mono title, one line of description, 3.2s, with a subtle chime if sound is on. At most one toast per 20 seconds, queued. None in Recruiter Mode or with reduced motion (log silently instead).

### 9.8 Cursor (desktop, fine pointer only)
A 6px dot plus a 28px ring (`--text` at 60%). The ring morphs into `[ ]` brackets over interactive elements, and is magnetic within 40px on primary buttons. It becomes a crosshair over the world and a scan ring in Scan Mode. Disabled on touch devices and with reduced motion. The system cursor remains available for text selection.

### 9.9 Sound (off by default)
An ambient wind/pad loop plus soft UI ticks (hover, click, toast, scan). Total size under 250KB, royalty-free, licence logged in `CREDITS.md`. Use Web Audio with a master gain fade. Never autoplay; sound starts only after the user switches it on. (⚠️ Ask Siddhanth whether he will supply audio or wants CC0 sources suggested.)

### 9.10 Photo Mode (`P`)
Hides the HUD. A slow orbit camera around the current waypoint, with a drag-to-rotate and scroll-to-zoom range clamp. Bottom bar: `[ TIME OF DAY ]` slider, `[ FOCUS ]` depth-of-field toggle, `[ CAPTURE ]` which downloads a PNG with a tiny `WAYPOINT · siddhanth` watermark, and `[ EXIT ]`. Desktop only on Low tier and above.

---

## 10. Sections: detailed specs

Every section: mono index, coordinates, display heading (with one outlined glyph), content, and scan annotations. Content comes from `/content` (section 11). No section hard-codes its copy.

### 00 · Boot
See section 9.1.

### 01 · Hero — *"The Vista"*
- **World:** the floating island; the crystal monogram assembles (7.4C); god rays; clouds drift.
- **HUD corners (IGLOO):**
  - Top-left: `// SIDDHANTH SETHI` and `// PORTFOLIO © 2026`
  - Top-right: a short 4-line manifesto in mono, right-aligned
  - Bottom-left: `Scroll down to explore.`, Sound toggle, IST clock
  - Bottom-right: `HOLD F TO SCAN`
- **Centre-left, huge display type:** `SIDDHANTH` / `SETHI` (tight, wide). Below it, a **role cycler** that scramble-decodes every 2.2s: `PRODUCT MANAGER → FULL-STACK ENGINEER → UI/UX DESIGNER → WRITER → EDUCATOR → PLAYER`.
- **Headline options** (present them at the checkpoint; he picks one or edits):
  - "I scope it like a PM, design it like a designer, ship it like an engineer — then write the manual."
  - "Product brain. Systems hands. Designer's eye."
  - "I build products end-to-end: the why, the what, and the how it survives production."
- **CTAs:** `[ VIEW MISSIONS ↗ ]` (primary), `[ RESUME ↓ ]`, and a small text link `Open for commissions →`.
- **Status chip:** `● AVAILABLE · FULL-TIME ROLES & FREELANCE` with a mint pulsing dot.
- **Leader line** from the crystal to the label `WAYPOINT_01 · ORIGIN`, with coordinates in IGLOO's style.

### 02 · About — *"Character Sheet"*
- **Opening statement** (word-fill reveal, 7.4B), 2–3 sentences max. Direction: *"I'm a CS engineer from IIIT Agartala who works across the whole product: deciding what to build, designing how it feels, engineering how it scales, and explaining it so others can build on it."* Refine it with him. No "passionate".
- **Six Attunements** (not "classes" and not skill bars). A hexagonal arrangement of six chamfered cards, each with an **original sigil** and one accent from the palette:
  | Attunement | Discipline | Evidence (links) |
  |---|---|---|
  | **DIRECTION** | Product Management | Darwix AI internship (conversational AI, BFSI), E-Cell |
  | **STRUCTURE** | Full-Stack & Systems | LogStream, GraphSTL |
  | **FORM** | UI/UX Design | Techugo internship, DCC Design Team Lead, this site |
  | **RECORD** | Writing & Research | Archive section |
  | **TRANSMISSION** | Teaching | VP of CODE, Training Grounds |
  | **PLAY** | Gaming | Off-Duty section |
- Each card has a front with the sigil, name and a one-line "passive" (for example *STRUCTURE: "Builds systems that fail gracefully."*), and an expanded state with 2–3 proof bullets and links.
- Hovering a card makes its sigil stone glow in the world. Scan Mode shows the evidence count.
- **Side stat block** in mono (a 1px-bordered table): `CLASS OF 2026 · IIIT AGARTALA`, `LEETCODE KNIGHT · TOP 3%`, `2 FLAGSHIP SYSTEMS`, `BASE · INDIA (IST)`.

### 03 · Projects — *"Missions"* (the most important section)
- **Desktop layout (Eric Cole split index, upgraded):**
  - **Left:** a numbered mission list in mono (`001 LOGSTREAM`, `002 GRAPHSTL`, then side quests). Each row shows codename, status chip (`SHIPPED` / `IN PROGRESS`), year and stack chips. The active row gets a 1px underline that extends to the full column width, and its title scramble-decodes.
  - **Right:** a sticky chamfered viewport (about 60% width) showing the **live simulation** of the active mission. It cross-fades and scales from 1.05 to 1.0 over 300ms with `ease.out` when the mission changes.
  - `[ COLUMN ] [ LIST ]` view toggle (Eric Cole) for a compact table view.
- **Mobile:** mission cards fan out (7.4D) and tap into the case study. The simulations run at reduced complexity.
- **Mission briefing card** (below the viewport): Objective (the problem), Loadout (stack), Objectives Completed (3 achievement bullets with numbers), and links `[ CASE STUDY ↗ ] [ GITHUB ↗ ] [ LIVE ↗ ]`.

**LogStream simulation (Canvas 2D or R3F instanced, 60fps, pauses offscreen)**
- **Nodes:** `CLIENTS → FASTIFY API [auth: JWT | API-KEY] [rate limiter] → REDIS LIST (queue depth gauge) → WORKER (batch size, backoff timer) → CLICKHOUSE (rows counter)`, plus a branch `REDIS PUB/SUB → WEBSOCKET → DASHBOARD (live throughput sparkline)`, plus a `DLQ` bin.
- **Packets** are small glowing dots: mint for ok, **violet for rejected or failed**, pale ice for batches.
- **Controls** (chamfered, mono):
  - Throughput slider (100 → 50k logs/s, simulated)
  - `KILL WORKER` toggle: the queue grows, retries back off (show the timer doubling), then failed items go to the DLQ
  - `ABUSE ONE API KEY`: the sorted-set limiter rejects that key's packets while the others flow
  - `DROP WEBSOCKET`: the dashboard shows "reconnecting…" and auto-reconnects
  - `PAUSE STREAM`
- Every mechanic mirrors a real resume bullet. That is the point.
- A small honesty label: `SIMULATION · behaviour modelled on the real architecture`.

**GraphSTL simulation: "Constellation Pathfinder"**
- A seeded random weighted graph drawn as a star constellation (it matches the Ranked night sky).
- **Algorithm picker:** Dijkstra · A* · Bellman-Ford · Floyd-Warshall · Kruskal MST · Tarjan SCC · Kahn topo sort (plus the others as available).
- Implement the algorithms **for real in TypeScript**, mirroring the GraphSTL API, and step through them: frontier glows, visited nodes dim, the final path/MST/SCCs light up in mint, violet and ice.
- **Controls:** Play / Step / Speed / New graph / Toggle directed. Click to set source and target.
- **Side code panel:** the equivalent GraphSTL C++ usage, with the current line highlighted in sync with each step. For example:
  ```cpp
  gstl::Graph<std::string, double, gstl::Directed> g;
  auto [dist, parent] = gstl::dijkstra(g, "A");
  ```
  ⚠️ Match the real API from his repo.
- Readouts: nodes, edges, complexity, steps, and ms taken by the real TS run.

**Case study pages (`/work/[slug]`, MDX):** hero with the simulation → Problem → Constraints → Architecture (animated diagram) → Key decisions and trade-offs (for example Redis list vs Streams, batch size vs latency, why ClickHouse) → Results and metrics (⚠️ ask for real numbers) → What I'd do next → Links. The same frame, HUD and scan annotations apply.

**Side quests:** a grid of smaller projects (⚠️ ask). Hide it if there are none.

### 04 · Ranked — *live competitive stats*
- **World:** night sky; stat cards appear as constellations that resolve into chamfered glass cards.
- **Cards:**
  - **LeetCode:** contest rating (odometer), tier **"KNIGHT"** with an original geometric rank emblem (pale gold and ice), global top %, problems solved (easy/medium/hard as three thin arcs, not bars), contests attended, rating-history sparkline.
  - **Codeforces:** current and max rating, rank title, rating history.
  - **GitHub:** contribution heatmap (in the palette: mint intensity ramp), public repos, stars, top languages.
  - **Legacy badge:** JEE Main AIR 39,725 / ~900k (top 4.4%), as a static card.
- **Live data:**
  - Next.js route handlers `/api/stats/{leetcode,codeforces,github}` fetch server-side (no CORS) with `revalidate: 3600`.
  - LeetCode: its public GraphQL endpoint (`userContestRanking`, `matchedUser.submitStats`) via server fetch.
  - Codeforces: the official API `user.info` and `user.rating`.
  - GitHub: GraphQL `contributionsCollection` with `GITHUB_TOKEN` from env.
  - Validate responses with zod. On failure, fall back to a committed `stats.snapshot.json` (updated by a GitHub Action cron every 6h), and show `CACHED` instead of `LIVE`.
- **HUD:** `● LIVE · LAST SYNC 12m AGO`; the rank emblem slowly rotates with specular glints.
- **No fake precision.** Show exactly what the APIs return.

### 05 · Writing — *"The Archive"*
- **World:** floating monolith library.
- **List:** each piece is a "datapoint" row (1px table, Eric Cole style): `TYPE` (BLOG / RESEARCH / TUTORIAL), title, venue or platform, date, reading time, tags.
- **Hover:** a glass preview card shows the abstract or excerpt, and a monolith in the world pulses.
- **Filters** (chamfered chips), a search box (also in ⌘K), and sorting.
- **Research papers:** venue, authors, `[ PDF ]`, `[ COPY BIBTEX ]`, DOI.
- **Blogs:** either external links (Medium / Hashnode / dev.to) or local MDX posts at `/writing/[slug]`, with Shiki code highlighting in a custom palette theme (no red tokens), a reading progress bar in the frame rail, and a table of contents.
- Generate an RSS feed at `/rss.xml`.
- ⚠️ **[BLOCKING for this section]** Siddhanth must supply the list. Hide the section until there is at least one entry.

### 06 · Teaching — *"Training Grounds"*
- An Educator story built on real material: sessions, workshops and mentoring as VP of CODE (IIIT Agartala) and Design Team Lead (DCC). Tutorials link into the Archive.
- **Layout:** numbered approach cards (Eric Cole's `●●●` header cards) such as "How I teach": *01 Intuition before syntax · 02 Build it live · 03 Leave something reusable*. Refine with him.
- Real counters only (sessions run, students reached). ⚠️ Ask for them, or omit.

### 07 · Experience — *"Journey Log"*
- **World:** the path along the island's edge.
- A vertical route line draws on scroll (7.4F). Nodes are chamfered cards. **Main quests** (roles, education) are large; **side quests** (clubs, certifications, milestones) are small.
- Proposed order (⚠️ confirm dates): JEE Main 2022 → IIIT Agartala (2022) → DCC Design Team Lead · E-Cell core team → Techugo UI/UX Trainee → VP of CODE → Darwix AI PM Intern → LogStream and GraphSTL → graduation (2026).
- Each node: role, org, dates, 2 impact bullets, and skill chips.

### 08 · Freelance — *"Commissions"*
- **Header:** status board `● OPEN FOR COMMISSIONS · SLOTS: 2 THIS QUARTER`, configurable in content (⚠️ ask).
- **Service cards** (chamfered, 1px), each with what you get, typical timeline, "starting at" (⚠️ ask, or hide prices) and a `[ ACCEPT COMMISSION ]` CTA:
  1. **Websites and web apps:** marketing sites, portfolios, dashboards (Next.js, React, Node)
  2. **UI/UX design:** Figma wireframes to high-fidelity prototypes and design systems
  3. **Automation:** workflow automation, scripts, integrations, AI-assisted tools
  4. *(optional)* **Product consulting:** PRDs, roadmaps, MVP scoping
- **Process strip:** `01 BRIEF → 02 BLUEPRINT → 03 BUILD → 04 LAUNCH`, a horizontal 1px track with a travelling dot on scroll.
- **Commission form** (a glass panel, terminal-style inputs with a blinking block cursor, from Eric Cole): name, email, project type, budget range, timeline, message. Submit through a server action to **Resend**, with a honeypot and rate limiting. On success: a scramble-decoded `COMMISSION RECEIVED · REPLY WITHIN 24H` and an achievement. Also add an optional **Cal.com** "book a call" link (⚠️ ask).
- **Testimonials:** only real ones, shown as Eric Cole-style credit-roll columns. Omit if there are none.

### 09 · Resume — *"Loadout"*
- An inventory-screen layout:
  - **Equipped:** primary skills as large chamfered tiles (C++, TypeScript/JS, React, Node, Redis, ClickHouse, Figma, Product)
  - **Inventory:** tools grid
  - **Badges:** certifications
  - **Stats:** the key numbers
- Hovering an item shows a tooltip card with where it was used, linked to projects.
- **CTAs:** `[ DOWNLOAD PDF ↓ ]` (serves `/resume.pdf`) and `[ VIEW AS PAGE ]` (goes to `/resume`: a clean, print-optimised HTML resume with `@media print` styles, one page, no motion).
- Keyboard shortcut `R` opens this from anywhere.

### 10 · Gaming — *"Off-Duty: What games taught me about building products"*
This bridges Gamer to Designer/PM and turns a hobby into proof of taste. Each game is a "save file" card: an **original typographic and abstract generative cover** (no official art, logos or fonts), the game name as plain text, and one sharp insight. Draft directions:
- **Horizon Zero Dawn / Forbidden West:** a scanner that makes hidden systems readable → *inspired Scan Mode on this site.*
- **Genshin Impact:** a world so beautiful that people explore for its own sake → *inspired the world you're scrolling through.*
- **Apex Legends:** the ping system, communication with zero words → *good UX removes the need to explain.*
- **The Last of Us:** restraint and silence carry the emotion → *what you leave out is design.*
- **Fortnite:** live ops, shipping and iterating every season → *product is never "done".*

Siddhanth writes or approves the final lines. Optionally add a "Currently playing" chip.

### 11 · Contact — *"Final Waypoint"* and credits footer
- **World:** the widest vista fades to stars.
- **Huge display line:** "LET'S BUILD SOMETHING." Below it, the email in large type with `[ COPY ]` (toast: `COPIED TO CLIPBOARD`) and `[ OPEN MAIL ↗ ]`.
- **Link row (Eric Cole):** `+ EMAIL  + LINKEDIN  + GITHUB  + LEETCODE  + X` (only the ones he has). Contact must be one click.
- **Infinite marquee:** `AVAILABLE FOR FULL-TIME ROLES ✦ OPEN FOR COMMISSIONS ✦` (15s loop, pauses on hover and with reduced motion).
- **Credits roll** (game-style, small mono, scrolls upward as the page ends): *Design, Engineering, Writing — Siddhanth Sethi · Built with Next.js, R3F, GSAP · World: procedural · Thanks for playing.*
- **Session summary:** `YOU EXPLORED 9/11 WAYPOINTS IN 04:12`.
- **Build footer** (engineer flex, mono, muted): commit hash, build date, Lighthouse score badge, `View source ↗` (if the repo is public).

### 12 · 404
"You've wandered off the map." Show a small lost-in-fog scene and a `[ FAST TRAVEL HOME ]` button.

---

## 11. Content model

All copy and data live in `/content` as typed TypeScript and MDX. Components never hard-code copy.

```
/content
  profile.ts        // name, roles, headline, bio, availability, links, location, email
  attunements.ts    // 6 disciplines + evidence links
  missions.ts       // projects: slug, codename, status, year, stack, objectives, metrics, links, sim id
  missions/*.mdx    // case studies
  writing.ts        // external articles/papers metadata
  writing/*.mdx     // local posts
  teaching.ts
  journey.ts        // timeline nodes (main/side quests)
  commissions.ts    // services, process, availability, pricing flags
  loadout.ts        // skills, tools, certs
  games.ts          // save files
  achievements.ts
  scanRegistry.ts   // optional static annotations
  stats.snapshot.json
```
- Use **Velite** or **content-collections** for MDX with zod schemas. The build fails on invalid content.
- Every section reads a `enabled` flag, which is false automatically when its data array is empty.
- Maintain `CONTENT_TODO.md`: a checklist of everything Siddhanth still needs to supply.

---

## 12. Tech stack and architecture

Use the **latest stable versions** at build time. Check them; don't assume.

- **Next.js** (App Router, TypeScript strict, React Server Components by default, client components only where interaction needs them)
- **Tailwind CSS v4** with design tokens as CSS variables (`@theme`)
- **Motion** (`motion/react`) · **GSAP** (ScrollTrigger, SplitText, ScrambleText) · **Lenis**
- **three · @react-three/fiber · @react-three/drei · @react-three/postprocessing** · custom GLSL in `/shaders` · `detect-gpu`
- **Zustand** for global state: `theme`, `timeOfDay`, `quality`, `motion`, `sound`, `recruiterMode`, `scanMode`, `photoMode`, `visited`, `achievements`
- **next-themes** (synced with `timeOfDay`)
- **Velite / content-collections**, MDX, **Shiki**
- **zod** · **Resend** (contact) · optional **Cal.com** embed
- **web-vitals**, plus **Vercel Analytics** and Speed Insights
- **Deploy:** Vercel. Add a GitHub Action for the stats snapshot cron and Lighthouse CI.

```
/app
  layout.tsx            // fonts, Frame, providers, <WorldCanvas/> (dynamic)
  page.tsx              // all waypoints
  work/[slug]/page.tsx
  writing/[slug]/page.tsx
  resume/page.tsx
  api/stats/{leetcode,codeforces,github}/route.ts
  api/contact/route.ts  (or server action)
  opengraph-image.tsx · sitemap.ts · robots.ts · rss.xml/route.ts · not-found.tsx
/components
  frame/ (Frame, Rail, TopBar, HudCorners, Clock)
  hud/ (ScrambleText, WordFill, Odometer, ChamferButton, ChamferCard, Brackets, LeaderLine, Toast)
  overlays/ (BootSequence, WaypointMap, Settings, CommandPalette, PhotoMode, ScanOverlay)
  sections/ (one file per section)
  sims/ (LogStreamSim/, GraphSTLSim/ with algorithms/*.ts + tests)
  world/ (WorldCanvas, CameraRig, Sky, Clouds, Island, Grass, Crystal, Ruins, Stars, Monoliths, PostFX, QualityManager)
/lib (motion tokens, store, scan registry, gpu tier, audio, achievements, fetchers)
/shaders
/content
/public (resume.pdf, posters/, audio/, og/)
/reference (screenshots, docs — not deployed)
```
- Every component carries a top comment: `// [Name] — inspired by [reference/vibe]` (per `portfolio-vision.md`).
- Write unit tests (Vitest) for all graph algorithms and the LogStream simulation state machine, and Playwright e2e tests for navigation, Recruiter Mode, the contact form and the theme toggle.

---

## 13. Performance budget (non-negotiable)

| Metric | Target |
|---|---|
| LCP (mobile, 4G, mid-tier) | **≤ 2.0s** |
| CLS | ≤ 0.05 |
| INP | ≤ 200ms |
| Initial JS (excl. lazy world chunk) | ≤ 180KB gzipped |
| World chunk + assets (High) | ≤ 3MB total; Low ≤ 1MB |
| Frame rate | 60fps on M1 / mid-range Android at Auto tier |
| Lighthouse (Recruiter Mode, mobile) | Performance ≥ 95, A11y 100, Best Practices 100, SEO 100 |
| Lighthouse (full experience, desktop) | Performance ≥ 85 |

Techniques: server components by default, dynamic imports for the world, simulations and overlays; `next/image` with AVIF; fonts via `next/font`; no layout-thrashing reads in scroll handlers; shared RAF; `frameloop="demand"` where scenes are static; instancing everywhere; dispose GPU resources on unmount.

---

## 14. Accessibility and inclusivity

- `prefers-reduced-motion`: no smooth scroll, no scramble, no camera flights, the world becomes static posters, and reveals become simple 200ms fades.
- Full keyboard navigation, visible focus rings (2px `--accent-3` with a chamfered outline; **never red**), skip-to-content link, and logical heading order.
- Every canvas has a text alternative. The simulations have an accessible summary and keyboard-operable controls.
- Scrambled text exposes its final string to screen readers.
- Colour is never the only signal (icons and labels always accompany state colours).
- Touch targets are at least 44px. Everything works at 320px width.
- Run `axe` in CI with zero violations.

---

## 15. SEO, metadata and sharing

- Title: `Siddhanth Sethi — Product Manager, Full-Stack Engineer & Designer`. Write a strong meta description.
- **Dynamic OG images** (`next/og`) in the site's style: frame, wide type, aurora accent. Make one per project and per article.
- JSON-LD: `Person` (with `sameAs` links), `Article` for posts, `CreativeWork` for projects.
- `sitemap.xml`, `robots.txt`, `rss.xml`, and canonical URLs.
- All real content is **server-rendered text** so crawlers and recruiters' tools can read it without WebGL.

---

## 16. HARD RULES (copy into CLAUDE.md)

1. **No red.** No hue from 340° to 20° anywhere, including errors, charts, skies and focus rings.
2. **Orange never dominates.** No saturated 20°–45° hues. Pale gold is for achievements and rank only, and stays under 3% of any screen. Sunsets are violet and teal.
3. **No game IP.** No official art, logos, characters, UI, fonts, sounds or screenshots from any game. Everything visual is original or CC0 and credited. Game names may appear as plain text.
4. **No placeholders or fabrication.** No lorem ipsum, invented metrics, testimonials, articles or clients. Missing content means the section is hidden and the item is logged in `CONTENT_TODO.md`.
5. **Banned patterns:** particles.js-style backgrounds, skill progress bars or percentages, walls of text, "passionate about technology", stock photos, corny illustrations, scroll-jacking, autoplay sound.
6. **Content first.** The site is fully usable and readable with WebGL off and JavaScript slow.
7. **Recruiter Mode must always be one click away** and reachable at `?mode=recruiter`.
8. **Meet the performance budget** (section 13). If a feature breaks it, degrade or cut the feature, never the budget.
9. **One hero motion per viewport.** When in doubt, remove.
10. **Stop at every 🛑 checkpoint** and show screenshots before continuing.

---

## 17. Build phases

**Phase 0: setup and interview**
- Read the references and save the brief, `CLAUDE.md`, `DECISIONS.md` and `CONTENT_TODO.md`.
- Ask the section 19 questions.
- Scaffold the project, lint, format, test tooling and CI. Deploy a hello-world preview to Vercel.

**Phase 1: design system**
- Tokens (both themes), fonts (three display candidates), Frame, Rail, TopBar, HUD corners, chamfer primitives, buttons, cards, brackets, leader lines, ScrambleText, WordFill, Odometer, Toast.
- Build a `/lab` route that shows every token and component in both themes.
- 🛑 **Checkpoint 1:** screenshots of `/lab` and a static hero mock. Siddhanth picks the display font and headline.

**Phase 2: content and structure (no WebGL)**
- The content model plus every section, fully responsive and server-rendered, with real data and static posters.
- Recruiter Mode, `/resume`, `/work/[slug]`, `/writing/[slug]`, the stats APIs with snapshot fallback, and the contact form.
- 🛑 **Checkpoint 2:** full-page screenshots at 375, 768 and 1440 in both themes, plus Recruiter Mode.

**Phase 3: motion layer**
- Lenis + GSAP + Motion wiring, all section choreography, the boot sequence, the Map overlay, Settings, the command palette, the cursor and achievements.
- Reduced-motion paths.
- 🛑 **Checkpoint 3:** screen recordings (GIF or MP4) of the hero, missions and ranked sections.

**Phase 4: the world**
- WorldCanvas, camera spline, sky with time of day, clouds, island and grass, crystal shard assembly, ruins, stars, monoliths, post-processing, quality tiers, the poster fallback and the Day/Night transition.
- 🛑 **Checkpoint 4:** a world prototype, with FPS measured on each tier.

**Phase 5: signature features**
- The LogStream and GraphSTL simulations (with tests), Scan Mode (registry, overlay, post-processing pass, perf HUD), Photo Mode and sound.
- 🛑 **Checkpoint 5:** a demo of Scan Mode and both simulations.

**Phase 6: hardening**
- Performance pass against the budget, accessibility (axe), SEO/OG/JSON-LD, analytics, 404, the Lighthouse CI gate, cross-browser checks (Chrome, Safari, Firefox, iOS Safari, Android Chrome) and low-end device testing.

**Phase 7: polish and QA**
- Walk the section 18 checklist, fix everything, and write a README with setup, env vars, how to add an article, project or stat, and how to update availability.
- 🛑 **Final review.**

---

## 18. Acceptance checklist

- [ ] A recruiter can find role, top projects, stats, resume and contact within 30 seconds (test Recruiter Mode with a timer).
- [ ] Zero red pixels. Run a script that samples colours from screenshots of every section, in both themes and all modes, and fails on any hue from 340° to 20° with saturation above 25%.
- [ ] No saturated orange-dominant areas (same script, 20°–45°).
- [ ] The LCP and Lighthouse targets in section 13 are met.
- [ ] 60fps at Auto tier on a mid-range device, and the auto-downgrade works.
- [ ] Everything works with WebGL disabled, with JS throttled, and with reduced motion.
- [ ] Full keyboard navigation, screen-reader pass and zero axe violations.
- [ ] All shortcuts work and each has a visible button equivalent.
- [ ] The stats show live data and fall back gracefully, with an honest LIVE/CACHED label.
- [ ] Both simulations mirror real resume bullets and pass their tests.
- [ ] Scan Mode annotations are accurate (component names, data sources, live perf).
- [ ] The contact form delivers email, rejects spam and shows a success state.
- [ ] No placeholder or invented content anywhere, and `CONTENT_TODO.md` is up to date.
- [ ] No game IP, and `CREDITS.md` lists every third-party asset with its licence.
- [ ] Looks deliberate at 320, 375, 768, 1024, 1440 and 1920+ widths.
- [ ] The whole thing feels **calm, precise and astonishing**, not busy. If any screen feels overdone, remove something.

---

## 19. Questions to ask Siddhanth at the start

**[BLOCKING]**
1. Links: GitHub, LinkedIn, LeetCode, Codeforces, X/Twitter (if any), and any blog platform profile.
2. LogStream and GraphSTL: repo URLs, live demo URLs, real metrics (throughput, latency, test counts), screenshots or recordings, and what the TypeScript part of GraphSTL is.
3. Darwix AI internship: dates, scope and 2–3 impact bullets. It isn't on the resume PDF; should the resume be updated?
4. The full list of articles and research papers: title, link or PDF, date, venue, abstract.

**Important, not blocking**
5. Other projects to include as side quests.
6. Teaching specifics: sessions, workshops, audience sizes, any recordings or slides.
7. Freelance: exact services, whether to show "starting at" prices, current availability or slots, whether to use Cal.com, and any **real** testimonials or past clients.
8. Which platform the "200+ problems" figure refers to; whether to add GeeksforGeeks or others.
9. City to show in the HUD (or just "India · IST").
10. Whether to include a photo of himself (if yes, it will get a stylized dithered treatment), or keep it photo-free.
11. The domain name and Vercel account; a Resend API key and a GitHub token for stats.
12. Sound: will he provide ambient audio, or should CC0 sources be suggested?
13. For each game in Off-Duty, his own one-line takeaway (or approval of the drafts).
14. Techugo and Darwix dates, and exact positions-of-responsibility tenures.
15. Whether the site's source code will be public (for the "View source" footer link).
