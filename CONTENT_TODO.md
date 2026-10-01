# CONTENT_TODO.md

Everything Siddhanth still needs to supply or confirm. Each item has the placeholder token used in `/content`. Per `DECISIONS.md` D-001, a placeholder is never rendered: the field, card or section it belongs to stays hidden until the real value replaces it. An e2e test fails the build if a token ever reaches a page.

**Legend:** 🔴 blocking for a section (it stays hidden without it) · 🟡 important (a visible gap) · ⚪ nice to have · ✅ resolved · ✍️ drafted copy on the site, awaiting approval

---

## 0. ✍️ Drafts now live on the site: approve or edit (Checkpoint 2)

These are shown because a section would be empty without them. They are built only from the brief and resume, but they are my wording, not yours.

- [ ] ✍️ `[ABOUT_STATEMENT]`: Character Sheet statement (brief §10.02 direction). `content/attunements.ts → aboutStatement`
- [ ] ✍️ `[ATTUNEMENT_PASSIVES]`: the one-liners for Direction, Form, Record, Transmission and Play (Structure's is the brief's). `content/attunements.ts`
- [ ] ✍️ `[TEACHING_APPROACH]`: "Intuition before syntax · Build it live · Leave something reusable", with one-line bodies. `content/teaching.ts`
- [ ] ✍️ `[GAME_LINE_*]`: the five Off-Duty insights and their mechanic labels (brief §10.10 drafts, lightly edited). `content/games.ts`
- [ ] ✍️ `[SERVICES_CONFIRM]`: the three service descriptions and "includes" lists, and the four process-step descriptions. `content/commissions.ts`
- [ ] ✍️ `[BUDGET_RANGES]`: form budget options (₹ ranges) and timelines. These are my guesses; set your real brackets or currency. `content/commissions.ts`
- [ ] ✍️ `[MISSION_OBJECTIVES]`: each mission's one-line objective and the resume bullets as condensed into three "objectives completed". `content/missions.ts`
- [ ] ✍️ `[PITCH]`: Recruiter Mode one-line pitch. `content/profile.ts → pitch`
- [x] ✅ Headline: "I close the gap between what should exist and what does." (Checkpoint 1)
- [x] ✅ Manifesto: approved as drafted (Checkpoint 1)
- [x] ✅ Display font: Unbounded (Checkpoint 1)

## 1. Links & profiles (brief §19 Q1)

- [x] ✅ GitHub: `https://github.com/siddhanth-sethi` (confirmed)
- [x] ✅ LinkedIn: `https://www.linkedin.com/in/siddhanthsethi1105/` (confirmed)
- [x] ✅ LeetCode: `https://leetcode.com/u/sid_1105/` (from resume hyperlink; the live API confirms the handle)
- [x] ✅ Codeforces: **removed from the site entirely** (DECISIONS D-012)
- [ ] ⚪ `[X_URL]`: X / Twitter profile, if any (omitted from the link row until supplied)
- [ ] ⚪ `[BLOG_PLATFORM_URL]`: Medium / Hashnode / dev.to profile, if any

## 2. Flagship projects (Q2)

**LogStream**

- [ ] 🟡 `[LOGSTREAM_REPO]`: GitHub repo URL. It is not among your public repos; if it's private, say whether to link it at all. (The GitHub button is hidden until then.)
- [ ] ⚪ `[LOGSTREAM_LIVE]`: live demo URL (hidden if none)
- [ ] 🟡 `[LOGSTREAM_METRIC_THROUGHPUT]`, `[LOGSTREAM_METRIC_LATENCY]`, `[LOGSTREAM_METRIC_3]`: real measurements (the metrics row is hidden until at least one exists)
- [ ] ⚪ `[LOGSTREAM_YEAR]` / `[PROJECTS_YEAR]`: year built. Also confirm the status "Shipped".
- [x] ✅ `[LOGSTREAM_PUBSUB]`: resolved from LogPort's source: the API publishes (`enqueueLog()` does LPUSH and PUBLISH per log). The diagram and simulation already draw it from the API.
- [ ] 🟡 **BRPOP → LMPOP (Phase 5 correction, please confirm).** Your resume says "LPUSH/BRPOP", but LogPort's worker pops with `LMPOP … RIGHT COUNT 100` (falling back to pipelined RPOP on Redis < 7). The site now says LMPOP, to match the code. Update the resume, or tell me if another version of the project uses BRPOP.
- [ ] ⚪ **Worker throughput is shown honestly.** The simulation uses LogPort's real defaults (batch 100, poll 500ms), so one worker drains up to ~200 logs/s. If you run several workers or other settings in practice, say so and the slider and note will match.
- [ ] ⚪ `[LOGSTREAM_MEDIA]`: screenshots or a recording of the real dashboard
- [ ] ⚪ `[LOGSTREAM_PROBLEM]`, `[LOGSTREAM_RESULTS]`, `[LOGSTREAM_NEXT]`: case-study sections (hidden until written)

