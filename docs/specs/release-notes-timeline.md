# Spec: Release Notes timeline (`/releases/`)

Status: **Implemented** (phases 1–4: `npm run releases`, `npm run releases:shots`, `/releases/`) · Written: 2026-12-03 · Owner: Tom Bohn

## 1. Goal

A page that shows how the site has evolved, as a visual timeline of **releases**:
milestones, major features, and the steady stream of improvements and upkeep
between them. It answers three questions for a visitor:

1. **What is this site, and how did it get here?** (eras and milestones)
2. **What changed recently?** (the newest releases, expanded)
3. **How is it built?** (pipeline diagrams of how code and content ship)

The page is itself a portfolio piece for the Agentic Workflow theme: it shows a
disciplined, spec-driven, CI-gated process without making claims about who
typed which line.

### Non-goals

- **No human-vs-agent attribution.** No commit-author breakdowns, no "written
  by AI" counts. Almost all work is AI-augmented; the split is not meaningful
  and is not shown anywhere.
- **No raw line counts as headlines.** Line counts inflate easily with
  AI-assisted coding. They are used internally to rank and size items, never
  printed as "+12,400 lines".
- No runtime calls to GitHub. The site is a static export; everything is
  generated ahead of time and committed.
- Not a replacement for GitHub's PR list. PR titles appear only inside a
  collapsed detail view.

## 2. Concepts

