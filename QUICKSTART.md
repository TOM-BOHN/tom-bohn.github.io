# Quick Start Guide

From a fresh clone to a running site and a first change. Conventions, branching and how to add each kind of content are in [CONTRIBUTING.md](./CONTRIBUTING.md).

## Run it

Requires **Node.js 24+** (`.nvmrc`, which CI reads).

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Pages reload as you save.

3. **Build the static site**

   ```bash
   npm run build
   ```

   Static files are written to `out/`, which is what GitHub Pages serves.

## Make a first change

- **Words on a page**: each route is a folder in `app/` (`app/about/page.tsx`, `app/contact/page.tsx`). Which file holds each page's content is in the page map in [SITE.md](./SITE.md).
- **Content from data**: blog posts, links, the Hub, Learning and projects come from Markdown in `content/` and JSON in `data/`; the file for each is in [CONTRIBUTING.md → Adding content](./CONTRIBUTING.md#adding-content).
- **Colors and theme tokens**: `app/globals.css` (`:root` / `[data-theme]` + `@theme inline`); Xanga overrides in `app/xanga.css`, Markdown styles in `app/prose.css`.
- **Page chrome**: `components/PageShell.tsx` and `components/PageHeader.tsx`.

## Check it

Run the same checks CI runs before you open a PR:

```bash
npm run build
npm run lint
npm test
npm run docs:check
```

Then open the PR against `sandbox` ([CONTRIBUTING.md → Branching](./CONTRIBUTING.md#branching)).
