# Improvement roadmap

<!-- docs-check: ignore public/screenshots/ -->

Status: **in progress**: phases 2 to 4 are done, phase 1 waits on the owner,
phase 5 is next, phase 6 is last. From the [December 2026 assessment](site-assessment-2026-12.md);
[repeated on December 24](site-assessment-2026-12-24.md) (B+ to A-). Tracking issue with
checkboxes: [#425](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/425). Each issue holds its own evidence, fix and "done when" list.

## Decisions needed first

| Decision | Recommendation | Issue |
|---|---|---|
| Require CI checks on `sandbox` (repository setting) | **Decided:** yes, the `Build, lint and test` check | [#409](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/409) |
| How to measure visits | **Decided:** GoatCounter (no cookies, totals only) plus Search Console | [#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) |
| Take Projects out of VIP + Beta | Yes: it is already public | [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414) |
| 2027 goals; when the holiday card and Winter season end | Swap goals on January 1. **Decided:** the card and Winter stay through January 31 | [#411](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/411) |
| Full posts on this site, or summaries | Full posts here, with Medium as the copy | [#422](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/422) |

## Stack rank

**WSJF = (value + urgency + risk) ÷ size.** Higher goes first. Each part uses
the scale 1, 2, 3, 5, 8, 13.

- **Value:** what a visitor or the owner gains.
- **Urgency:** what waiting costs.
- **Risk:** risk removed, or later work made possible.
- **Size:** effort. **S** is under about 40 changed lines, **M** 40–200, **L** over 200 (the parking-lot scale).

| Rank | Issue | Item | Value | Urgency | Risk | Size | WSJF | Effort | Phase |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [#409](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/409) | Enforce the CI checks: the sandbox and main rulesets require none | 2 | 5 | 13 | 1 | **20.0** | S (owner setting) | 1 |
| 2 | [#410](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/410) | Add sitemap.xml and robots.txt | 8 | 5 | 3 | 1 | **16.0** | S | 1 |
| 3 | [#408](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/408) † | Dependency updates (Next.js, sanitize-html and three more) | 1 | 5 | 5 | 1 | **11.0** | S | 1 |
| 4 | [#411](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/411) | Year-end rollover: goals, holiday card and Winter season are about to go stale | 5 | 13 | 2 | 2 | **10.0** | S–M | 1 |
| 5 | [#412](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/412) | V2ME: a malformed plan file crashes the page for good, and the reset button does not fix it | 5 | 5 | 8 | 2 | **9.0** | S | 1 |
| 6 | [#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) | Decide how to measure visits: today no change can be shown to work | 5 | 5 | 8 | 2 | **9.0** | S after the decision | 1 |
| 7 | [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414) | Open Projects to everyone and feature the Salesforce case studies on Home | 13 | 5 | 5 | 3 | **7.7** | M | 2 |
| 8 | [#415](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/415) | Fix the remaining WCAG AA failures: light-theme orange text and small targets | 5 | 3 | 3 | 2 | **5.5** | S | 2 |
| 9 | [#375](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/375) † | Turn off connectors and skills not needed for coding | 1 | 1 | 3 | 1 | **5.0** | S (owner setting) | 1 |
| 10 | [#416](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/416) | Home hero: put the pitch, proof and call to action on a phone's first screen | 8 | 3 | 3 | 3 | **4.7** | M | 2 |
| 11 | [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) | Agent tooling: hooks for the hard rules, a site-audit skill and a content reviewer | 2 | 3 | 8 | 3 | **4.3** | M | 3 |
| 12 | [#418](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/418) | Unit-test the content side: models, loaders and the Markdown sanitizer | 2 | 3 | 8 | 3 | **4.3** | M | 3 |
| 13 | [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419) | CI: browser smoke test, axe scan and page-weight budget | 3 | 5 | 13 | 5 | **4.2** | L | 3 |
| 14 | [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) | Performance: the star field causes most of the main-thread work in the default theme | 8 | 3 | 8 | 5 | **3.8** | M–L | 4 |
| 15 | [#421](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/421) | Scheduled check for dead links and missing publisher figures | 3 | 2 | 5 | 3 | **3.3** | M | 5 |
| 16 | [#372](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/372) † | Delete the unused `public/screenshots/` folder (7.6 MB) | 1 | 1 | 1 | 1 | **3.0** | S | 1 |
| 17 | [#422](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/422) | Restart the writing: nine months without a new post | 8 | 3 | 3 | 5 | **2.8** | L (owner writing) | 5 |
| 18 | [#373](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/373) † | Slim AGENTS.md | 1 | 2 | 5 | 3 | **2.7** | L | 3 |
| 19 | [#405](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/405) † | Winter Disco drops to about 6fps with an accessory on | 3 | 3 | 2 | 3 | **2.7** | M | 4 |
| 20 | [#423](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/423) | Load Disco, dress-up and Xanga code only when they are used | 5 | 2 | 5 | 5 | **2.4** | L | 4 |
| 21 | [#424](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/424) | Release Notes: make the heaviest page lighter | 3 | 2 | 2 | 3 | **2.3** | M | 5 |
| 22 | [#109](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/109) † | TypeScript 6 → 7 (blocked upstream) | 1 | 1 | 3 | 3 | **1.7** | M | 5 |
| 23 | [#401](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/401) † | Share one Bulb drawing | 1 | 1 | 1 | 2 | **1.5** | S | 5 |

† Already open before this assessment; ranked here so there is one list.
Scores are estimates. Change a number if you disagree and the order follows.

## Phases

Phases follow the ranking, except where an item needs another first. One issue
per session and pull request unless noted, as `AGENTS.md` asks.

### Phase 1: Quick wins and guardrails

**Goal:** Close the cheap risks and the one hard deadline (January 1).

| Order | Issue | Item | WSJF | Do after | Status |
|---|---|---|---|---|---|
| 1 | [#409](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/409) | Enforce the CI checks: the sandbox and main rulesets require none | 20.0 | — | Done |
| 2 | [#410](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/410) | Add sitemap.xml and robots.txt | 16.0 | — | Done, PR #426 |
| 3 | [#408](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/408) | Dependency updates (Next.js, sanitize-html and three more) | 11.0 | — | Done |
| 4 | [#411](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/411) | Year-end rollover: goals, holiday card and Winter season are about to go stale | 10.0 | — | Holidays run through January 31, 2027, with a reminder; 2027 goals need the owner |
| 5 | [#412](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/412) | V2ME: a malformed plan file crashes the page for good, and the reset button does not fix it | 9.0 | — | Done, PR #426 |
| 6 | [#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) | Decide how to measure visits: today no change can be shown to work | 9.0 | — | GoatCounter built in; starts once the account code is set |
| 7 | [#375](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/375) | Turn off connectors and skills not needed for coding | 5.0 | — | Owner setting |
| 8 | [#372](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/372) | Delete the unused `public/screenshots/` folder (7.6 MB) | 3.0 | — | Done |

**Done when:** CI is enforced, the V2ME bug is fixed, search engines have a sitemap, nothing on the site is out of date, and the measurement decision is made.

### Phase 2: First impression

**Goal:** Make the first visit count: who you are, proof, and a way to the work.

| Order | Issue | Item | WSJF | Do after | Status |
|---|---|---|---|---|---|
| 1 | [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414) | Open Projects to everyone and feature the Salesforce case studies on Home | 7.7 | [#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) | Done |
| 2 | [#415](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/415) | Fix the remaining WCAG AA failures: light-theme orange text and small targets | 5.5 | — | Done |
| 3 | [#416](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/416) | Home hero: put the pitch, proof and call to action on a phone's first screen | 4.7 | [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414) | Done |

**Done when:** A phone visitor sees the pitch and a button on the first screen and reaches a Salesforce case study in one tap. No accessibility failures in the automated scan.

### Phase 3: Safety net and agent tooling

**Goal:** Make quality automatic before changing anything risky.

| Order | Issue | Item | WSJF | Do after | Status |
|---|---|---|---|---|---|
| 1 | [#418](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/418) | Unit-test the content side: models, loaders and the Markdown sanitizer | 4.3 | [#412](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/412) | Done |
| 2 | [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419) | CI: browser smoke test, axe scan and page-weight budget | 4.2 | [#409](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/409), [#415](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/415) | Done |
| 3 | [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) | Agent tooling: hooks for the hard rules, a site-audit skill and a content reviewer | 4.3 | [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419) | Done |
| 4 | [#373](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/373) | Slim AGENTS.md | 2.7 | [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) | Done |

**Done when:** CI catches a crash, a contrast failure or a page-weight jump. Agents are stopped from breaking the hard rules, not just told about them.

### Phase 4: Speed

**Goal:** Make the default theme fast, with the phase 3 budget holding the gains.

| Order | Issue | Item | WSJF | Do after | Status |
|---|---|---|---|---|---|
| 1 | [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) | Performance: the star field causes most of the main-thread work in the default theme | 3.8 | [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419) | Done |
| 2 | [#405](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/405) | Winter Disco drops to about 6fps with an accessory on | 2.7 | [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) | Done |
| 3 | [#423](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/423) | Load Disco, dress-up and Xanga code only when they are used | 2.4 | [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419), [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) | Done |

**Done when:** Style work on Home is close to a build with no stars. Party and Xanga code loads only when used.

### Phase 5: Content and upkeep

**Goal:** Keep it fresh with little effort.

| Order | Issue | Item | WSJF | Do after |
|---|---|---|---|---|
| 1 | [#421](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/421) | Scheduled check for dead links and missing publisher figures (built: `link-check.yml`) | 3.3 | [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) |
| 2 | [#422](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/422) | Restart the writing: nine months without a new post | 2.8 | [#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) |
| 3 | [#424](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/424) | Release Notes: make the heaviest page lighter (done: 613 to 227 KB) | 2.3 | [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) |
| 4 | [#109](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/109) | TypeScript 6 → 7 (blocked upstream) | 1.7 | — |
| 5 | [#401](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/401) | Share one Bulb drawing (done) | 1.5 | — |

**Added by the December 24 assessment:**

| Issue | Item | Value | Urgency | Risk | Size | WSJF |
|---|---|---|---|---|---|---|
| [#443](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/443) | Require the browser check (owner setting) | 1 | 3 | 8 | 1 | 12.0 |
| [#431](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/431) | Update `domutils` and `semver` (done) | 1 | 3 | 3 | 1 | 7.0 |
| [#445](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/445) | Small copy mismatches on About and in the Xanga profile (done) | 3 | 2 | 1 | 1 | 6.0 |
| [#444](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/444) | V2ME's padlock on an open page (done: the page is now locked) | 3 | 1 | 1 | 1 | 5.0 |

**Done when:** Dead links are reported by themselves, new writing is live, and Release Notes stays light as it grows.

### Phase 6: Link review by hand

**Goal:** Settle the links only a person can check. Last on purpose (owner's call, December 24).

| Order | Issue | Item | Do after |
|---|---|---|---|
| 1 | [#450](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/450) | Open the 18 links whose sites refuse scripts, with the `link-review` skill | Phase 5 |
| 2 | [#449](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/449) | Run the link check again and close its issue | [#450](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/450) |

Until then the weekly check keeps listing these links as due; that is expected.

**Done when:** Every link works or was confirmed by hand, and the link check has no open issue.

### Why the order differs from the ranking

- **[#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419) (rank 13) goes before [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) (rank 11):** the audit skill reuses the browser job's code.
- **[#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420) waits for [#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419):** without a budget, speed gains fade unnoticed.
- **[#416](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/416) waits for [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414):** the main button should lead to Projects, so its status has to be settled.
- **[#413](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/413) comes before [#414](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/414) and [#416](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/416):** otherwise there is no "before" to compare with. If the decision drags on, don't hold up phase 2 for it.
- **[#372](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/372) and [#375](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/375) are in phase 1 despite low scores:** each needs only a yes from the owner.

## New automation

All in [#417](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/417) unless noted. All of it is built.

| Kind | Name | What it does | Why |
|---|---|---|---|
| Hook | Generated-file guard | Refuses hand edits to generated files and names the right command | The rule exists only as prose |
| Hook | Push guard | Refuses a push straight to `main` | Stops the mistake before it leaves the machine |
| Hook | Lint on edit | Lints each file as an agent saves it | Finds problems before CI |
| Script | `site:audit` | Repeats this assessment's browser sweep | It took one-off scripts this time |
| Skill | `site-audit` | Runs the script, grades the site, logs issues | Makes the next assessment comparable |
| Skill | `perf-review` | How to compare speed fairly | Two early theories about the stars were wrong until tested |
| Script | `site:perf` | Compares two builds with repeated, alternating runs | Single timings vary more than 2x |
| Agent | `content-reviewer` | Checks claims, dates and stale copy; read-only | Code and UX have reviewers, content has none |
| CI job | Browser smoke, axe, page weight ([#419](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/419)) | Opens real pages on every pull request | CI never opens a page today |
| Scheduled | Link and figure check ([#421](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/421)) | Weekly, reports to one issue | Outside links fail silently |
| Check | Review-after dates ([#411](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/411)) | Warns when dated content expires | Nothing flags the new year |

## Targets

Checked again on December 24: [results](site-assessment-2026-12-24.md#targets).

| Measure | At the start | Target | Phase |
|---|---|---|---|
| Taps from Home to a Salesforce case study | No link from the page itself | 1 | 2 |
| Primary button on a phone (375×740) | 1031px down | On the first screen | 2 |
| Accessibility scan, 15 routes × 3 themes | Contrast and target-size failures | 0 WCAG AA violations | 2 |
| Pages opened in CI | 0 | Every route type | 3 |
| Mobile Lighthouse performance (lab) | 64 live Home, 72 live Projects | 85 or more | 4 |
| Style work on Home at 4x slowdown | 2.1–7.2 s (level with a no-stars build since [#420](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/420)) | Within 25% of a no-stars build | 4 |
| Release Notes HTML | 616 KB (227 KB since #424) | Under 250 KB | 5 |
| Newest blog post | March 1, 2026 | One new post | 5 |

## Considered and left out

- **Smaller profile photo and badge images:** about 65 KB on Home and no layout shift; fold into phase 4 if convenient.
- **Copying publisher figures into the repo:** they are credited embeds by design, and copying raises rights questions. [#421](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/421) watches them.
- **Moving off GitHub Pages for security headers:** `SECURITY.md` explains the limit, and there are no logins to protect.
- **More refactoring:** the December refactor is finished and the code grades well.

## Keeping this current

When an issue closes, tick it in [#425](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/425). Rescore only when something
changes the order. After phase 4, repeat the assessment as a new dated file, so
the grades can be compared.
