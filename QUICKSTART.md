# Quick Start Guide

Requires **Node.js 20+** (see `.nvmrc`).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

3. **Build for production**

   ```bash
   npm run build
   ```

   Static files are written to `out/`.

## Adding Content

### About / Contact

Edit `app/about/page.tsx` and `app/contact/page.tsx` for narrative copy and contact channels.

### Blog Posts

Posts are usually synced from Medium (summaries with headings, lists and local images):

```bash
npm run sync:medium
```

To write one by hand, create `content/blog/<slug>.md` (the filename becomes the URL):

```markdown
---
title: "Your Post Title"
date: "2024-01-15"
excerpt: "A brief description"
tags: [Leadership, Frameworks]
mediumUrl: "https://medium.com/@yourusername/your-post-slug"   # optional
heroImage: /images/blog/your-post-slug/hero.png                # optional
---

Your content here...
```

Synced posts are marked `source: medium`; list a field in `pinned:` to keep a hand edit across re-syncs. Details: `scripts/blog/README.md`.

### Projects

Edit `data/projects.json` (themes with nested artifacts). Case-study pages go in `content/projects/<slug>.md` (→ `/projects/<slug>/`); see `content/projects/README.md`. Archive images with `npm run projects:archive` and back up cited sources privately with `npm run projects:sources`.

### Links

Edit `data/links.json` (categories → link objects with `id`, `title`, `url`, optional `description`).

### Certifications & Learning

Edit `data/learning/learning.json`. Refresh badge extracts with:

```bash
npm run badges:credly
npm run badges:accredible
npm run badges:trailhead
```

Then wire image paths into `learning.json`. Details: `data/learning/README.md`.

### Hub

Edit `data/hub/hub.json`.

### Xanga Vibe Tunes

Edit `data/music.json` (SoundCloud tracks; one is picked at random per visit).

### V2ME

Edit `data/v2me.json` or use the page UI (drag-and-drop, markdown edit, JSON import/export).

## Themes

The header theme tray supports light, dark, and Xanga modes. New visitors start in dark mode; a choice is stored in `localStorage` and applied before first paint.

## Customization

- Colors / theme tokens: `app/globals.css` (`:root` / `[data-theme]` + `@theme inline`)
- Shared page chrome: `components/PageShell.tsx`, `components/PageHeader.tsx`

## Tech Stack (short)

Next.js 16 · React 19 · TypeScript 6.0 · Tailwind CSS 4 · remark / react-markdown · @dnd-kit

## Deployment

Work lands on `sandbox` first. A passing build opens a human-reviewed **sandbox → main** promotion PR; merging to `main` deploys via GitHub Actions. Details: `DEPLOYMENT.md` and `README.md`. Page map: `SITE.md`.

## Built with Cursor AI

Designed and implemented with help from [Cursor AI](https://cursor.com).
