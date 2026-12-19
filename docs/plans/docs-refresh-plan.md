# Docs refresh plan (first full refresh)

**Status: done** (all six phases; phase 6 at `3174587`). Process: `.cursor/skills/docs-refresh/SKILL.md`. One
phase per session and PR into `sandbox`, docs-only (Skip review tier), no
deploy of its own. Measured on 2026-12-19 at `55458d0` with
`npm run docs:check -- --stale`.

## Where the docs stand

- **52 docs** checked (all tracked `.md` / `.mdc` outside site content).
- **29 `docs:check` problems in 9 docs**: names of files that were
  renamed or removed, and capture outputs named without a marker.
- **Furthest behind** (changes to the files they name since they were
  edited): `docs/plans/refactoring-findings.md` and
  `docs/plans/refactoring-plan.md` (65 each),
  `.cursor/skills/artist-hand-drawn/SKILL.md` (57),
  `scripts/releases/README.md` (55), `SITE.md` (43),
  `docs/specs/release-notes-timeline.md` (43),
  `docs/plans/star-controls-closeout.md` (38), `README.md` (29),
  `.cursor/skills/ds-project-pages/SKILL.md` (27), `DEPLOYMENT.md` (20).
- **Overlap**: "Adding content" is written out in both `QUICKSTART.md` and
  `CONTRIBUTING.md`; "Project structure" in both `README.md` and
  `CONTRIBUTING.md`; required checks in `AGENTS.md`, `CLOUD.md` and
  `CONTRIBUTING.md`.
- **Site content** that explains the site is listed in
  `docs/site-content.json` (9 entries: About stack, workflow, CI/CD,
  integrations and VIP + Beta; page intros and nav descriptions; Home cards;
  star controls; Share copy; holiday-card page hints; plus the About history
  eras and Release Notes summaries as history). The About stack section is
  furthest behind its code (3 changes since it was edited today); the rest
  were edited this week.
- **`CLOUD.md`** (301 lines) carries an inline Puppeteer screenshot
  script; the repo now has shared capture helpers
  (`scripts/_shared/capture.js`, `static-server.js`) and Playwright.

## Phases

| # | Phase | Docs | Work | Done when |
|---|-------|------|------|-----------|
| 1 ✅ | Checker clean, then in CI | the 9 docs `docs:check` flags | Fix renamed paths (`docs/plans/refactoring-findings.md` gets `<!-- docs-check: history -->`; `AGENTS.md` / `data/README.md` mark the removed `certifications` files; skills mark capture outputs `brief.md`, `meta.json`, `text.md`, `digest.md`); fix `data/learning/README.md`, `scripts/accredible-badge/INSTRUCTIONS.md`, `scripts/refactor/README.md`. Then add `npm run docs:check` to `.github/workflows/ci.yml` | `docs:check` exits 0; CI runs it |
| 2 ✅ | Entry docs | `README.md`, `QUICKSTART.md`, `CONTRIBUTING.md`, `SITE.md` | One home per fact (skill's map): README = overview + tree + links; QUICKSTART = first run only; CONTRIBUTING = conventions + adding content. `SITE.md` live pages against `app/` and `lib/nav.ts` (`/greetings/`, `/releases/`) | No fact written twice; every route listed |
| 3 ✅ | Developer docs | `scripts/README.md`, `scripts/*/README.md`, `scripts/*/INSTRUCTIONS.md`, `data/README.md`, `data/learning/README.md`, `DEPLOYMENT.md`, `CLOUD.md`, `SECURITY.md` | `scripts/releases/README.md` against the current module layout; `CLOUD.md` cut to the checks and a pointer to the shared capture helpers instead of an inline script; `SECURITY.md` outside services against the code's hosts; `DEPLOYMENT.md` workflow names | Each script README matches its folder; `CLOUD.md` under ~120 lines |
| 4 ✅ | Architecture and specs | `docs/ARCHITECTURE.md`, `docs/specs/*.md`, `docs/plans/*.md` | Saved-state, Share-key, stacking-order and outside-host tables against the code; `release-notes-timeline.md` and `star-controls.md` against their features; a status line on each plan (`star-controls-closeout`, `refactoring-plan`, `bio-picture-dress-up`) | Tables match a grep of the code; every plan has a status |
| 5 ✅ | Site content | every `live` entry in `docs/site-content.json` | Read each entry's `sources` against its `truth` (About stack against `package.json` and workflows, VIP + Beta against `lib/nav.ts`, Home cards against themes and seasons, star-control labels against the spec, Share copy against `lib/urlState.ts`, page intros against the 12-point rubric); check each changed section in the browser; scan for pages that explain the site but have no entry | No entry's `sources` contradicts its `truth`; Quick review |
| 6 ✅ | Agent docs | `AGENTS.md`, `.cursor/skills/*/SKILL.md`, `.cursor/rules/*.mdc`, `.claude/agents/*.md` | `AGENTS.md` architecture map against `components/ui/` and `lib/`; the three skills furthest behind (`artist-hand-drawn`, `ds-project-pages`, `project-page-archive`) against their code; every skill linked at `.claude/skills/` | Map names only things that exist; log row added to the skill |

Phase 1 changes CI and phase 5 changes what visitors see: Quick review tier
for both. The rest are docs-only (Skip). Phase 5 ships with the next deploy.

## Keeping it fresh afterwards

- Every batch of coding ends with the skill's **Check** mode on the docs its
  files touch (cheap: `docs:check` plus the home docs of anything new),
  including any `docs/site-content.json` entry whose `truth` it changed.
- The deploy skill's preflight runs `docs:check -- --stale` and reports
  site content that has fallen behind, so published text is checked
  before it goes live.
- A full refresh after each refactoring phase, or when `--stale` shows a doc
  30+ changes behind.
