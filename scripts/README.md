# Scripts Directory

Build and data scripts for content sync and badge/credential processing.

## Structure

| Folder | Purpose |
|--------|---------|
| `blog/` | Medium → `content/blog/` + `public/images/blog/` + homepage featured articles (`npm run sync:medium`) |
| `projects/` | Archive images/screenshots for `content/projects/*.md` into `public/images/projects/` (`npm run projects:archive`); private full-text backups of cited sources into git-ignored `archive/sources/` plus Internet Archive snapshots (`npm run projects:sources`) |
| `releases/` | Git history → `data/releases.json` for the Release Notes timeline: PRs grouped into initiatives and releases, scored for investment and visitor impact, with overrides from `content/releases/releases.yml` (`npm run releases`; see `scripts/releases/README.md`) |
| `refactor/` | Refactoring safety net: snapshot a ref's markup and screenshots of every route, then check the working tree against it (`npm run refactor:baseline`, `npm run refactor:check`; see `scripts/refactor/README.md`) |
| `starfield/` | `data/starfield.json` → `app/starfield-layers.css`: seeded random stars for the dark theme, one rule each with its own twinkle cycle (`npm run stars`, `--check` to verify it's current) |
| `icons/` | Favicon / PWA PNG generation (`npm run generate:icons`) |
| `og-image/` | Open Graph image generation (`npm run generate:og-image`) |
| `credly-badge/` | Credly badge extract / process / organize (`npm run badges:credly`) |
| `accredible-badge/` | Accredible (credential.net) pipeline (`npm run badges:accredible`) |
| `trailhead-badge/` | Trailhead metadata pipeline (`npm run badges:trailhead`) |
| `_shared/` | Shared helpers: `fs-json.js`, `cli.js`, `sh.js` (commands, git), `download-image.js` and `badges.js` (badge pipelines: provider files, category rule tables, `learning.json` updates); `static-export.js` (build a commit in a temp worktree, cached), `static-server.js`, `capture.js` (Playwright screenshots in each theme) and `pixel-diff.js`, used by `releases:shots` and `refactor:*` |

Each badge pipeline is extract (a DevTools snippet, self-contained, so it can't import shared code) → process (`npm run badges:*`, writes `data/badges/<platform>/cached.json`) → organize (run by hand; writes into `data/learning/learning.json`, which is now curated by hand, so review its diff before keeping it). Provider differences live in each script's config tables (`CATEGORY_RULES`, `GROUPS`); shared steps live in `_shared/badges.js`.

Each badge platform folder should include `README.md`, `INSTRUCTIONS.md`, and the platform scripts.

## Shared helpers

```js
const { fromRoot, readJson, writeJson } = require('../_shared/fs-json')
const { downloadImage, sanitizeFilename } = require('../_shared/download-image')
const { badgeFiles, categorize, readLearning, writeLearning } = require('../_shared/badges')
```

Prefer `fromRoot(...)` over mixing `process.cwd()` and `__dirname` so scripts behave the same no matter which directory you launch them from (always prefer running from the repo root).

## Adding a Platform

```
scripts/
└── platform-name/
    ├── README.md
    ├── INSTRUCTIONS.md
    └── [script files]
```

Pair with `data/badges/<platform>/` for raw/cached JSON.
