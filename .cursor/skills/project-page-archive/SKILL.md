---
name: project-page-archive
description: >-
  Build or update a project page (/projects/<slug>/) from public sources:
  gather links about a product or project, back each one up with
  `npm run projects:sources` (private full-text capture + Internet Archive
  snapshot), pick publisher figures, and write a product-first page with a
  credited Sources list. Use when the user shares links about their work, asks
  to archive/cache articles, docs, talks or videos, or asks to create or expand
  a page under content/projects/.
---

<!-- docs-check: ignore text.md (a file in each capture, under the git-ignored archive/) -->

# Project pages from archived public sources

## Goal

Each project page describes **what the product is** using public, definitive
sources (official docs, Trailhead, engineering blogs, talks, podcasts). Every
source stays reachable even if the original is deleted, changed, or goes dark.
The user's own blog posts carry the "how I built it" story; the project page
links to them.

Three layers per source:

| Layer | Where | Public? |
|---|---|---|
| Original link | `links[].url` → page's **Sources** list ("Read original") | yes |
| Internet Archive snapshot | `links[].archived` → "Archived <date>" button | yes |
| Full private capture (text, HTML, PDF, screenshot, images) | `archive/sources/<project>/<source>/<date>/` | **no**: git-ignored here; `archive/` is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive` |

## Hard rules

1. **Never commit `archive/` to this repo or publish it.** It holds full
   copies of third-party pages. Check `git diff --cached --name-only | grep '^archive/'`
   is empty before every commit. It's versioned separately in the **private**
   repo `TOM-BOHN/tom-bohn-site-archive` (see Step 3b); never make that repo
   public or push captures anywhere else.
2. **Don't copy third-party text or images into the repo or `public/`.**
   Summarize in your own words; quote at most a short phrase. Third-party
   images are **embedded from the publisher** via `figures:` with credit, never
   downloaded into `public/`. (The user's own Medium images in
   `public/images/blog/` are fine to reuse elsewhere, but not as product
   figures; see Step 5.)
3. Only **public** sources. No internal wikis, login-only pages, or
   anything the user hasn't said is public.
4. YouTube: never download video or audio, and don't call YouTube's internal
   APIs for transcripts. If the transcript panel didn't open, tell the user
   and let them paste it into `text.md`.
5. PRs target `sandbox`; `npm run build` must pass. Commit/push to the site
   repo only when the user asks.
6. **Always commit and push new captures to the private archive repo**
   (Step 3b) after every `projects:sources` run that saved something. This is
   a standing instruction from the user: do it without asking. The user
   won't do this step themselves, so captures that aren't pushed only exist on
   one machine.

## Tools you have

| Command | What it does |
|---|---|
| `npm run projects:sources -- <slug>` | Private capture of every third-party `links:` URL, using installed Chrome via `playwright-core`. Text-unchanged sources are skipped. Links to your own repos (`github.com/TOM-BOHN/…`) are listed but skipped: you control them, and `npm run projects:ds` already saves their files. |
| `… -- <slug> --link-archives` | Also writes the newest Internet Archive snapshot into each link's `archived:` field (fills empty ones, upgrades older ones). Never on your own repos: it removes any `archived:` there. |
| `… -- --no-wayback` | Skip all Internet Archive calls (fast, offline-ish reruns). |
| `… -- <slug> --force` | Re-capture even when the text is unchanged (after fixing the capture code). Same-day reruns replace that day's folder. |
| `npm run projects:archive -- <slug>` | Copies `archive:` images (the user's own, or local files) into `public/images/projects/<slug>/` for the page's Archive gallery. |

Script source: `scripts/projects/archive-sources.js`. It requests a fresh
snapshot when none exists or the newest is older than 180 days. Field
reference: `content/projects/README.md`. Page renderer:
`app/projects/[slug]/page.tsx`, loader `lib/projectPages.ts`.

## Workflow

### 1. Gather sources

- Start from what the user gave you. Ask for anything only they know (their
  role, dates, which posts are theirs).
- Look for more **definitive, public** sources: official docs and help
  articles, Trailhead modules (link each unit, not just the module), the
  publisher's engineering blog, conference talks, podcasts, vendor videos,
  the user's own Medium posts (already on-site under `/blog/`).
- Prefer the publisher over secondary coverage. Skip SEO rewrites and
  paywalled copies.
- Note authors and dates as you go; the page credits them.

### 2. Create or open the page

- Existing page: `content/projects/<slug>.md`. Read it first and **keep the
  user's edits** (role, dates, wording they've changed).
- New page: create `content/projects/<slug>.md` with `draft: true` until it's
  ready. `theme:` must be a theme `id` in `data/projects.json`. If the
  theme only has placeholder artifacts (`url: "#"`), say so; don't silently
  delete them unless the user asked for that theme to be cleaned up.
- Add each source to `links:` with a **plain title** as `label`. The page
  shows the publisher (Trailhead, Salesforce Help, …) from the URL via
  `PUBLISHERS` in `lib/sources.ts`, so don't prefix labels with it. Add a
  host to `PUBLISHERS` if it's new.

```yaml
links:
  - label: Learn How We Calculate the Score
    url: https://trailhead.salesforce.com/content/learn/modules/…
