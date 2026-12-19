# Scripts

Build and data scripts, run from the repo root. This is the one list of them; other docs link here.

## npm scripts

| Script | Folder | Purpose |
|--------|--------|---------|
| `npm run sync:medium` | `blog/` | Medium → `content/blog/` + `public/images/blog/` + homepage featured articles (see `blog/README.md`) |
| `npm run projects:archive` | `projects/` | Capture images and screenshots for `content/projects/*.md` into `public/images/projects/<slug>/` |
| `npm run projects:sources` | `projects/` | Private full-text backups of cited third-party sources into git-ignored `archive/sources/` plus Internet Archive snapshots (own repos are skipped) |
| `npm run projects:ds` | `projects/` | Capture the public MsDS repos (notebooks, charts, reports) and publish Data Science page figures |
| `npm run projects:heroes` | `projects/` | Title-card hero images for project pages |
| `npm run projects:check` | `projects/` | Quality gate for project pages; CI runs it on PRs that touch them |
| `npm run photo:grid` | `photo/` | The profile photo cropped like its card, with a % grid, the face landmarks and both shirt outlines from `data/face.json` (`.cache/face-grid.png`) |
| `npm run photo:sheet` | `photo/` | Every bio-picture quick outfit, hat, beard, eyewear and shirt on the built photo, as one contact sheet (`.cache/dress-sheet-<width>.png`); `--lines` marks the face landmarks |
| `npm run releases` | `releases/` | Git history → `data/releases.json` for the Release Notes page, with overrides from `content/releases/releases.yml` (see `releases/README.md`) |
| `npm run ci:wait` | `ci/` | Waits for CI through `gh api`: every check run on a PR (`--pr <n>`) or commit (`--sha`), or a workflow run (`--workflow <file> --branch <name> --after <ISO time>`); exits 0 passed, 1 failed, 2 timed out. The deploy skill waits with it |
| `npm run greetings:og` | `greetings/` | The holiday card's link preview, `public/images/greetings/og.png`, captured from the built `/greetings/` (run `npm run build` first) |
| `npm run greetings:backgrounds` | `greetings/` | The holiday card's video-call backgrounds, `public/backgrounds/winter-disco.jpg` and `.mp4` (a seamless 20-second loop of Santa's pass), stepped frame by frame from the built Winter Disco sky (run `npm run build` first; needs ffmpeg). `-- --still-only` writes just the picture |
| `npm run releases:shots` | `releases/` | Before/after screenshots for the releases whose comparison is new or stale (others are kept as committed): warns which commits the cache lacks, builds only those in a temporary worktree, captures and compares (`--plan` to only report, `--release <id>`, `--all`) |
| `npm run docs:check` | `docs/` | Docs that no longer match the code: missing paths, unknown `npm run` scripts, broken relative links, and paths in `docs/site-content.json` (the on-site text that explains the site) (exit 1 if any); `--stale` ranks docs and that text by how often what they describe changed since they did. Used by the docs-refresh and deploy skills |
| `npm run refactor:baseline` / `refactor:check` | `refactor/` | Refactoring safety net: snapshot a ref's markup and screenshots of every route, then compare the working tree (see `refactor/README.md`) |
| `npm run stars` | `starfield/` | `data/starfield.json` → `app/starfield-layers.css` and `components/starfield/starCount.ts` (`--check` runs before every build) |
| `npm test` | `lib/__tests__/` | Unit tests for the `lib/` models: share links, stars, party state, banners (Node test runner via `tsx`); CI runs them on every PR |
| `npm run generate:icons` | `icons/` | Favicon / PWA PNGs from `public/icons/icon.svg` |
| `npm run generate:og-image` | `og-image/` | Open Graph image |
| `npm run badges:credly` | `credly-badge/` | Credly badge process step |
| `npm run badges:accredible` | `accredible-badge/` | Accredible (credential.net) process step |
| `npm run badges:trailhead` | `trailhead-badge/` | Trailhead metadata process step |

Not run through npm: `ci/` holds the promotion workflow's tracking-issue script and issue/PR body templates (`.github/workflows/promote-sandbox-to-main.yml`).

## Shared helpers (`_shared/`)

| File | What it gives you |
|------|-------------------|
| `fs-json.js` | `fromRoot`, `readJson`, `readYaml`, `writeJson` |
| `cli.js` | `argv`, `flag`, `option` |
| `sh.js` | `sh` (run a command), `git` |
| `archive.js` | `sha256`, `today`, `mainCheckoutRoot` (capture scripts) |
| `download-image.js` | `downloadImage`, `fetchImage`, `mediaType`, `IMAGE_EXT_BY_TYPE`, `sanitizeFilename` |
| `badges.js` | Badge pipelines: provider files, category rule tables, `learning.json` updates |
| `static-export.js`, `static-server.js`, `capture.js`, `pixel-diff.js` | Build a commit in a temp worktree (cached), serve it, screenshot it in each theme, diff pixels; used by `releases:shots`, `refactor:*` and `photo:sheet` |

```js
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { downloadImage, sanitizeFilename } = require('../_shared/download-image')
const { badgeFiles, categorize, readLearning, writeLearning } = require('../_shared/badges')
```

Prefer `fromRoot(...)` over mixing `process.cwd()` and `__dirname` so scripts behave the same no matter which directory you launch them from (always prefer running from the repo root).

Project-page scripts also share `projects/_pages.js` (`pageSlugs`, `readPages`, `loadThemes`, `asDate`, `period`, a port of `formatPeriod` that `projects:check` keeps in parity).

## Badge pipelines

Each badge pipeline is extract (a DevTools snippet, self-contained, so it can't import shared code) → process (`npm run badges:*`, writes `data/badges/<platform>/cached.json`) → organize (run by hand; writes into `data/learning/learning.json`, which is now curated by hand, so review its diff before keeping it). Provider differences live in each script's config tables (`CATEGORY_RULES`, `GROUPS`); shared steps live in `_shared/badges.js`.

Each badge platform folder should include `README.md`, `INSTRUCTIONS.md`, and the platform scripts.

## Adding a badge platform

```
scripts/
└── platform-name/
    ├── README.md
    ├── INSTRUCTIONS.md
    └── [script files]
```

Pair with `data/badges/<platform>/` for raw/cached JSON.
