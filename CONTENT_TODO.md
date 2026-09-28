# CONTENT_TODO.md

Everything Siddhanth still needs to supply or confirm. Each item has the placeholder token used in `/content`. Per `DECISIONS.md` D-001, a placeholder is never rendered: the field, card or section it belongs to stays hidden until the real value replaces it.

**Legend:** 🔴 blocking for a section (it stays hidden without it) · 🟡 important (a visible gap) · ⚪ nice to have · ✅ resolved

---

## 1. Links & profiles (brief §19 Q1)

- [x] ✅ GitHub: `https://github.com/siddhanth-sethi` (confirmed by Siddhanth)
- [x] ✅ LinkedIn: `https://www.linkedin.com/in/siddhanthsethi1105/` (confirmed by Siddhanth)
- [x] ✅ LeetCode: `https://leetcode.com/u/sid_1105/` (from resume hyperlink)
- [x] ✅ Codeforces: **removed from the site entirely** (Siddhanth, 2026-09-28; see DECISIONS D-012)
- [ ] ⚪ `[X_URL]`: X / Twitter profile, if any (omitted from the link row if none)
- [ ] ⚪ `[BLOG_PLATFORM_URL]`: Medium / Hashnode / dev.to profile, if any

## 2. Flagship projects (Q2)

**LogStream**

- [ ] 🟡 `[LOGSTREAM_REPO]`: GitHub repo URL
- [ ] ⚪ `[LOGSTREAM_LIVE]`: live demo URL (hidden if none)
- [ ] 🟡 `[LOGSTREAM_METRIC_THROUGHPUT]`: measured ingest throughput (logs/s) and test setup
- [ ] 🟡 `[LOGSTREAM_METRIC_LATENCY]`: measured end-to-end latency (ingest → dashboard), p50/p95
- [ ] 🟡 `[LOGSTREAM_METRIC_3]`: one more real number (e.g. batch size, DLQ recovery, test count)
- [ ] ⚪ `[LOGSTREAM_MEDIA]`: screenshots or a screen recording of the real dashboard
- [ ] ⚪ `[LOGSTREAM_YEAR]`: year built, and status (SHIPPED / IN PROGRESS)

**GraphSTL**

- [ ] 🟡 `[GRAPHSTL_REPO]`: GitHub repo URL
- [ ] 🟡 `[GRAPHSTL_TS_PART]`: what the TypeScript part is (visualizer? bindings? docs site?)
- [ ] 🟡 `[GRAPHSTL_API]`: real public API (namespace, `Graph` template params, function signatures) so the simulation's code panel matches the repo exactly. A repo link is enough; I'll read it.
- [ ] 🟡 `[GRAPHSTL_ALGOS_FULL]`: the other 5 of the 12 algorithms (7 are named on the resume)
- [ ] ⚪ `[GRAPHSTL_LIVE]`: docs / demo URL, if any
- [ ] ⚪ `[GRAPHSTL_YEAR]`: year, and status

**Case studies (`/work/[slug]`)**

- [ ] ⚪ `[CASE_STUDY_DECISIONS]`: the real trade-offs (Redis List vs Streams, batch size vs latency, why ClickHouse, …) in your words, or bullet notes I can shape

## 3. Darwix AI internship (Q3, Q14)

- [ ] 🔴 `[DARWIX_DATES]`: start and end month/year
- [ ] 🔴 `[DARWIX_SCOPE]`: what you owned (product areas, team)
- [ ] 🔴 `[DARWIX_IMPACT_1]`, `[DARWIX_IMPACT_2]`, `[DARWIX_IMPACT_3]`: 2–3 impact bullets, with numbers where possible
- [ ] 🟡 `[DARWIX_ON_RESUME]`: should the resume PDF be updated to include Darwix?
      _Until the dates arrive, Darwix is hidden from the Journey Log and Recruiter Mode, and the DIRECTION attunement cites only E-Cell._

## 4. Writing & research (Q4)

- [ ] 🔴 `[ARTICLE_LIST]`: every article or paper: `[ARTICLE_TITLE]`, `[ARTICLE_URL]` or PDF, `[ARTICLE_DATE]`, `[ARTICLE_VENUE]`, `[ARTICLE_ABSTRACT]`, type (BLOG / RESEARCH / TUTORIAL)
- [ ] ⚪ For papers: authors, DOI, BibTeX
      _The Archive section, the RECORD attunement's evidence, Recruiter Mode's "Writing (top 3)" and `/rss.xml` stay hidden until there is at least one entry._

## 5. Side quests (Q5)

- [ ] ⚪ `[SIDE_QUESTS]`: other projects (name, one line, stack, link). The grid is hidden if there are none.

## 6. Teaching (Q6)

- [ ] 🟡 `[TEACHING_SESSIONS]`: sessions or workshops run as VP of CODE / DCC Design Lead (topic, date, audience)
- [ ] ⚪ `[TEACHING_COUNT_SESSIONS]`, `[TEACHING_COUNT_STUDENTS]`: real counters (omitted if unknown)
- [ ] ⚪ `[TEACHING_MATERIALS]`: slides / recordings links
- [ ] ⚪ `[TEACHING_APPROACH]`: approve or edit "01 Intuition before syntax · 02 Build it live · 03 Leave something reusable"
      _Training Grounds shows only verified roles until sessions are supplied._

## 7. Freelance / Commissions (Q7)