**GraphSTL** (read directly from the public repo)

- [x] ✅ Repo: `https://github.com/siddhanth-sethi/GraphSTL` (public, created March 2026)
- [x] ✅ API: `custom_stl::graph<T, Weight = int, bool IsDirected = false>`, algorithms as free functions such as `dijkstra(g, src, dest) → {cost, path}`
- [x] ✅ The 12 algorithms: bfs, dfs, dijkstra, dijkstra_naive, bellman_ford, a_star, floyd_warshall, kruskal_mst, kahn_topo_sort, kosaraju_scc, tarjan_scc, cyclePresent
- [x] ✅ Tests: 46 `run_test` cases in CI (resume says "45+"; the site says 46, per the repo)
- [ ] 🟡 `[GRAPHSTL_TS_PART]`: the resume lists TypeScript, but the library is C++ only. Lead: `Projects/C++/Graph-STL/GraphSTL/vsCode-extension` (a VS Code extension, usually TypeScript). Is that the TypeScript part, and is it public? Until answered, TypeScript is left out of GraphSTL's stack chips.
- [ ] ⚪ `[GRAPHSTL_LIVE]`, `[GRAPHSTL_PROBLEM]`, `[GRAPHSTL_RESULTS]`, `[GRAPHSTL_NEXT]`

**Case studies (`/work/[slug]`)**

- [ ] ⚪ `[CASE_STUDY_DECISIONS]`: the real trade-offs (Redis list vs Streams, batch size vs latency, why ClickHouse, …) in your words, or bullet notes I can shape. The "Key decisions" block is hidden until then.

## 3. Darwix AI internship (Q3, Q14)

- [ ] 🔴 `[DARWIX_DATES]`: start and end month/year
- [ ] 🔴 `[DARWIX_IMPACT_1]`, `[DARWIX_IMPACT_2]`: 2–3 impact bullets, with numbers where possible
- [ ] 🟡 `[DARWIX_ON_RESUME]`: should the resume be updated to include Darwix?
      _Change since Phase 0: Darwix is now shown (role, org, "Conversational AI for the BFSI sector") because both the brief and the vision doc state it as fact. Only dates and impact stay hidden. See DECISIONS D-024._

## 4. Writing & research (Q4)

- [ ] 🔴 `[ARTICLE_LIST]`: every article or paper: title, link or PDF, date, venue, abstract, type (BLOG / RESEARCH / TUTORIAL)
- [ ] ⚪ For papers: authors, DOI, BibTeX
      _Hidden until there's at least one entry: the Archive section and its nav item, the Record attunement's proof, Recruiter Mode's Writing block, `/writing/[slug]` pages and RSS items. `/rss.xml` serves a valid empty feed._

## 5. Side quests (Q5)

- [ ] ⚪ `[SIDE_QUESTS]`: other projects (name, one line, stack, link). Candidates in your public repos: **ConvoInsight** and **stock-market-analysis**. Want either shown?

## 6. Teaching (Q6)

- [ ] 🟡 `[TEACHING_SESSIONS]`: sessions or workshops as VP of CODE / DCC Design Lead (topic, date, audience)
- [ ] ⚪ `[TEACHING_INTRO]`: one line on what you do in these roles
- [ ] ⚪ `[TEACHING_COUNT_SESSIONS]`, `[TEACHING_COUNT_STUDENTS]`: real counters (hidden until supplied)
- [ ] ⚪ `[TEACHING_MATERIALS]`: slides / recordings links

## 7. Freelance / Commissions (Q7)

- [ ] 🟡 `[COMMISSION_SLOTS]`: availability line (e.g. "2 this quarter"), or leave it out
- [ ] ⚪ `[PRICE_WEBSITES]`, `[PRICE_UIUX]`, `[PRICE_AUTOMATION]`: "starting at" prices, or confirm prices stay hidden
- [ ] ⚪ `[SERVICE_TIMELINE_WEB]`, `[SERVICE_TIMELINE_UIUX]`, `[SERVICE_TIMELINE_AUTOMATION]`
- [ ] ⚪ Product consulting as a fourth service (brief marks it optional)?
- [ ] ⚪ `[CAL_COM_URL]`: Cal.com booking link, if wanted
- [ ] ⚪ `[TESTIMONIALS]`: real testimonials only (name, role, quote, permission). Hidden if none.