related:            # on-site pages, shown in the sidebar
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
```

### 3. Archive

```bash
npm run projects:sources -- <slug> --link-archives
```

Then check every capture, cheaply:

```bash
for d in archive/sources/<slug>/*/; do t=$(ls -d "$d"20* | tail -1); \
  echo "$t $(wc -c < "$t/text.md") chars | $(grep -E '^#{1,5} ' "$t/text.md" | head -6 | tr '\n' '|')"; done
```

- A capture with only a few hundred characters, or headings from the site
  navigation instead of the article, means extraction missed the content.
  Look at `screenshot.jpg`, then fix the extractor (`pickRoot`/`extractInPage`
  in the script) rather than hand-copying.
- Salesforce Help text comes out as long run-on lines; that's expected (the
  PDF/screenshot keep the layout).
- Spot-check one screenshot per site (downscale with `sips -Z 1400` on
  macOS, or ImageMagick `convert -resize 1400x1400` elsewhere): the
  whole article should be there, without chat bubbles or banners on top. If
  part is missing or covered, fix `prepareForCapture` in the script and rerun
  with `--force`.
- `wayback.url` with `/save/` or null means the snapshot request didn't land;
  rerun later.
- Rerunning is safe and only adds history when a source changed.

### 3b. Commit the captures to the private archive repo (required)

`archive/` lives in the **main checkout** (also when you work in a git
worktree) and is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive`.
Once the captures pass the checks above, commit and push them. Don't wait for
the site PR, and don't ask first.

```bash
ARCHIVE="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/archive"
# First time on this machine: archive/ must be a clone of the private repo.
[ -d "$ARCHIVE/.git" ] || echo "archive/ is not a clone: see below"
git -C "$ARCHIVE" add -A
git -C "$ARCHIVE" diff --cached --quiet || \
  git -C "$ARCHIVE" commit -m "capture: <slug> $(date +%F)"
git -C "$ARCHIVE" push
```

- In a cloud session the archive repo isn't attached by default: attach it
  first (`add_repo` with `TOM-BOHN` / `tom-bohn-site-archive`, push access),
  then clone or push. If that's refused, say in your report that the
  captures were not pushed.
- If `archive/` isn't a clone yet: when the folder doesn't exist, run
  `git clone https://github.com/TOM-BOHN/tom-bohn-site-archive.git "$ARCHIVE"`
  before capturing. When it already holds captures, clone to a temporary
  folder, move its `.git` into `archive/`, and commit what's new. Never
  delete existing captures to make room for the clone.
- Before the first push in a session, confirm the repo is still private:
  `gh api repos/TOM-BOHN/tom-bohn-site-archive -q .visibility`
  must print `PRIVATE`. If it doesn't, stop and tell the user.
- `projects:sources` prints a reminder with this command when `archive/` has
  uncommitted captures, so a clean run prints nothing.
- Mention the archive commit (or that nothing changed) in your final report.

### 4. Read the captures, token-efficiently

- Read `text.md`, never `page.html`.
- Skim headings first, then read only the sections you need:
  `sed -n '/^---$/,$p' <capture>/text.md | grep -v '^!\[' | grep -v '^$'`.
- Note facts with their source; flag **contradictions between sources** to
  the user (e.g. one says 1–100, the docs say 0–100). Use the official docs'
  version in the text.

### 5. Pick figures from the publisher

Project pages illustrate the product with the publisher's own images
(dashboards, architecture diagrams), not the user's blog images.

1. List candidates (skip logos, icons, SVGs, tiny images):
   ```bash
   jq -r '.images[] | select(.file) | select(.width >= 500) | "\(.width)x\(.height) \(.file) \(.src)"' \
     archive/sources/<slug>/*/20*/meta.json
   ```
2. Look before choosing: downscale with `sips -s format jpeg -Z 520 <file>
   --out <scratchpad>/NN.jpg` (macOS; `convert <file> -resize 520x520
   <scratchpad>/NN.jpg` elsewhere) and Read the JPGs. Pick the 3–5 that best show
   what the product is: hero first.
3. The image host must be in `FIGURE_HOSTS` (`lib/projectModel.ts`); the
   CSP `img-src` in `app/layout.tsx` is built from that list. A host missing
   there is silently dropped. A new host also goes in `SECURITY.md` →
   "Outside services".
4. Prefer a resized variant when the host supports it (WordPress: `?w=1400`);
   multi-MB originals load slowly.
5. Add them to frontmatter; use one as the hero; place the rest in the body:

```yaml
heroFigure: dashboard
figures:
  - id: dashboard
    src: https://res.cloudinary.com/…/image.png
    alt: Describe what the image shows, for screen readers
    caption: One sentence on why it matters.
    credit: Trailhead                 # shown as "Image: Trailhead"
    source: https://trailhead.salesforce.com/…  # page it came from; should match a links[].url