- [ ] 🟡 `[SERVICES_CONFIRM]`: confirm the service list (Websites & web apps · UI/UX design · Automation · Product consulting?)
- [ ] 🟡 `[COMMISSION_SLOTS]`: current slots/availability line (e.g. "2 this quarter"), or leave it out
- [ ] ⚪ `[PRICE_WEBSITES]`, `[PRICE_UIUX]`, `[PRICE_AUTOMATION]`, `[PRICE_CONSULTING]`: "starting at" prices, or confirm prices stay hidden
- [ ] ⚪ `[SERVICE_TIMELINES]`: typical timelines per service
- [ ] ⚪ `[CAL_COM_URL]`: Cal.com booking link, if wanted
- [ ] ⚪ `[TESTIMONIALS]`: real testimonials only (name, role, quote, permission). The section is hidden if there are none.
- [ ] ⚪ `[PAST_CLIENTS]`: real past clients, if any

## 8. Competitive programming (Q8)

- [ ] 🟡 `[PROBLEMS_200_PLATFORM]`: which platform the "200+ problems" figure is from. The resume sentence ends "…solved 200+ algorithmic problems on ." with the platform missing. (The live LeetCode API will show the real current count either way.)
- [ ] ⚪ `[EXTRA_PLATFORMS]`: add GeeksforGeeks / CodeChef / others?

## 9. Location (Q9)

- [ ] ⚪ `[CITY]`: city for the HUD. **Default in use:** "IST hh:mm · India" in the HUD; "India · IST" in stat blocks.

## 10. Photo (Q10)

- [ ] ⚪ `[PHOTO_DECISION]`: include a photo (it gets a dithered treatment) or stay photo-free. **Default in use:** photo-free.

## 11. Accounts & infra (Q11, Q15)

- [x] ✅ Domain: `siddhanthsethi.com` (Vercel account, connected to GitHub)
- [x] ✅ Vercel account exists and is connected to GitHub.
- [ ] 🟡 `[GIT_REMOTE]`: GitHub repo name to push this project to. Once it is pushed and imported in Vercel, previews deploy on every push. **The Phase 0 hello-world deploy waits on this.**
- [ ] 🟡 `[RESEND_API_KEY]`: for the commission form (and a verified sending domain)
- [ ] 🟡 `[GITHUB_TOKEN]`: fine-grained token, read-only, for the contributions heatmap
- [ ] ⚪ `[SOURCE_PUBLIC]`: will the site's source be public? (controls the "View source ↗" footer link)

## 12. Sound (Q12)

- [ ] ⚪ `[AUDIO_SOURCE]`: supply ambient audio + UI ticks, or approve suggested CC0 sources. **Default in use:** sound feature hidden until audio exists.

## 13. Off-Duty game insights (Q13)

- [ ] 🟡 `[GAME_LINE_HORIZON]`, `[GAME_LINE_GENSHIN]`, `[GAME_LINE_APEX]`, `[GAME_LINE_TLOU]`, `[GAME_LINE_FORTNITE]`: your one-line takeaway for each, or approve the brief's drafts (§10.10)
- [ ] ⚪ `[CURRENTLY_PLAYING]`: optional chip

## 14. Dates & tenures (Q14)

- [ ] 🟡 `[TECHUGO_DATES]`: Techugo UI/UX Trainee start/end
- [ ] 🟡 `[CODE_VP_TENURE]`: VP, CODE (IIIT Agartala)
- [ ] 🟡 `[DCC_TENURE]`: Design Team Lead, DCC (NIT Agartala)
- [ ] 🟡 `[ECELL_TENURE]`: Core Team, E-Cell (NIT Agartala)
- [ ] ⚪ `[CERT_DATES]`: dates for the three certifications
      _Journey Log nodes without dates are ordered by the brief's proposed sequence and show no date label._

## 15. Copy approvals (from the brief)

- [ ] 🟡 `[HERO_HEADLINE]`: pick one of the three headline options in brief §10.01, or edit (**Checkpoint 1**: switch between them live with the 1/2/3 buttons on `/lab/hero`)
- [ ] 🟡 `[DISPLAY_FONT]`: Unbounded / Syne ExtraBold / Space Grotesk Bold (**Checkpoint 1**: switch live on `/lab`; the choice carries over to `/lab/hero`)
- [ ] 🟡 `[ABOUT_STATEMENT]`: approve or refine the §10.02 opening statement
- [ ] ⚪ `[ATTUNEMENT_PASSIVES]`: approve the six one-line passives
- [ ] 🟡 `[MANIFESTO_4_LINES]`: the hero's top-right mono manifesto. **Draft in `content/hero.ts`** (built only from headline option 1): "Scope it like a PM. / Design it like a designer. / Ship it like an engineer. / Then write the manual." Approve or rewrite.

## 16. Assets & proofs

- [ ] 🟡 `[RESUME_PUBLIC_PDF]`: a resume PDF **without the phone number** for `/resume.pdf` (see DECISIONS D-006)
- [ ] ⚪ Confirm these proof links, taken from the resume's hyperlinks and matched by position on the page:
  - Techugo proof: `https://drive.google.com/file/d/1ZXrMxWHU30r0pN6GFc5akfxhYSkWcuJR/view`
  - Cisco, Data Analytics Essentials: `https://drive.google.com/file/d/1FmSO6kKFkt1RUt018fulLtYQsHKR6Ofv/view`
  - JPMorgan Chase, Software Engineering Virtual Experience: `https://drive.google.com/file/d/1N7FjSyJYpGzh30IKRogeFL202-ck7kGV/view`
  - Microsoft Azure Cloud Career Boost Challenge: `https://drive.google.com/file/d/11IwQh9sSWQrdHO2se2QvOhpCZApR5v5k/view`
- [ ] ⚪ Resume says "Data Analytics Essential**s**"? The PDF says "Essential"; the brief says "Essentials". Confirm the exact certificate name.
