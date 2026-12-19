# Proposal: move `archive/` into its own private repo

<!-- docs-check: history -->

Status: **done** 2026-12-02. `archive/` is a clone of the private repo
[`TOM-BOHN/tom-bohn-site-archive`](https://github.com/TOM-BOHN/tom-bohn-site-archive)
(217 files, about 105 MB at the first commit). The capture quality was reviewed
and fixed first (see "Before we do this").

## Problem

`npm run projects:sources` writes full private captures of third-party pages to
`archive/sources/<project>/<source>/<date>/`. The folder is git-ignored, so it
exists only on one machine, with no backup or history.

## Why not commit it to this repo

- **This repo is public.** Committing full copies of Salesforce and Trailhead pages,
  PDFs and screenshots would republish third-party content on GitHub, even though
  the site never serves it.
- **Size.** As of 2026-12-02: 73 MB across 3 projects (226 files), about 25 MB per
  project. PNG 27 MB, PDF 27 MB, HTML 18 MB, JPG 1.4 MB. The site's whole `.git`
  is 54 MB. Re-captures add full new copies that git keeps forever, which slows
  clones and CI checkouts.

## Why not Git Large File Storage (LFS)

- Every file is under 5 MB, far below GitHub's 100 MB per-file limit.
- LFS has a 1 GB free storage and bandwidth quota and complicates checkouts and
  CI. It helps with a few huge files, not many medium ones.
- It doesn't fix the public-repo problem.

## Recommendation: separate private repo

1. Create a **private** GitHub repo, e.g. `tom-bohn-site-archive`.
2. Make `archive/` in the main checkout a clone of it. It's already git-ignored
   here (`/archive/`), so the two repos stay separate.
3. After each `npm run projects:sources` run, commit and push in `archive/`.
   Optionally add a `--commit` flag or a post-run hint to the script.
4. Make the script always write to the **main checkout's** `archive/`, including
   when run from a git worktree. Resolve the path from
   `git rev-parse --git-common-dir` instead of the current directory. Today a
   worktree needs a temporary symlink.
5. Optional size trims:
   - Stop saving `page.html` (18 MB so far); `text.md`, the PDF and the
     screenshot cover the same content.
   - Store screenshots as compressed JPEG/WebP instead of PNG.
6. Update `content/projects/README.md`, `AGENTS.md`, and the project-page-archive
   skill to describe the archive repo.

## Before we do this

Review the capture quality first, because the archive repo will lock in whatever
format we settle on. Questions:

- Are the PDFs complete (the whole article, readable layout), or cut off or
  missing images?
- Do the full-page screenshots show the whole page, or only the first screen
  of sites that scroll inside a container (Salesforce Help)?
- Are the images saved at full resolution, and are lazy-loaded images captured?

### Findings (2026-12-02, Salesforce Health Insights captures)

| Problem | Where | Cause |
|---|---|---|
| Article body missing from screenshot **and** PDF (only the table of contents and footer) | Salesforce Help | The article scrolls inside a 592 px inner container (`slds-grid`, 8,400 px of content). `fullPage` only captures the document's height (~1,090 px). `text.md` is fine because it reads the DOM. |
| PDFs render the site's narrow/mobile layout, with sticky headers, "Get the latest articles" bars and chat widgets repeated over the text on every page, and lines cut at page breaks | All PDFs | `page.pdf()` prints at Letter width (~816 px) with screen media, so sites switch to their tablet layout, and `position: fixed/sticky` elements print on every page. |
| Screenshot is one very tall 1x PNG with overlays (sticky banners, chat bubble) | Blog, Help, Trailhead | No overlay hiding; device scale factor 1. |
| Saved images are the page's lossy display variants, not the originals | Trailhead (Cloudinary `f_auto/fl_lossy/q_70` → JPEG), blog (`?w=768`) | The script saves `img.currentSrc`. Lossless originals exist (e.g. Cloudinary `image/upload/...png`, about 2x the bytes). |
| Site chrome images saved alongside content (blog "offer" illustrations, author-section clouds) | Blog | Image filter only checks size, not whether the image is inside the article. |

### Fixes applied (2026-12-02)

All in `scripts/projects/archive-sources.js`, verified on the 9 Salesforce Health
Insights sources (re-captured with `--force`):

| Problem | Fix | Result |
|---|---|---|
| Help article missing | `prepareForCapture` expands inner scroll boxes and their ancestors, marks them, and re-applies after resizing the window to the page height (Help's own resize handler shrinks the box back to 724px). Absolutely positioned footers go back into the flow. | Help screenshot 1,260 → 9,787 px tall; full article in screenshot and PDF, footer at the bottom |
| Narrow PDFs, repeated overlays, cut lines | PDF printed at the page's own width on one tall page; fixed elements hidden, sticky ones made static; forced page breaks disabled (document + shadow roots) | 1-page desktop PDFs. Trailhead still adds a 2nd page holding only the footer's language bar |
| Soft screenshots | `deviceScaleFactor: 2`, JPEG q82 (1x for pages over ~8,000 px, Chrome's capture limit) | Sharp text; JPEG keeps size reasonable |
| Lossy images | `originalImageUrl()` rewrites Cloudinary/WordPress URLs to the original file, falls back to the shown one; `meta.json` records `original` | Trailhead images are lossless PNG originals |
| Chrome images | Skip `/wp-content/themes/` and `/dist/images/` | Blog: 12 → 3 images (all content) |
| Worktree runs | Archive path resolved to the main checkout via `git rev-parse --git-common-dir` | No symlink needed |
| Oversized PDFs (Chrome embeds full-size originals: Engineering blog PDF was 32 MB) | `compressPdf()`: PDFs over 5 MB get images downsampled to 144 dpi JPEG via Ghostscript; kept only if at least 20% smaller | Engineering PDF 32 → 6.4 MB, text still searchable |
| Re-capturing after code fixes | `--force` flag; same-day reruns replace that day's folder and keep its Internet Archive record | |

### Size impact (Salesforce Health Insights, 9 sources)

| | Before | After |
|---|---|---|
| Screenshots | 8.6 MB (PNG, 1x, incomplete) | 12.5 MB (JPEG, mostly 2x) |
| PDFs | 9.9 MB | 16.5 MB |
| HTML | 8.4 MB | 8.4 MB |
| Images | 1.8 MB | 2.4 MB |
| **Total** | **29 MB** | **40 MB** |

About 4.5 MB per source. After re-capturing all three projects and compressing
oversized PDFs, the whole archive is **108 MB** for 22 sources (was 73 MB in the
old, incomplete format). Dropping `page.html` would save about 20%. The
customer-success-score and technical-health-score captures still use the old
format until they're re-run with `--force`.
