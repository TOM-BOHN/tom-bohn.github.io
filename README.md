# tom-bohn.github.io

Personal website built with Next.js, React, and TypeScript, featuring a modern design with a nostalgic Xanga mode toggle. Designed and implemented with the help of [Cursor AI](https://cursor.com).

## Live Site

Visit the site at [thomaslbohn.com](https://thomaslbohn.com)

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) 16 (App Router, static export)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI**: [React](https://react.dev/) 19 + [Tailwind CSS](https://tailwindcss.com/) 4
- **Icons**: [react-icons](https://react-icons.github.io/react-icons/)
- **Content**: Markdown with [remark](https://remark.js.org/) / [react-markdown](https://github.com/remarkjs/react-markdown); HTML sanitized with [sanitize-html](https://github.com/apostrophecms/sanitize-html)
- **Drag & drop**: [@dnd-kit](https://dndkit.com/) (V2ME reordering)
- **Deployment**: GitHub Pages via GitHub Actions (`sandbox` → `main` promotion, then deploy)

## Features

- **Home** — Introduction and featured Medium articles
- **About** — Professional background and personal highlights
- **Blog** — Medium-synced article summaries (headings, lists, local images) with topic tags, a filterable index (`?topic=`), and a full-width article layout with a sticky sidebar
- **Contact** — Email and LinkedIn
- **Projects** — Theme-based portfolio with expand/collapse controls, plus case-study pages at `/projects/<slug>/` with credited publisher figures, archived screenshots, and a Sources list
- **Links** — Curated directory of tools and docs
- **Certifications & Learning** — Credentials, education, and learning goals
- **Hub** — Linktree-style online presence
- **V2ME** — Interactive V2MOM-style planner (Vision, Values, Methods, Obstacles, Measures) with drag-and-drop, markdown editing, and JSON import/export
- **Xanga Mode** — Nostalgic theme with sidebar applets: Vibe Tunes SoundCloud player (random track per visit from `data/music.json`), Now Listening, Xanga History, hit counter, and more

## Development

Requires **Node.js 20+** (see `.nvmrc` / `package.json` `engines`). CI uses Node 20.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export → out/
npm run lint     # ESLint (informational in promotion CI)
```

Useful content scripts:

```bash
npm run sync:medium       # Import/refresh Medium posts (+ images) and homepage featured links
npm run projects:archive  # Capture images/screenshots for project pages → public/images/projects/
npm run projects:sources  # Private backups of cited sources → archive/sources/ (git-ignored)
npm run generate:icons    # Regenerate PWA/favicon PNGs from public/icons/icon.svg
npm run generate:og-image # Regenerate Open Graph image
npm run badges:credly     # Credly badge pipeline
npm run badges:accredible # Accredible credential pipeline
npm run badges:trailhead  # Trailhead metadata pipeline
```

## Project Structure

```
├── app/                  # Next.js App Router pages
├── components/           # React components (hub, links, projects, v2me, xanga, shared chrome)
├── content/blog/         # Markdown blog posts (<slug>.md)
├── content/projects/     # Project case-study pages (<slug>.md → /projects/<slug>/)
├── data/                 # JSON data (hub, learning, links, projects, v2me, music, badges, Medium homepage)
├── lib/                  # Data loaders and shared helpers (json, blog, projectPages, dates, …)
├── scripts/              # Medium sync, project archiving, icons/OG, badge pipelines
├── public/               # Static assets (icons, images incl. blog/ + projects/, badges, education)
├── archive/              # Private source backups (git-ignored; never commit or publish)
└── .github/              # Workflows + Dependabot config
```

Shared UI building blocks:

- `components/PageShell.tsx` — stars/nebula backgrounds + content column
- `components/PageHeader.tsx` — role typewriter + ⟩ TITLE + optional actions
- `components/ExpandCollapseControls.tsx` — expand/collapse control pair

## Branching & Deployment

| Branch | Role |
|--------|------|
| `sandbox` | Integration branch for PRs (Dependabot and feature work target here) |
| `main` | Production; deploys to GitHub Pages |

After a PR merges into `sandbox`, `.github/workflows/promote-sandbox-to-main.yml` runs `npm run build`. If the build passes and `sandbox` is ahead of `main`, it opens (or updates) a **sandbox → main** promotion PR for human review. Merging that PR triggers `.github/workflows/deploy.yml`.

See `DEPLOYMENT.md` for custom domain / HTTPS details and `.cursor/rules/sandbox-to-main-promotion.mdc` for the promotion contract.

## Custom Domain

The `CNAME` under `public/` is included in the static export for `thomaslbohn.com`.

## Content Management

| Content | Location |
|---------|----------|
| Blog posts | `content/blog/<slug>.md` + frontmatter (images in `public/images/blog/<slug>/`) |
| Medium sync | `npm run sync:medium` (see `scripts/blog/README.md`) |
| Links | `data/links.json` |
| Hub | `data/hub/hub.json` |
| Learning / certifications | `data/learning/learning.json` |
| Projects | `data/projects.json` (themes + artifacts) |
| Project pages | `content/projects/<slug>.md` (see `content/projects/README.md`) |
| Xanga Vibe Tunes playlist | `data/music.json` |
| V2ME | `data/v2me.json` (also editable in the UI) |
| Badge pipelines | `data/badges/{credly,accredible,trailhead}/` + `scripts/*-badge/` |

## Design System

Custom Tailwind theme with a Tableau color-blind–friendly blue–orange palette, dark/light/Xanga modes, and monospace accents.

## Dependency & Security Maintenance

- Dependabot: `.github/dependabot.yml` — weekly grouped npm updates on `sandbox`. Tailwind is on **v4** (majors no longer ignored; closed #102). Temporary ignore remains for TypeScript majors (#109). `react-icons` is on **^5.7** (Fa fallbacks for brands dropped from Simple Icons — see #101).
- After dependency changes, run `npm audit` and `npm run build`.
- Prefer merging Dependabot PRs into `sandbox`, never directly to `main`.
- Vulnerability reporting: [SECURITY.md](./SECURITY.md).

## Contributing

Start with the [site reader](./SITE.md) (page map + doc index). Then: [CONTRIBUTING.md](./CONTRIBUTING.md), [QUICKSTART.md](./QUICKSTART.md), [CLOUD.md](./CLOUD.md), [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE) © Thomas Bohn.

---

**Built with help from [Cursor AI](https://cursor.com)**
