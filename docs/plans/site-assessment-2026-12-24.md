# Site assessment, December 24, 2026

<!-- docs-check: history -->

A repeat of the [first assessment](site-assessment-2026-12.md) after phases 1
to 4 of the [improvement roadmap](improvement-roadmap.md), at `f7ada3d`, the
commit live on the site. Tracking issue: [#425](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/425).

## Summary

**Overall: A-, up from B+.** The three problems at the top of the last
assessment are fixed: the case studies are one tap from Home, phones are fast,
and CI opens the pages. What remains is mostly the owner's: new writing, 2027
goals and three settings.

1. **2027 goals are due January 1.** Four of the five 2026 goals are complete, and the Learning page calls them its goals "for 2026" (#411).
2. **Nothing is being measured yet.** The visit counter is built, but its account code is empty (#413).
3. **The browser check can be ignored.** It runs on every pull request, but isn't required (#443).

## Report card

| Category | Dec 23 | Dec 24 | In one line |
|---|---|---|---|
| Design | A- | **A-** | Still distinctive and consistent; long pages of similar cards remain |
| Code quality | A- | **A** | The V2ME crash is fixed and the content code has tests |
| Repo and process | B+ | **A-** | Hooks and a browser check added; the browser check isn't required |
| Features | B+ | **B+** | Play no longer costs every visitor; outside links are still unwatched |
| UX and accessibility | B | **A-** | Clean scan, and a clear first screen on phones |
| Content | B | **B+** | Proof is up front; no new writing since March |
| Site (speed and discoverability) | C+ | **B+** | Fast and findable; not measured, and Release Notes is still heavy |

Same scale as last time. The grades are a judgment, made by the same agent
that did much of the work, so weigh the numbers more.

## Targets

| Measure | Dec 23 | Dec 24 | Target | Met |
|---|---|---|---|---|
| Mobile Lighthouse, live Home | 64 | 90 and 96 (two runs) | 85 | Yes |
| Mobile Lighthouse, live Projects | 72 | 97 | 85 | Yes |
| Blocking time, live Home | 2.2 s | 0.15 and 0.18 s | none set | n/a |
| Taps from Home to a Salesforce case study | No link | 1 | 1 | Yes |
| Main button on a phone | 1031px down | 380px down | First screen | Yes |
| Accessibility scan | Contrast and target-size failures | 0 findings in 80 views | 0 | Yes |
| Page types opened in CI | 0 | 14 | Every type | Yes |
| Release Notes HTML | 616 KB | 613 KB | Under 250 KB | No |
| Newest post | March 1, 2026 | March 1, 2026 | One new post | No |

## Remaining gaps

| Gap | Evidence | Issue |
|---|---|---|
| 2027 goals | Only the 1,000 Trailhead badges goal is open; it targets 2026-Q4 | #411 |
| No visit data | `GOATCOUNTER_CODE` in `lib/visitCounter.ts` is empty | #413 |
| Browser check not required | `sandbox` requires only `Build, lint and test`; `main` requires no checks | #443 |
| Two advisories in build tooling | `npm audit`: `domutils` (high), `semver` (moderate). #428 is open for `domutils` | #431 |
| Outside links and figures unwatched | No scheduled check | #421 |
| Writing has stalled | Seven posts, the newest March 1; "Ten Years" still opens with "15 years" | #422 |
| Release Notes is heavy | 613 KB of HTML, 4,498 elements, a 16,633px phone page | #424 |
| A padlock on an open page | V2ME in the header, phone menu and tiles; About says anyone can open it. **Fixed December 25:** the sign-in rule existed but the domain bypassed Cloudflare; it's now on | #444 |
| Small copy mismatches | Job title in the Xanga sidebar, "200 engineers" and the CI/CD line on About | #445 |

## How this was measured

- **Checks:** build, lint, 930 unit tests, `docs:check` and `projects:check` pass.
- **Browser sweep:** `npm run site:audit`, 80 views of 14 pages: no axe findings, script errors or sideways scrolling. The dark phone, light desktop and Xanga desktop first screens were looked at.
- **Keyboard:** up to 60 Tab presses on eight pages: the skip link came first and no stop lacked an outline or shadow. Whether each one is easy to see was not judged.
- **Live site:** status codes, `sitemap.xml` (43 pages), `robots.txt`, and three Lighthouse mobile runs.
- **Reading:** Home, About and three project pages.

**Limits**

- One Home run scored 96 for accessibility, on link contrast. The other scored 100 and the sweep found nothing. The color it caught looks like a link still fading in, but that was not confirmed.
- Lighthouse on the built copy (62 to 74) is left out: the local server sends files uncompressed, so load times aren't comparable. Its blocking time was 70 to 200 ms.
- Lighthouse versions may differ between the two assessments, and there were only one or two live runs per page.
- Project figures and other outside services were blocked, so whether each figure still loads was not checked.
- Not covered: Safari, Firefox, a real phone, a screen reader, test coverage, and Disco, dress-up and the opened holiday card.
