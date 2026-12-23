# Site assessment, December 2026

<!-- docs-check: history -->

What was reviewed: the site, repository, code, UX, content, design and
features, at `e9fdc7d` (`sandbox` and `main` were identical) on 2026-12-23.
What to do about it: [improvement-roadmap.md](improvement-roadmap.md).
Tracking issue: [#425](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/425).

## Summary

**Overall: B+.** The engineering and design are well above what a personal
site needs. The site's main job, showing a visitor what you have done, gets
less from it than it should.

1. **Your best work is hard to find.** Home never links to Projects and says it
   is limited to a VIP list, but all 26 case studies are public. No Salesforce
   case study appears on Home.
2. **The default theme is slow on phones.** The 840-star sky causes most of the
   main-thread work. Mobile Lighthouse performance is 64 on the live Home page and
   72 on Projects (56–63 on the built copy).
3. **The safety net has gaps.** CI checks are not enforced on `sandbox`, nothing
   opens a browser in CI, and the content code has no tests. One confirmed bug
   got through: a malformed V2ME plan crashes that page for good.

## Report card

| Category | Grade | In one line |
|---|---|---|
| Design | **A-** | Distinctive, consistent, three complete themes |
| Code quality | **A-** | Clean layers, strict types, very little debt; one validation gap |
| Repo and process | **B+** | Excellent docs and pipeline; the gates are not enforced or browser-tested |
| Features | **B+** | Inventive and polished, but weighted toward play over portfolio |
| UX and accessibility | **B** | Strong basics; weak first screen and path to the work |
| Content | **B** | Excellent case studies; weak headline, no new post since March |
| Site (speed and discoverability) | **C+** | Stable layout and good metadata; slow main thread, no sitemap |

Scale: **A** better than a strong professional site, little to do. **B** solid,
with clear gaps. **C** works, but holds the site back. **D** needs rework. The
grades are a judgment; the numbers under each are measured.

## Site: C+

**Strengths**

- No layout shift (CLS about 0) on the four pages tested, and no page scrolls sideways in any theme at 1280 or 375px.
- Every page has its own title, description, canonical URL and share image; posts and projects have structured data.
- Security is thoughtful for a static host: a content security policy, sanitized Markdown, validated Share links.

**Gaps**

| Finding | Evidence | Issue |
|---|---|---|
| Slow main thread on phones | Blocking time 1.4–2.9 s, LCP 3.9–4.4 s. Hiding the stars cuts style work on Home from 2.1–7.2 s to 0.3–0.5 s | #420 |
| Everyone downloads party and Xanga code | No dynamic imports; one shared chunk is 71% unused on Home | #423 |
| No sitemap or robots file | Both return 404 on the live site; 43 indexable routes | #410 |
| No measurement | No analytics or search data to judge changes by | #413 |
| Release Notes is very heavy | 616 KB of HTML, 5,099 elements | #424 |

| Page (Lighthouse mobile, lab) | Performance | Accessibility | LCP | Blocking time | Transfer |
|---|---|---|---|---|---|
| Home | 59 | 100 | 4.1 s | 1.8 s | 595 KB |
| Projects | 58 | 100 | 4.4 s | 1.6 s | 847 KB |
| Release Notes | 56 | 93 | 4.3 s | 2.9 s | 652 KB |
| Salesforce Health Insights | 63 | 100 | 3.9 s | 1.4 s | 478 KB |
| **Live** Home | 64 | 100 | 3.3 s | 2.2 s | 597 KB |
| **Live** Projects | 72 | 100 | 3.5 s | 0.8 s | 850 KB |

Unmarked rows are the built copy served locally. The live server answers in
about 50 ms, so the delay is in the page, not the hosting.

## Repo and process: B+

**Strengths**

- Build, lint, 864 unit tests, docs check and project check all pass. The build takes about 23 seconds.
- Actions are pinned to commit hashes, Dependabot is well configured, and every ignored upgrade has an issue.
- Documentation is rare in its quality: one home per fact, a script that catches stale paths, and a finished 245-row refactoring register.

**Gaps**

| Finding | Evidence | Issue |
|---|---|---|
| "Required" checks are not required | The `sandbox` ruleset only blocks deletion and force-push | #409 |
| CI never opens a page | Build, lint, unit tests and docs check only | #419 |
| Agent rules rely on memory | No hooks; reviewers cannot open a browser; nobody reviews content | #417 |
| Two advisories in build tooling | `npm audit`: `domutils` (high), `semver` (moderate), both indirect. They process your own content at build time, so exposure is low. Merge #408, then check again | #408 |
| `AGENTS.md` is 23.6 KB, loaded every session | Already logged | #373 |

## Code quality: A-

**Strengths**

- Clear layers (data, loaders, models, components), with the boundaries enforced by lint.
- Strict TypeScript; no `any`, `@ts-ignore` or leftover TODOs in site code.
- No component over 625 lines, and the longest are drawings. Comments explain why.
- Failure is planned for: blocked storage, dead feeds and party crashes all degrade politely.

**Gaps**

| Finding | Evidence | Issue |
|---|---|---|
| V2ME accepts broken plans | `normalizeV2Me` checks lists but not their items. A `null` item crashes the page on every later visit, and the reset button does not clear it (reproduced) | #412 |
| Tests cover the playful half | Share, stars, Disco and greetings are tested; `markdown`, `projectModel`, `v2meModel`, `dates` and the loaders are not | #418 |

## UX and accessibility: B

**Strengths**

- One pattern per job: filters, accordions, jump bars and cards behave the same everywhere.
- Dark mode has no accessibility violations on 14 of the 15 routes scanned.
- Skip link, single `h1`, announced theme changes, reduced-motion support and useful empty and error states.

**Gaps**

| Finding | Evidence | Issue |
|---|---|---|
| Phone first screen has no action | At 375×740 "Get in touch" starts at 1031px and "My work" at 1633px | #416 |
| No path from Home to the case studies | 0 links to `/projects/`; the copy says access is limited | #414 |
| Light-theme orange text is too faint | 2.59:1 on 6 of 15 routes; the right token already exists | #415 |
| Very small targets | Release Notes week buttons are 5–6px wide on a phone; Xanga links 14px tall | #415 |

## Content: B

**Strengths**

- Project pages are the best thing on the site: problem, role, results and archived sources, with honest limits.
- Page intros are specific, because they follow a written rubric.
- Contact copy is warm and direct.

**Gaps**

| Finding | Evidence | Issue |
|---|---|---|
| The pitch has no proof | The Home bio lists areas; results like "67% of attrition cases caught vs. 7%" sit two clicks away | #416, #414 |
| Coursework stands in for career work | Home features three deep learning class projects and no Salesforce product | #414 |
| Writing has stalled | Newest post March 1, 2026; seven short summaries that send readers to Medium | #422 |
| Dated content is about to expire | "2026 goals", the 2026 holiday card, the Winter default | #411 |
| About explains a gate that is not on | Cloudflare Access steps for pages anyone can open | #414 |
| Small mismatch | "My Background: Ten Years…" opens with "Over the last 15 years" | #422 |

## Design: A-

**Strengths**

- A recognizable identity: night sky, orange and teal, monospace labels, `⟩` titles.
- Real design tokens, so three very different themes stay coherent.
- The hand-drawn illustration style is original and has a written spec.

**Gaps**

- Long pages of similar outlined cards make it hard to tell what matters most. Projects gives a flagship product and a class assignment similar weight (#414 starts on this).
- Body text on Home is loosely spaced, which pushes content down on phones (#416).
- Orange is both a decoration and a text color, which causes the contrast failures (#415).

## Features: B+

**Strengths**

- Share links, V2ME, the project timeline and Release Notes are well-built working features.
- Xanga, Disco and the holiday card are memorable, and fail safely.

**Gaps**

- **Balance.** By a rough count from titles, about 91 of December's 203 pull requests went to Disco, dress-up and holiday features and about 11 to content. That is a fair choice for a hobby site; it is a cost if the goal is professional (#422).
- **Everyone pays for play.** The star field and party code load for people who never use them (#420, #423).
- **Outside dependencies are unwatched.** 16 figures on 4 project pages load from publishers' servers (#421).
- Winter Disco slows down once the photo is dressed up (#405, already logged).

## How this was measured

- **Checks:** `npm run build`, `lint`, `test`, `docs:check`, `projects:check`, `npm audit`, and test coverage from the Node test runner.
- **Browser sweep:** the built site, 15 routes × 3 themes × 2 widths (90 views) in Chromium with axe (WCAG 2.2 AA and best practices), overflow, target sizes, console errors and screenshots. Reduced motion was on.
- **Speed:** Lighthouse mobile, one run per page, plus repeated A/B runs of Home at 4x CPU slowdown.
- **Live site:** `thomaslbohn.com` serves the same Home markup as the build tested here; status codes, headers and two Lighthouse runs were checked. `/projects/` and `/v2me/` open without signing in.
- **Bug:** V2ME uploads of four malformed plans, then reload and reset.

**Limits**

- The browser sweep ran on the built copy. Live checks were lighter, with one Lighthouse run per page. The redirect from `http://` to `https://` could not be tested from here, and there is no data on real visitors' speed.
- Timings come from a shared container without a graphics card and varied by more than 2x between runs. Trust the comparisons more than the absolute numbers.
- No screen reader, real phone or visitor testing. axe finds only part of all accessibility problems.
- Disco, dress-up and the opened holiday card were not re-reviewed; their own specs and issues cover them.
- Outside services were blocked, so SoundCloud, weather, podcasts and publisher figures showed their fallbacks.
