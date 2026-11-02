# CLAUDE.md — WAYPOINT

Before doing **any** work in this repo:

1. Read `PORTFOLIO_BRIEF.md` in full. It is the single source of truth for concept, design, motion, content, architecture and quality bars.
2. Read `DECISIONS.md` for every choice made where the brief was silent or where reality forced a deviation.
3. Check `CONTENT_TODO.md` before touching content. Never invent a value that is listed there; use or keep the `[PLACEHOLDER]` token and keep the file current.
4. This is Next.js 16. Read `AGENTS.md` and the relevant guide in `node_modules/next/dist/docs/` before writing framework code.

## Working rules

- `npm run lint && npm run typecheck && npm run format:check && npm test` must pass before a phase is called done. `npm run test:e2e` runs Playwright + axe.
- Verify UI visually: screenshot at 375 / 768 / 1440 in Day and Night after meaningful changes.
- Every component starts with `// [Name] — inspired by [reference/vibe]`.
- Components never hard-code copy; it lives in `/content`.
- **Codeforces is removed from the site entirely** (DECISIONS D-012). This overrides every mention of it in the brief.
- **R1 cleanup overrides the brief** (DECISIONS D-061–D-066). Five sections only: Hero, About, Work, Skills, Contact (Writing appears only once articles exist). No Ranked, Training, Journey, Commissions or Off-Duty; no achievements, toasts, Konami, Photo Mode, coordinates or game covers; no availability, freelance or commission copy; no gaming language in anything user-facing (`tests/e2e/smoke.spec.ts` enforces it). The LogStream project is **LogPort** (`/work/logport`).
- `lib/color.test.ts` enforces the colour rules on `app/globals.css`. Extend it, never weaken it.

## HARD RULES (verbatim from PORTFOLIO_BRIEF.md §16)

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

@AGENTS.md