| Term | Meaning |
|------|---------|
| **PR** | One merged pull request into `sandbox` (the atomic unit of change). |
| **Initiative** | A cohesive piece of work, usually several PRs (e.g. "Projects timeline" = #172, #174, #176, #178). Scored as a whole. |
| **Release** | A group of initiatives shipped in one stretch of activity. Closer to a month than a PR, but cut by intensity and scope, not by the calendar. |
| **Era** | A named stretch of releases that tells the story (e.g. "Launch", "Upkeep", "Content & projects"). Hand-named. |
| **Tier** | The significance of an initiative or release: Milestone, Major feature, Improvement, Polish & fixes, Upkeep. |

Why not use sandbox→main promotions as releases? In December 2026 the site
was promoted to `main` almost once per PR (#140–#181), so promotions are too
fine-grained. A month is too coarse in busy months and too fine in quiet ones.

## 3. Release segmentation

Segmentation runs in two passes, then applies human overrides.

### Pass 1: split on intensity (bursts)

1. Sort merged PRs (first-parent merges into `sandbox`) by merge time.
2. Start a new **burst** wherever the gap since the previous merge exceeds
   `QUIET_GAP_DAYS` (default **5**; 7 merged the Oct 26 and Nov 2 work, which are 6.5 days apart). Month boundaries are ignored, so work
   that spans a month break stays together.
3. **Fold upkeep bursts.** A burst whose initiatives are all `upkeep` tier
   (dependency bumps, CVE fixes, CI tweaks) merges into the neighboring
   upkeep burst. The result is one thin "Upkeep" band, not many small releases
   (Aug–Oct 2026 is the motivating case).

### Pass 2: split on scope (initiatives)

1. **Cluster PRs within a burst into initiatives** using, in order of strength:
   - **Session suffix**: the trailing hash on branch names (`-abac`, `-f64f`,
     `-96ad`, `-c869aa`) marks one working session. PRs sharing a suffix
     belong together. All-digit tails (`-2026`, `-0002`) are not sessions.
   - **Branch stem**: strip the prefix (`claude/`, `cursor/`, `feat/`, …) and
     a trailing qualifier; PRs whose stems share a leading phrase cluster
     (`projects-timeline-view`, `-tiers`, `-columns`, `-container`).
   - **Area overlap**: adjacent single PRs merged within 12h of each other
     with the same main area cluster. (Wider windows pulled unrelated
     December PRs into one giant initiative.)
   - Dependabot PRs always form their own `upkeep` initiative per burst.
2. **Split a burst into multiple releases** when it exceeds
   `MAX_PRS_PER_RELEASE` (default **15**) or `MAX_INITIATIVES_PER_RELEASE`
   (default **6**, non-upkeep initiatives only). Cut points go between initiatives, never inside one, and
   prefer the largest time gap between consecutive initiatives. Initiatives in
   the same area stay on the same side of a cut where possible.
3. **Fold tiny releases**: a release with a single `polish` or `upkeep`
   initiative and ≤ 2 PRs folds into the nearest neighbor within
   `FOLD_WINDOW_DAYS` (default **14**). Configurable off.

### Human overrides

`content/releases/releases.yml` (hand-edited, never rewritten by the script):

```yaml
eras:
  - id: launch
    title: Launch
    from: 2026-01-12
    to: 2026-01-30
initiatives:
  # Fix a clustering mistake: force PRs into one initiative, name it, set tier.
  - id: projects-timeline
    title: Projects timeline
    prs: [172, 174, 176, 178]
    tier: major
releases:
  # Find a release by any PR in it (stable) or by id; retitle or re-tier it.
  - pr: 137
    title: Project archive & Medium sync
    tier: milestone
  # Force a cut before a PR.
  - split_before_pr: 161
  # Merge every release from the one holding the first PR through the last.
  - merge_prs: [2, 18]
    title: Launch
```

Override rules: initiatives first, then release cuts and merges, then titles
and tiers. Anything not overridden comes from the script. A rerun never undoes
a manual decision (same idea as `pinned:` in the blog sync).

### Release ids

`YYYY-MM-<letter>` from the release's first merge date (`2026-12-a`,
`2026-12-b`). Shown to visitors as a date range plus title, not as a version
number. Ids are stable as long as overrides pin them; the script warns when an
existing id would change.

### Expected result on the history at the time (sanity check)

The table phase 1 was tuned against (history up to early December 2026);
`content/releases/releases.yml` holds the overrides that came out of it.

| Release | Dates | Initiatives | Tier |
|---|---|---|---|
| Launch | Jan 12–20 | Site foundation (#2–#18) | Milestone |
| URL cleanup | Jan 29–30 | Handle/URL standardization | Polish (may fold into Launch) |
| Content pipeline | Jul 3–7 | Medium sync, promotion workflow | Major |
| Theme pass | Jul 9 | Header tray, contrast, theme consistency (`-abac`) | Improvement |
| Upkeep | Aug 3 – Oct 8 | Dependabot, CVE/security fixes | Upkeep |
| Agent-ready repo | Oct 26 | AGENTS.md architecture, grouped Dependabot (`-96ad`) | Improvement |
| Platform upgrade | Nov 2 | Tailwind 4, react-icons, TypeScript (`-f64f`) | Major |
| Xanga & Vibe Tunes | Dec 1–2 | Layout polish, player, now-listening | Improvement |
| Content & intros | Dec 1–2 | Page intros, learning goals, blog sidebar | Major |
| Project archive & DS pages | Dec 2–3 | Archive skill, project pages, DS pages | Milestone |
| Projects timeline & filters | Dec 3 | Timeline view, tag filters, site audits | Major |


## 4. Significance scoring

Every initiative gets two scores, kept separate, plus a suggested tier.

### 4.1 Areas and kinds

**Area** is derived from the files a PR touches (first match wins per file;
a PR can have several areas):

| Area | Paths |
|------|-------|
| Projects | `content/projects/`, `components/projects/`, `data/projects.json`, `public/images/projects/`, `scripts/projects/` |
| Blog | `content/blog/`, `components/blog/`, `scripts/blog/`, `data/medium-homepage.json` |
| Xanga | `components/xanga/`, `data/music.json` |
| Hub & Learning | `app/hub/`, `app/certifications/`, `components/hub/`, `data/hub/`, `data/learning/`, `public/badges/` |
| V2ME | `app/v2me/`, `components/v2me/`, `lib/v2me*.ts`, `data/v2me.json` |
| Home & About | `app/page.tsx`, `app/about/`, `components/home/`, `components/about/` |
| Design system | `components/ui/`, `app/globals.css`, `components/*.tsx` (shared chrome) |
| Pipeline | `.github/`, `scripts/_shared/`, `next.config.js`, `package.json` scripts |
| Dependencies | `package.json` deps, `package-lock.json` |
| Docs | `*.md` at repo root, `.cursor/`, `.claude/`, `docs/` |

**Kind** comes from the branch prefix when present (`feat/`, `fix/`,
`content/`, `docs/`, `deps/`), else from the PR title's conventional-commit
prefix, else from keywords (`fix`, `revert`, `migrate`, `audit`), else from
areas (Dependencies only → `upkeep`). GitHub labels are used if present, but
the repo rarely labels PRs today.

### 4.2 Investment score (how much work went in)

Fully scripted, from `git diff --numstat` of each merge commit:

- `churn` = additions + deletions, **excluding** lockfiles, generated JSON
  (`data/releases.json`, `data/medium-homepage.json`), `public/images/**`,
  `public/badges/**`, and `content/blog/**` (synced from Medium).
- `files` = changed files after the same exclusions.
- `prs` = PRs in the initiative.
- `span_days` = first to last merge.
- `areas` = number of distinct areas (breadth counts).

`investment = log10(1 + churn) * 0.4 + log10(1 + files) * 0.2 + log2(1 + prs) * 0.2 + min(span_days, 14)/14 * 0.1 + min(areas, 5)/5 * 0.1`,
normalized to 0–1 across all initiatives. The log scale stops one large
migration from flattening everything else. Weights live in one constant and
are expected to be tuned.

### 4.3 Visitor impact score (how much the visitor's experience changed)

Mostly scripted:

| Signal | Weight |
|--------|-------:|
| Adds a new route (`app/**/page.tsx` added) | 0.35 |
| Adds new content items (project pages, posts, certifications) | 0.20 |
| Touches visitor-facing areas (not Pipeline, Dependencies, Docs) | 0.20 |
| Visual diff above threshold (§4.4) | 0.25 |

Normalized to 0–1. An initiative touching only Pipeline/Dependencies/Docs
scores 0 here regardless of investment. That is the point: a Tailwind
migration is high investment and low impact, and the page can show that.

### 4.4 Visual diff (phase 4)

- At each release cut, Playwright (`playwright-core`, already a dev dep)
  screenshots a fixed page set (`/`, `/projects/`, `/blog/`, `/hub/`,
  `/about/`) at desktop and mobile widths from the built `out/` folder.
- Visual change = percent of pixels that differ from the previous release's
  captures, per page; the release's initiatives take the mean over pages and
  widths (see the phase 4 notes).
- Screenshots are saved as WebP thumbnails in
  `public/images/releases/<release-id>/` and double as the before/after images
  on the page.
- **Backfill** is limited to Milestone and Major releases: check out the
  release's last commit in a temporary worktree, build, capture. Other
  historical releases go without a visual diff.

### 4.5 Suggested tier

| Tier | Rule (before overrides) |
|------|------|
| Milestone | impact ≥ 0.7 **and** investment ≥ 0.6, or adds ≥ 2 routes |
| Major feature | impact ≥ 0.5, or adds a route |
| Improvement | impact ≥ 0.2 |
| Polish & fixes | kind is `fix`/`revert` and impact < 0.2 |
| Upkeep | impact = 0 (Pipeline/Dependencies/Docs only) |

A release's tier = the highest tier among its initiatives. Overrides in
`releases.yml` win. The script prints a table of suggested tiers so the owner
can confirm milestones by hand, since only a few should exist.

## 5. Data pipeline

### Script

`npm run releases` → `scripts/releases/build-releases.js` (Node, no new
dependencies; uses `git` and `gh` via `child_process`, shared helpers from
`scripts/_shared/`). The entry point only orders the steps; each lives in
`scripts/releases/lib/`: `git.js` (step 1–2 reads), `classify.js`,
`cluster.js` (bursts, initiatives), `segment.js` (releases), `score.js`,
`overrides.js` (`releases.yml` and notes), `activity.js` (activity, growth),
`output.js` and `time.js` (date helpers); tunables in `config.js`. Helpers
shared with the screenshot script are in `scripts/releases/shared.js`. Tier and area names and labels are
in `lib/releaseVocab.json`, read by both these scripts and
`lib/releaseModel.ts`, so they can't drift.

1. List first-parent merges into `origin/sandbox` (`git log --merges
   --first-parent`), parse PR numbers.
2. Read files and line counts from `git diff` of each merge commit, and the
   PR title from the merge message. Only titles missing there come from
   GitHub's REST API (`gh api`, the merged PRs a page at a time; not
   `gh pr list`, whose GraphQL cloud agent sessions refuse), cached in
   `scripts/releases/.cache/` (git-ignored); without `gh` the branch name
   is used.
3. Classify areas and kinds (§4.1), cluster initiatives, segment releases
   (§3), score (§4), apply `releases.yml` overrides.
4. Compute **growth counters** per release by reading the tree at the
   release's last commit (`git ls-tree`): count of routes, project pages, blog
   posts, badge images (the learning data's shape changed over time, so badge
   files are the stable proxy for certifications).
5. Write `data/releases.json` (committed). Print a summary table and any
   warnings (id changes, unclustered PRs, missing overrides for milestones).

Flags: `--dry-run` (print, don't write), `--refresh` (ignore cache),
and the separate `npm run releases:shots` (phase 4 capture, see §4.4 and
the phase 4 notes).

Why committed JSON: the deploy workflow checks out with the default shallow
depth and has no `gh` auth for PR metadata, so the build can't compute this.
Committing the output matches `data/medium-homepage.json`.

### `data/releases.json` shape

The types are in `lib/releaseModel.ts` (client-safe; `lib/releases.ts` is the
build-time loader): `ReleasesData` holds `generatedAt`, `totals`, weekly
`activity`, `eras` and `releases` (newest first). Each `Release` has its id
(`2026-12-b`), title, optional `summary` (from its note), era, date range,
tier, `investment` and `impact` (0–1, never printed as numbers), its
`initiatives` (each with tier, areas, kind and `prs`), `growth` counters and,
after phase 4, `commit`, `visual` and `screenshots`. Tier and area names come
from `lib/releaseVocab.json`.

### Hand-written notes

`content/releases/<release-id>.md`, optional, frontmatter + Markdown:

```md
---
title: Project archive & Data Science pages
---
Every project page now cites its sources, with private full-text backups…
```

Notes supply the release headline and a 1–3 sentence summary. The script
stubs a note for every new Milestone or Major release and lists releases that
still lack one. Notes are never overwritten.

## 6. Page design

Route: `app/releases/page.tsx`, `metadata = pageMetadata({ title: 'Release Notes', description, path: '/releases/' })`.
Chrome: `PageShell` + `PageHeader` (intro copy scored with the CONTRIBUTING.md
page-intro rubric, 11+/12).

### Sections, top to bottom

`components/releases/ReleasesPageWrapper.tsx`, with a sticky "On this page"
`JumpBar` and the site's gradient divider between the three sections.

**Releases**

1. **Activity strip** (`ActivityStrip.tsx`): a full-width calendar heatmap of
   PRs per week, first merge to today. Era bands sit underneath, named
   in a row of buttons. Clicking an era scrolls to its newest release, widening
   the view first when the filters hide it. The weeks are a chart, not controls:
   a year of them is too narrow to tap (#415). Quiet stretches (Feb–Jun 2026) show as
   empty, which is part of the story.
2. **Filters**: the shared `ListFilter` bar with `useListFilter` (`?q=` for
   text, `?topic=` for an area chip), plus a `SegmentedControl` for
   significance in `?show=`: **Highlights** (Milestone and Major),
   **Notable** (adds Improvement; the default) and **Everything**. Filtered
   views are linkable.
3. **Timeline** (`ReleaseTimeline.tsx`): vertical, newest first, grouped by year with a sticky year
   bar like `ProjectTimeline`, and era headers within years.
   - **Node** on the axis per release: size by investment, color by primary
     area, ★ or ring for Milestone.
   - **Release card**: title, date range, summary from the note, area/kind
     chips, and before/after thumbnails when the visual diff is above the
     threshold.
   - **Details** in a `CollapsiblePanel`: initiatives with their tier, then
     PRs (title, number, link to GitHub) inside each.
   - **Only the latest few** (`LATEST` in `ReleasesPageWrapper.tsx`) show at
     first, then a "Show N older releases" button. Filters search every
     release and show all they find. An era button or a link to a release
     (`/releases/#release-2026-12-b`) widens the view when it has to.
   - Upkeep releases render as a thin, collapsed band ("Upkeep · Aug 3 –
     Oct 8 · 18 PRs") rather than a full card.

**By the Numbers**

4. **Stats row**: PRs merged, releases, months active, and the latest
   release's growth counters (pages, project pages, posts; badges belong to
   the Hub).
5. **Charts** (`ChartFigure` frame, data in `chartData.ts`): growth per
   release (`GrowthChart.tsx`) and an investment × impact scatter of
   initiatives (`InvestmentImpactChart.tsx`), which makes "big migration,
   little visible change" vs. "small PR, big UX change" obvious.

**How the Site Ships**

6. Pipeline diagrams (§7).

Charts and the heatmap are hand-rolled SVG components (no chart library),
themed with the site's CSS variables and working in Xanga mode. Every chart
has a text alternative (a visually hidden table or summary sentence).

### Keeping the page light

The page grows with every deploy, so its first load holds only what shows
(#424; target: under 250 KB of HTML and 2,500 elements):

- `getReleasesData` leaves out the fields the page doesn't use, and pull
  request titles, which are in `/releases/pull-requests.json`. That loads when
  a list opens or a search starts; until then, or if it fails, lists show
  linked numbers and search matches everything but those titles.
- Closed rows (`CollapsiblePanel` with `lazy`) and chart tables are built when
  they first open.

### Navigation

Linked from the footer's page list (`FOOTER_ONLY_ITEMS` in `lib/nav.ts`) and
from the About page. Not in the header.

## 7. Pipeline diagrams

Built as wrapping, ordered lists of step boxes in
`components/releases/PipelineDiagrams.tsx` rather than fixed SVG files, so
they reflow at phone width, follow every theme, and read as ordered lists to
screen readers. Dashed boxes are automatic steps; the orange box is the one
human approval:

1. **How code ships**: idea → branch → PR → checks → merge to `sandbox` → promotion PR → human review →
   `main` → GitHub Pages deploy. Dependabot enters at the PR step.
2. **How content gets in**: Medium → `sync:medium` → `content/blog/`; links →
   `projects:sources` → private archive + Internet Archive → project page;
   `projects:ds` → DS repos → project pages; badge pipelines → `public/badges/`.
3. **How releases are made** (this feature): PRs → bursts → initiatives →
   releases → scores → `releases.yml` overrides → `data/releases.json` → page.

Diagrams describe the process, not the actors: no "agent" vs "human" lanes
except the one human review gate on promotion, which is a real control.

## 8. Phasing

| Phase | Scope |
|-------|-------|
| **1. Data** | Script, clustering, segmentation, scoring (without visual diff), `releases.yml`, `data/releases.json`, notes stubs. Tune until §3's table matches or is explained by overrides. |
| **2. Page** | Route, stats row, activity strip, filters, timeline with cards and details, upkeep bands, footer/About links. |
| **3. Visuals** | Growth chart, investment × impact scatter, pipeline diagrams. |
| **4. Screenshots** | Playwright capture at release cut, visual diff, backfill for Milestone/Major releases, before/after thumbnails. |

Each phase is its own PR to `sandbox`.

## 9. Acceptance criteria

- `npm run releases --dry-run` reproduces the §3 table (or the difference is
  captured as an override) on current history.
- Rerunning the script with no new PRs produces a byte-identical
  `data/releases.json`.
- No field, label, chart, or diagram refers to commit authorship or
  human/agent attribution.
- No raw line counts are rendered on the page.
- `/releases/` builds in the static export (`npm run build`), has its own
  canonical URL, a single `<h1>`, works at 375px with no horizontal scroll,
  and in light, dark, and Xanga themes.
- Filters round-trip through the URL; default view ("Notable") hides Polish and
  Upkeep; "Highlights" shows only Milestone and Major.
- Every chart has a text alternative; the timeline is navigable by keyboard.

## 10. Decisions on the open questions

1. **Public PR titles**: shown, inside each initiative's collapsed details.
2. **Footer placement**: footer only (`FOOTER_ONLY_ITEMS`), plus the About
   page link.
3. **Upkeep folding**: one band per run of upkeep bursts (§3, pass 1).
4. **Pre-sandbox history**: PRs #2–#18 are joined into "Launch" by a
   `merge_prs` override in `releases.yml`.
5. **Refresh cadence**: by hand, as the first step of every deploy
   (`.cursor/skills/deploy/SKILL.md`: `releases` → `releases:shots` →
   `releases`).

## Implementation notes (phase 3)

- Growth is drawn as small multiples (Pages, Project pages, Blog posts,
  Badges) sharing one hover crosshair, not one multi-series chart, since the
  counts differ in scale and a single hue then suffices.
- Chart colors are the `--chart-1` / `--chart-2` tokens in `app/globals.css`,
  checked with the dataviz palette validator for light (`#fc7d0b`, `#1170aa`)
  and for dark and Xanga (`#e8730c`, `#3d9be9`). Light orange is below 3:1
  against white, so both charts ship visible labels and a table view.
- The scatter never prints investment or impact numbers; its table shows
  them as low / medium / high.
- Page order: see §6. Releases come first because the heatmap sets the time
  frame; the numbers follow.

## Implementation notes (phase 4)

- `npm run releases:shots` (`scripts/releases/capture-screenshots.js`, with
  building in `scripts/_shared/static-export.js` and serving in
  `scripts/_shared/static-server.js`) keeps every committed comparison that
  still holds (same last commit, same release before it, every configured
  shot) and works only on the rest, so it runs on a machine with an empty
  cache. It reports which of those aren't live yet (`origin/main`) and which
  commits the cache lacks, then builds just those: each
  release's last merge commit in a temporary git worktree (`npm ci
  --ignore-scripts`, `next build`) and caches the export in the git-ignored
  `scripts/releases/.cache/builds/`, so adding or changing shots later never
  rebuilds. It serves the export locally and captures at 1280×800 and 390×844
  with `playwright-core` and the installed Chrome. Off-site requests are
  blocked, animations frozen and the typewriter cursor hidden, so only real
  changes register.
- **Everything is captured in dark mode** (the saved `theme` in localStorage,
  the same key across the whole history, plus a dark color-scheme
  preference), so a change of default theme doesn't read as a redesign.
- Shots per release:
  - the five main pages (Home, About, Blog, Projects, Hub), which set the
    visual score;
  - one sample **blog post** and **project page**: the slug present at the
    most release commits, so most comparisons are the same page. A page type
    with no pages before a release shows as **new**;
  - **Home in Xanga mode** when any initiative in the release touches the
    Xanga area;
  - **view toggles** listed under `shots:` in `releases.yml` (PR + path, e.g.
    `/projects/?view=timeline` for the projects timeline), captured for that
    release and the one before, and always shown on that release's card
    (it's listed because the release introduced the view). A toggle may add `storage:` (saved
    localStorage settings to start from, e.g. maxed `starfield` settings
    for Disco mode).
- Visual change = share of pixels that differ by more than a small channel
  tolerance (antialiasing), over the top 2,400 px; a height change counts the
  extra rows as changed. A release's visual score is the **mean** over the
  main pages and both widths. Results go to `content/releases/visual.json`
  (committed), keyed by the release's last commit, with a `show` flag per shot.
- `npm run releases` folds the score into impact (`min(1, change / 0.35)`) for
  the release's non-upkeep initiatives; tiers are re-suggested, segmentation
  is unchanged. Each release gains `commit`, `visual` and `screenshots`.
- A card shows a shot when it is new or changed by **5% or more** (mean of
  both widths). Thumbnails are 640×400 WebP crops of the desktop capture in
  `public/images/releases/<short commit>/`, written only for shown shots.
  Cards show them by the display rules below.
- Older commits on a Next.js version with a published security advisory
  finish the export and then exit 1; the script uses the finished export,
  since these builds are only screenshotted locally. A commit that really
  doesn't build (2026-08-a ends on the Tailwind 4 bump that broke `sandbox`
  until the v4 migration) is skipped, so the release after it has no
  comparison; the failure is cached (`<commit>.failed`) so later runs don't
  rebuild it. The launch release has nothing to compare against: every page
  it captured is new, so its card lists the whole set (all tagged new) and
  it gets no visual score.

### Screenshot display rules

Every release card shows its screenshots the same way, whether its pages are
all new (the launch, a release that adds a page), some new, or none
(`components/releases/BeforeAfter.tsx`):

1. **One row, one title.** A collapsed row under the initiatives, above
   "Pull requests", titled `Before & after (N pages)` or
   `Before & after (N pages, K new)`. No other title (no "Screenshots",
   no "all new").
2. **A page button for every shot**, even when there's only one. A page that
   didn't exist before has a `new` tag on its button. Order: new pages
   first, then biggest change.
3. **Before | After, side by side, for every shot.** A new page's Before is
   the dashed "Didn't exist yet" box; never a lone image.
4. **One status line:** `<Page>: new in this release` or
   `<Page>: N% of the page changed`.
5. **What's listed:** pages that are new or changed by 5% or more
   (`MIN_PAGE_CHANGE`), in dark mode (Xanga-mode shots in Xanga mode). A
   card with nothing to list has no row.

A release that adds a page no main shot covers (e.g. a new route) lists it
under `shots:` in `releases.yml` so its card has a screenshot.

