# Quick Start Guide

Requires **Node.js 24+** (see `.nvmrc`).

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

Edit `data/learning/learning.json`. Badge extracts refresh with `npm run badges:*` (see `scripts/README.md`); then wire image paths into `learning.json`. Details: `data/learning/README.md`.

### Hub

Edit `data/hub/hub.json`.

### SoundCloud playlists

Edit `data/music.json` `playlists`: `vibe` (Xanga's Vibe Tunes applet), and `disco` and `winter` (Disco mode's DJ stand, by season).

### V2ME

`data/v2me.json` is the blank template. Edits on the page (drag-and-drop, markdown edit, JSON import/export) stay in the visitor's browser and don't change the file.

## Themes

Light, dark (with the star field and Disco mode) and Xanga; how they work is in `SITE.md`.

## Customization

- Colors / theme tokens: `app/globals.css` (`:root` / `[data-theme]` + `@theme inline`); Xanga overrides in `app/xanga.css`, Markdown styles in `app/prose.css`
- Shared page chrome: `components/PageShell.tsx`, `components/PageHeader.tsx`

## Deployment

Work lands on `sandbox` first; a human-reviewed **sandbox → main** promotion PR deploys it (details: `.cursor/rules/sandbox-to-main-promotion.mdc`). Stack: `README.md`. Page map: `SITE.md`.

## Built with Cursor AI

Designed and implemented with help from [Cursor AI](https://cursor.com).
