# CONTENT_TODO.md

Everything Siddhanth still needs to supply or confirm. Each item has the placeholder token used in `/content`. Per `DECISIONS.md` D-001, a placeholder is never rendered: the field, card or section it belongs to stays hidden until the real value replaces it. An e2e test fails the build if a token ever reaches a page.

**Legend:** 🔴 blocking for a section (it stays hidden without it) · 🟡 important (a visible gap) · ⚪ nice to have · ✅ resolved · ✍️ drafted copy on the site, awaiting approval

---

## 0. ✍️ Drafts now live on the site: approve or edit

These are shown because a section would be empty without them. They are built only from the brief, the resume and the projects' source, but they are my wording, not yours.

- [ ] ✍️ `[ABOUT_STATEMENT]`: About statement (brief §10.02 direction). `content/disciplines.ts → aboutStatement`
- [ ] ✍️ `[DISCIPLINE_LINES]`: the one-liners for Direction, Form, Record and Transmission (Structure's is the brief's). `content/disciplines.ts`
- [ ] ✍️ `[PROJECT_SUMMARIES]`: each project's one-line problem and the resume bullets condensed into three highlights. `content/projects.ts`
- [ ] ✍️ `[CASE_STUDIES]` (R1): both case studies are written from a read of the code. Problem, constraints, decisions, failure modes and results are facts from the source; **"What I'd do differently" is my code review in your voice** — edit or replace it. `content/projects.ts → caseStudy`
- [ ] ✍️ `[PITCH]`: Recruiter Mode one-line pitch (the availability sentence was removed in R1). `content/profile.ts → pitch`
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

**LogPort** (renamed from LogStream in R1, D-062; read from `~/Projects/LogPort`)

- [ ] 🟡 **Resume says "LogStream".** The site now uses LogPort, the name in both `package.json` files. Update the resume PDF to match, or tell me to switch back.
- [ ] 🟡 `[LOGPORT_REPO]`: GitHub repo URL. The local folder isn't a git repo and it isn't among your public repos; say whether to link it at all. (The GitHub button is hidden until then.)
- [ ] ⚪ `[LOGPORT_LIVE]`: live demo URL (hidden if none)
- [ ] 🟡 `[LOGPORT_METRIC_THROUGHPUT]`, `[LOGPORT_METRIC_LIVE_P95]`, `[LOGPORT_METRIC_STORED_P95]`: real measurements (the metrics row and those Results entries stay hidden until measured)
- [ ] ⚪ `[LOGPORT_YEAR]`: year built. Also confirm the status "Shipped".
- [x] ✅ **Who publishes to Redis Pub/Sub: the API.** `enqueueLog()` in `backend/src/services/logQueue.js` runs on the request path and does LPUSH then PUBLISH for every log; the worker never publishes. The diagram now puts Pub/Sub above the API with a labelled PUBLISH wire (it used to sit over the Redis list and could read as the list publishing).
- [x] ✅ **Dashboard throughput comes from polling**, not the WebSocket: the dashboard polls `GET /api/v1/metrics` every 5 s, which reads the worker's snapshot from Redis. The diagram's dashboard label changed from "live throughput" to "live tail · pause/resume".
- [ ] 🟡 **BRPOP → LMPOP.** Your resume says "LPUSH/BRPOP"; the worker pops with `LMPOP … RIGHT COUNT 100` (pipelined RPOP below Redis 7). The site says LMPOP. Update the resume.
- [ ] ⚪ Test counts on the case study (122 backend, 56 frontend) were **counted**, not run: the suites need Redis/ClickHouse. Run them and tell me if any number differs.
- [ ] ⚪ `[LOGPORT_MEDIA]`: screenshots or a recording of the real dashboard

**GraphSTL** (read from the public repo)

- [x] ✅ Repo, API, 12 algorithms, 46 tests — all re-checked in R1; the 46 tests pass when compiled locally (Apple clang 17, -O2).
- [ ] 🟡 **Benchmark numbers on the case study** (1.4–4.1× heap vs naive Dijkstra) are from running the repo's own benchmark three times on this machine (Apple M4) while writing the page, with that context printed next to them. Keep, replace with your own runs, or remove.
- [ ] 🟡 `[GRAPHSTL_TS_PART]`: the resume lists TypeScript, but the public repo is C++ only. Locally there is a VS Code extension (`Projects/C++/Graph-STL/GraphSTL/vsCode-extension`, TypeScript) that isn't in the public repo. Publish it and it can go on the case study; until then TypeScript stays off GraphSTL's stack.
- [ ] ⚪ `[GRAPHSTL_LIVE]`

## 3. Darwix AI internship (Q3, Q14)