```

In the body, put `{{figure:id}}` on its own line. If the image later
disappears, the page shows "no longer available … See the archived source",
linking to that source's `archived` snapshot. That only works when `source`
matches a `links[].url`.

### 6. Write the page (product-first)

Suggested sections. Keep what applies:

1. **At a glance**: what, who uses it, scale, headline outcome.
2. **Where it fits**: the bigger product or program, other project pages.
3. **The problem.**
4. **How it works**: subsections; GFM tables are supported.
5. **What customers see.**
6. **Results**: numbers attributed to their source.
7. **My role**: 2–4 sentences, linking the user's blog posts for the how.

There's no "Sources" heading in the Markdown: the page renders the Sources
list from `links:` automatically. Write in your own words. Check dates and
numbers against the captures, not memory. Don't invent roles, dates or
metrics. Ask.

### 7. Verify

```bash
npm run projects:check <slug> && npm run lint && npx tsc --noEmit && npm run build
```

Serve `out/` (`scripts/_shared/static-server.js`; `CLOUD.md` shows the
screenshot helpers built on it) and check the page:

```js
// all figures loaded? (run in the page)
document.querySelectorAll('figure[data-figure] img').forEach(i => i.loading = 'eager');
await new Promise(r => setTimeout(r, 4000));
[...document.querySelectorAll('figure[data-figure] img')].map(i => `${i.naturalWidth > 0 ? 'ok' : 'FAIL'} ${new URL(i.src).hostname}`)
```

Also check the Sources list (buttons aligned on the right) and the page at
375px (no horizontal overflow). Remove `draft: true` when it's ready.

### 8. Ship

- Stage everything except `.claude/` and confirm nothing under `archive/` is
  staged.
- PR into `sandbox` summarizing sources added, figures embedded, and any
  gaps (missing transcript, failed snapshot, source contradictions).
- Confirm the captures are committed and pushed to the private archive repo
  (Step 3b). `git -C "$ARCHIVE" status -sb` should show no changes and no
  commits ahead of `origin/main`. If a later rerun (for example `--force`
  after a script fix) added captures, commit and push them now.

## Maintenance

- Rerun `npm run projects:sources -- --link-archives` occasionally: it adds a
  capture when a source changed and refreshes snapshots older than 180 days.
  Then commit and push the archive repo (Step 3b).
- When an original dies, set `offline: true` on that link. The Sources list
  keeps it as "Original offline" next to the archived copy.
