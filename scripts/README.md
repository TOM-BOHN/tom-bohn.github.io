# Scripts

Build and data scripts, run from the repo root. This is the one list of them; other docs link here.

## npm scripts

| Script | Folder | Purpose |
|--------|--------|---------|
| **Develop and check** | | |
| `npm run dev` / `build` / `start` | — | Dev server; static export to `out/`; serve a production build |
| `npm run lint` | — | ESLint over the repo, including the import boundaries in `eslint.config.mjs`; CI runs it on every PR |
| `npm test` | `lib/__tests__/` | Unit tests (Node test runner via `tsx`): share links, stars, Disco party, greetings, V2ME, the Markdown sanitizer, dates, content models, and every content file through its loader; CI runs them on every PR |
| `npm run docs:check` | `docs/` | Docs that no longer match the code: missing paths, unknown `npm run` scripts, broken relative links, and paths in `docs/site-content.json` (the on-site text that explains the site) (exit 1 if any); `--stale` ranks docs and that text by how often what they describe changed since they did. Used by the docs-refresh and deploy skills |
| `npm run site:check` | `site/` | Opens the built `out/` in a browser: each page type in three themes at two widths (script errors, serious axe problems, sideways scroll), five visitor flows, and gzipped page weight against `site/budget.json`; CI runs it on every PR. `--only /about/` checks one page, `--update-budget` accepts today's weights plus 5% |
| `npm run site:audit` | `site/` | The same sweep as `site:check`, reported in full instead of failing: accessibility and weight tables and first-screen screenshots in `site/.cache/audit/`; used by the site-audit skill |
| `npm run site:perf` | `site/` | Is out/ faster than another commit? Repeated runs that take turns on a slowed-down phone (`--before origin/sandbox`, `--path`, `--theme`, `--runs`); builds the other commit once and caches it. How to read it: the perf-review skill |
| `npm run live:check` | `live/` | Is the live site up, with good certificates (Cloudflare's, and GitHub's behind it), and is V2ME still locked? Exits 1 if not; `--report` writes the problems to a file. `live-check.yml` runs it daily ([DEPLOYMENT.md](../DEPLOYMENT.md#daily-live-check)) |
| `npm run links:check` | `links/` | Do the outside links and publisher figures in the content still work? Lists the ones that fail twice (exit 1) and the ones a person must open because the site refuses scripts; `--only <text>`, `--retry-after <seconds>`, `--report <file>`. `link-check.yml` runs it weekly and keeps one tracking issue |
| `npm run links:confirm` | `links/` | Records links a person opened (`-- medium.com <address>`) in `links/confirmed.json`, so `links:check` stops asking for 90 days. Used by the link-review skill |
| `npm run ci:wait` | `ci/` | Waits for CI through `gh api`: every check run on a PR (`--pr <n>`) or commit (`--sha`), or a workflow run (`--workflow <file> --branch <name> --after <ISO time>`); exits 0 passed, 1 failed, 2 timed out. The deploy skill waits with it |
| `npm run refactor:baseline` / `refactor:check` | `refactor/` | Refactoring safety net: snapshot a ref's markup and screenshots of every route, then compare the working tree (see `refactor/README.md`) |
| **Content** | | |
| `npm run sync:medium` | `blog/` | Medium → `content/blog/` + `public/images/blog/` + homepage featured articles (see `blog/README.md`) |
| `npm run projects:archive` | `projects/` | Capture images and screenshots for `content/projects/*.md` into `public/images/projects/<slug>/` |
| `npm run projects:sources` | `projects/` | Private full-text backups of cited third-party sources into git-ignored `archive/sources/` plus Internet Archive snapshots (own repos are skipped) |
| `npm run projects:ds` | `projects/` | Capture the public MsDS repos (notebooks, charts, reports) and publish Data Science page figures |
| `npm run projects:heroes` | `projects/` | Title-card hero images for project pages |
| `npm run projects:check` | `projects/` | Quality gate for project pages; CI runs it on PRs that touch them |
| `npm run releases` | `releases/` | Git history → `data/releases.json` for the Release Notes page, with overrides from `content/releases/releases.yml` (see `releases/README.md`) |
| `npm run releases:shots` | `releases/` | Before/after screenshots for the releases whose comparison is new or stale (others are kept as committed): warns which commits the cache lacks, builds only those in a temporary worktree, captures and compares (`--plan` to only report, `--release <id>`, `--all`) |
| **Images and generated files** | | |
| `npm run generate:icons` | `icons/` | Favicon / PWA PNGs from `public/icons/icon.svg` |
| `npm run generate:og-image` | `og-image/` | Open Graph image |
| `npm run greetings:og` | `greetings/` | The holiday card's link preview, `public/images/greetings/og.png`, captured from the built `/greetings/` (run `npm run build` first) |
| `npm run greetings:backgrounds` | `greetings/` | The holiday card's video-call backgrounds, `public/backgrounds/winter-disco.jpg` and `.mp4` (a seamless 20-second loop of Santa's pass), stepped frame by frame from the built Winter Disco sky (run `npm run build` first; needs ffmpeg). `-- --still-only` writes just the picture |
| `npm run photo:grid` | `photo/` | The profile photo cropped like its card, with a % grid, the face landmarks and both shirt outlines from `data/face.json` (`.cache/face-grid.png`) |
| `npm run photo:sheet` | `photo/` | Every bio-picture quick outfit, hat, beard, eyewear and shirt on the built photo, as one contact sheet (`.cache/dress-sheet-<width>.png`); `--lines` marks the face landmarks |
| **Badges** | | |
| `npm run badges:credly` | `credly-badge/` | Credly badge process step |
| `npm run badges:accredible` | `accredible-badge/` | Accredible (credential.net) process step |
| `npm run badges:trailhead` | `trailhead-badge/` | Trailhead metadata process step |

Not run through npm: `agent-hooks/` is what `.claude/settings.json` runs around an agent's edits and commands (rules in `scripts/agent-hooks/rules.js`, the generated files in `scripts/agent-hooks/generated-files.json`). `ci/` holds the tracking-issue script (used by `promote-sandbox-to-main.yml` and `link-check.yml` in `.github/workflows/`) and the promotion workflow's issue/PR body templates.

## Shared helpers (`_shared/`)

| File | What it gives you |
|------|-------------------|
| `fs-json.js` | `fromRoot`, `readJson`, `readYaml`, `writeJson` |
| `cli.js` | `argv`, `flag`, `option` |
| `sh.js` | `sh` (run a command), `git` |
| `archive.js` | `sha256`, `today`, `mainCheckoutRoot` (capture scripts) |
| `download-image.js` | `downloadImage`, `fetchImage`, `mediaType`, `IMAGE_EXT_BY_TYPE`, `sanitizeFilename` |
| `badges.js` | Badge pipelines: provider files, category rule tables, `learning.json` updates |
| `static-export.js`, `static-server.js`, `capture.js`, `pixel-diff.js` | Build a commit in a temp worktree (cached), serve it, screenshot it in each theme, diff pixels; used by `releases:shots`, `refactor:*`, `site:*`, `photo:sheet` and the `greetings:*` captures |

```js
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { downloadImage, sanitizeFilename } = require('../_shared/download-image')
const { badgeFiles, categorize, readLearning, writeLearning } = require('../_shared/badges')
```

Prefer `fromRoot(...)` over mixing `process.cwd()` and `__dirname` so scripts behave the same no matter which directory you launch them from (always prefer running from the repo root).

Project-page scripts also share `projects/_pages.js` (`pageSlugs`, `readPages`, `loadThemes`, `asDate`, `period`, a port of `formatPeriod` that `projects:check` keeps in parity).

## Badge pipelines

Each badge pipeline is extract (a DevTools snippet, self-contained, so it can't import shared code) → process (`npm run badges:*`, writes `data/badges/<platform>/cached.json`) → organize (run by hand; writes into `data/learning/learning.json`, which is now curated by hand, so review its diff before keeping it). Provider differences live in each script's config tables (`CATEGORY_RULES`, `GROUPS`); shared steps live in `_shared/badges.js`.

A new badge platform gets its own `scripts/<platform>-badge/` folder with a `README.md`, an `INSTRUCTIONS.md` and its scripts, and a `data/badges/<platform>/` folder for its raw and cached JSON.