## 8. Competitive programming (Q8)

- [x] ✅ "200+ problems": the live LeetCode API returns **305 solved** (74 / 177 / 54) and rating **1961** (top 3.25%, 15 rated contests). The site shows the live figures.
- [ ] ⚪ `[EXTRA_PLATFORMS]`: add GeeksforGeeks / CodeChef / others?

## 9. Location (Q9)

- [ ] ⚪ `[CITY]`: city for the HUD. **Default in use:** "IST hh:mm · India" in the HUD; "India · IST" in stat blocks.

## 10. Photo (Q10)

- [ ] ⚪ `[PHOTO_DECISION]`: include a photo (dithered treatment) or stay photo-free. **Default in use:** photo-free.

## 11. Accounts & infra (Q11, Q15)

- [x] ✅ Domain: `siddhanthsethi.com`
- [x] ✅ Repo: `github.com/siddhanth-sethi/waypoint-portfolio` (private), Vercel connected
- [ ] 🟡 Vercel env vars: set `NEXT_PUBLIC_SITE_URL=https://siddhanthsethi.com` (see `.env.example`)
- [ ] 🟡 `[RESEND_API_KEY]` + a verified sending domain (`CONTACT_FROM_EMAIL`). Until set, the form says it isn't connected and points to email.
- [ ] ⚪ `[GITHUB_TOKEN]`: not needed for the current public data. Only add it (as `STATS_GITHUB_TOKEN` in repo secrets) if you want private contributions counted; see §17.
- [ ] ⚪ `[SOURCE_PUBLIC]`: the repo is private, so the "View source ↗" footer link is hidden

## 12. Sound (Q12)

- [ ] ⚪ `[AUDIO_SOURCE]`: supply ambient audio + UI ticks, or approve suggested CC0 sources. **Default in use:** no sound toggle until audio exists. Phase 5 deliberately skipped sound (not in the Phase 5 request, and this question is still open).

## 13. Off-Duty (Q13)

- [ ] ⚪ `[CURRENTLY_PLAYING]`: optional chip

## 14. Dates & tenures (Q14)

- [ ] 🟡 `[TECHUGO_DATES]`: Techugo UI/UX Trainee start/end
- [ ] 🟡 `[CODE_VP_TENURE]`: VP, CODE (IIIT Agartala)
- [ ] 🟡 `[DCC_TENURE]`: Design Team Lead, DCC (NIT Agartala)
- [ ] 🟡 `[ECELL_TENURE]`: Core Team, E-Cell (NIT Agartala)
- [ ] ⚪ `[CERT_DATES]`: dates for the three certifications
      _Undated Journey Log nodes keep the brief's order and show no date._

## 15. Assets & proofs

- [ ] 🟡 `[RESUME_PUBLIC_PDF]`: a resume PDF **without the phone number**. Until then, "Download PDF" is hidden, and Recruiter Mode's resume button opens `/resume` (print-to-PDF ready).
- [ ] ⚪ Confirm the proof links (taken from the resume's hyperlinks, matched by position). The three certificates are now linked on the site:
  - Techugo proof (not linked yet): `https://drive.google.com/file/d/1ZXrMxWHU30r0pN6GFc5akfxhYSkWcuJR/view`
  - Cisco, Data Analytics Essentials: `…1FmSO6kKFkt1RUt018fulLtYQsHKR6Ofv…`
  - JPMorgan Chase, Software Engineering Virtual Experience: `…1N7FjSyJYpGzh30IKRogeFL202-ck7kGV…`
  - Microsoft Azure Cloud Career Boost Challenge: `…11IwQh9sSWQrdHO2se2QvOhpCZApR5v5k…`
- [ ] ⚪ Certificate name: the PDF says "Data Analytics Essential", the brief says "Essential**s**". The site uses "Essentials". Confirm.

## 16. Honest-data notes (no action required, but worth knowing)

- GitHub shows **23 public contributions in the last year** and 0 stars across 8 public repos. The card shows exactly that, and omits stars while the count is zero. If most of your work is in private repos (LogStream, this site), turn on **Settings → Public profile → "Include private contributions"** on GitHub; the count updates on the next sync.
