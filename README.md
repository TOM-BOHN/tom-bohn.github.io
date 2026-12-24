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

Home, About, Blog (Medium-synced summaries with topic filters), Contact, Hub, Links, Learning, Projects (case-study pages with credited figures and sources), V2ME (an interactive V2MOM planner), Release Notes (the site's own history) and a seasonal holiday card. Three themes: light, dark (a twinkling star field, with a Disco mode in Space and Winter seasons) and Xanga (a nostalgic layout with sidebar applets). A Share menu copies a link to a page, its layout or the full look. The page map, with each page's data source, is in [SITE.md](./SITE.md).

## Development

To run it locally, follow [QUICKSTART.md](./QUICKSTART.md). Conventions, the required checks and how to add each kind of content are in [CONTRIBUTING.md](./CONTRIBUTING.md); every `npm run` script is in [`scripts/README.md`](./scripts/README.md).

## Project Structure

```
├── app/                  # Next.js App Router pages and global CSS
├── components/           # Feature folders, shared chrome, components/ui/ primitives
├── content/              # Markdown: blog/, projects/, releases/
├── data/                 # Site JSON (see data/README.md)
├── lib/                  # Build-time loaders, client-safe *Model.ts files, hooks and helpers
├── docs/                 # Architecture, feature specs and plans
├── scripts/              # Content, image, badge, Release Notes and refactoring scripts
├── public/               # Static assets (icons, images incl. blog/ + projects/, badges, education)
├── archive/              # Private source backups (git-ignored; never commit or publish)
└── .github/              # Workflows, the shared setup action, Dependabot config
```

The shared components, hooks and loaders to reuse are mapped in [docs/SHARED-PARTS.md](./docs/SHARED-PARTS.md). How it all fits together is in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Branching & Deployment

PRs target **`sandbox`**; a human-reviewed **sandbox → main** promotion PR deploys to GitHub Pages. The full flow, including what happens when the build fails, is in [`.cursor/rules/sandbox-to-main-promotion.mdc`](./.cursor/rules/sandbox-to-main-promotion.mdc); domain, DNS and HTTPS are in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Design System

Custom Tailwind theme with a Tableau color-blind–friendly blue–orange palette, dark/light/Xanga modes, and monospace accents.

## Dependency & Security Maintenance

- Dependabot (`.github/dependabot.yml`) opens grouped updates against `sandbox`. When an upgrade breaks, follow the [dependabot-upgrade skill](./.cursor/skills/dependabot-upgrade/SKILL.md), which also lists the current temporary ignores.
- Vulnerability reporting: [SECURITY.md](./SECURITY.md).

## Docs

Start with the [site reader](./SITE.md): the page map and an index of every doc.

## License

[MIT](./LICENSE) © Thomas Bohn.

---

**Built with help from [Cursor AI](https://cursor.com)**