- [ ] 🔴 `[DARWIX_DATES]`: start and end month/year
- [ ] 🔴 `[DARWIX_IMPACT_1]`, `[DARWIX_IMPACT_2]`: 2–3 impact bullets, with numbers where possible
- [ ] 🟡 `[DARWIX_ON_RESUME]`: should the resume be updated to include Darwix?
      _Change since Phase 0: Darwix is now shown (role, org, "Conversational AI for the BFSI sector") because both the brief and the vision doc state it as fact. Only dates and impact stay hidden. See DECISIONS D-024._

## 4. Writing & research (Q4)

- [ ] 🔴 `[ARTICLE_LIST]`: every article or paper: title, link or PDF, date, venue, abstract, type (BLOG / RESEARCH / TUTORIAL)
- [ ] ⚪ For papers: authors, DOI, BibTeX
      _Hidden until there's at least one entry: the Writing section and its nav item, the Record discipline's proof, Recruiter Mode's Writing block, `/writing/[slug]` pages and RSS items. `/rss.xml` serves a valid empty feed._
- [ ] ⚪ When Writing goes live, re-run `npm run posters` so the library poster is rendered from the current world (it is kept from before R1 while the section is hidden).

## 5. Other projects (Q5)

- [ ] ⚪ `[OTHER_PROJECTS]`: more projects (name, one line, stack, link). Candidates in your public repos: **ConvoInsight** and **stock-market-analysis**. Want either shown on Work?

## 8. Competitive programming (Q8)

- [x] ✅ "200+ problems": the live LeetCode API returns **305 solved** (74 / 177 / 54) and rating **1961** (top 3.25%, 15 rated contests). The site shows the live figures.
- [ ] ⚪ `[EXTRA_PLATFORMS]`: add GeeksforGeeks / CodeChef / others?

## 9. Location (Q9)

- [ ] ⚪ `[CITY]`: city for the bottom bar. **Default in use:** "IST hh:mm · India" in the bottom bar; "India · IST" in the About facts.

## 10. Photo (Q10)

- [ ] ⚪ `[PHOTO_DECISION]`: include a photo (dithered treatment) or stay photo-free. **Default in use:** photo-free.

## 11. Accounts & infra (Q11, Q15)

- [x] ✅ Domain: `siddhanthsethi.com`
- [x] ✅ Repo: `github.com/siddhanth-sethi/waypoint-portfolio` (private), Vercel connected
- [ ] 🟡 Vercel env vars: set `NEXT_PUBLIC_SITE_URL=https://siddhanthsethi.com` (see `.env.example`)
- [x] ✅ Resend, `CONTACT_TO_EMAIL` and `GITHUB_TOKEN` are no longer needed: the commission form and the GitHub stats were removed in R1 (D-061). Remove them from Vercel if you added them.
- [ ] ⚪ **Vercel Analytics + Speed Insights (Phase 6):** the site already loads them on Vercel builds; turn both on in the Vercel project dashboard (Analytics and Speed Insights tabs) for data to appear. Both are cookieless.

## 12. Sound (Q12)

- [ ] ⚪ `[AUDIO_SOURCE]`: supply ambient audio + UI ticks, or approve suggested CC0 sources. **Default in use:** no sound toggle until audio exists.

## 14. Dates & tenures (Q14)

- [ ] 🟡 `[TECHUGO_DATES]`: Techugo UI/UX Trainee start/end
- [ ] 🟡 `[CODE_VP_TENURE]`: VP, CODE (IIIT Agartala)
- [ ] 🟡 `[DCC_TENURE]`: Design Team Lead, DCC (NIT Agartala)
- [ ] 🟡 `[ECELL_TENURE]`: Core Team, E-Cell (NIT Agartala)
- [ ] ⚪ `[CERT_DATES]`: dates for the three certifications
      _Undated roles and positions show no date (About, Recruiter Mode, /resume)._

## 15. Assets & proofs

- [ ] 🟡 `[RESUME_PUBLIC_PDF]`: a resume PDF **without the phone number**. Until then, "Download PDF" is hidden, and Recruiter Mode's resume button opens `/resume` (print-to-PDF ready).
- [ ] ⚪ Confirm the proof links (taken from the resume's hyperlinks, matched by position). The three certificates are now linked on the site:
  - Techugo proof (not linked yet): `https://drive.google.com/file/d/1ZXrMxWHU30r0pN6GFc5akfxhYSkWcuJR/view`
  - Cisco, Data Analytics Essentials: `…1FmSO6kKFkt1RUt018fulLtYQsHKR6Ofv…`
  - JPMorgan Chase, Software Engineering Virtual Experience: `…1N7FjSyJYpGzh30IKRogeFL202-ck7kGV…`
  - Microsoft Azure Cloud Career Boost Challenge: `…11IwQh9sSWQrdHO2se2QvOhpCZApR5v5k…`
- [ ] ⚪ Certificate name: the PDF says "Data Analytics Essential", the brief says "Essential**s**". The site uses "Essentials". Confirm.
