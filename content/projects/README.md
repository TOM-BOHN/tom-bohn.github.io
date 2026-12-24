# Project pages

Each `*.md` file here becomes a child page at `/projects/<slug>/` and is listed
under its theme on `/projects/` (match `theme:` to a theme `id` in
`data/projects.json`). A theme with `"draft": true` in that file is hidden
from the site, along with its artifacts.

## Frontmatter

| Field | Notes |
|-------|-------|
| `title`, `summary` | Required. `summary` shows on the theme card. |
| `theme` | Theme id from `data/projects.json`. |
| `featured` | Optional. One line on the result: puts the page in Home's "Case studies" card with this text, newest first. Keep it to about three pages, and to claims the page itself sources. |
| `status` | `active` (still going) or `shipped` (done, including coursework and finished side projects). `projects:check` rejects anything else. |
| `role`, `start`, `end` | `start`/`end` as `'YYYY'`, `'YYYY-MM'`, or `'YYYY-MM-DD'` (quote them). Work projects use year precision (`'2024'` to `'2026'`, shown as "2024 – 2026"; `'2025'` to `'2025'` as "2025"); side projects keep months. Omit `end` while active ("2026 – Present"); set `end` equal to `start` for a one-month project (shown as a single month). |
| `timeline` | `major` or `minor`: the page's weight on the `/projects/?view=timeline` view. Major pages (work) anchor the axis with a thumbnail, summary, and a bar for multi-year spans; minor pages (data science, side projects) are compact rows beside them. Defaults to the theme's `"timeline"` in `data/projects.json` (`minor` when unset); set it only for exceptions. |
| `course` | Course the project was built for, e.g. `DTSA 5509 Supervised Learning`. Shown in the facts card. |
| `repo` | GitHub repository as `owner/name`; shows a "View the code on GitHub" button, and the Home page's featured repos link to this page instead of GitHub. |
| `notebookFigures` | Figures from the repo's notebooks: `[{ id, alt }]`. `npm run projects:ds -- --publish` copies them to `public/images/projects/<slug>/<id>.png` (see below). |
| `stack` | List of tools/technologies. |
| `links` | External sources, rendered as the page's **Sources** list with "Read original" and "Archived <date>" buttons: `[{ label, url, offline?, archived? }]`. The publisher (Trailhead, Salesforce Help, …) is shown from the URL, so labels should be plain titles. Set `offline: true` once a link dies; the page keeps it but labels it, and points at the archive. `archived` is an `https://` copy (e.g. a `web.archive.org` snapshot) shown as "archived copy" under the link. Prefer this for third-party articles you don't own: link and summarize them, don't copy their text or images into `public/`. |
| `related` | `[{ label, href }]` to on-site pages (blog posts, other projects), shown in the sidebar under "On this site". |
| `hero`, `heroAlt` | Optional local hero image. Defaults to the first archived image. |
| `figures` | Images embedded from the publisher, credited: `[{ id, src, alt, caption?, credit, source }]`. `source` is the page the image comes from; if it matches a `links` URL, the "image missing" fallback links to that link's archived copy. Only hosts in `FIGURE_HOSTS` (`lib/projectModel.ts`, mirrored in the CSP in `app/layout.tsx`) are accepted. Place one in the body with `{{figure:id}}` on its own line. |
| `heroFigure` | A figure `id` to use as the hero (credited under the image). |
| `archive` | Sources to capture (see below). |
| `draft` | `true` hides the page from the build. |

## Hero images when there's nothing to archive

Prefer a real image: a publisher figure (`heroFigure`) or your own archived
image. For internal work with no public visuals, draw what the project does:

1. Write the diagram as SVG in `content/projects/diagrams/<slug>.svg`
   (1200×675, dark palette; copy an existing one for the house style). Use only
   facts that are already in the page text, and never mock up a screenshot of
   an internal tool.
2. Run `npm run projects:heroes -- <slug>`. It renders
   `public/images/projects/<slug>/diagram.png`.
3. Set `hero: /images/projects/<slug>/diagram.png` and a `heroAlt` that
   describes the diagram (it's also shown as the caption).

Any page still without a hero gets a generated title card from the same
command (`public/images/projects/cards/<slug>.png`). The card is used as the
thumbnail on /projects/ and as the share image, but isn't shown on the page.
Rerun `npm run projects:heroes` after adding or retitling a page; it also
deletes cards for pages that have gained a hero.

## Archiving images and screenshots

Live sites, dashboards and hosted images go away. Anything a project page
needs to *show* should be captured into the repo:

```yaml
archive:
  - url: https://cdn.example.com/diagram.png   # image: downloaded as-is
    caption: Architecture diagram
  - url: https://app.example.com/              # page: full-page screenshot
    kind: screenshot
    caption: Landing page at launch
  - file: public/images/blog/post/abc.jpg      # already in the repo
    caption: Diagram from the write-up
```

```bash
npm run projects:archive                      # all projects
npm run projects:archive -- my-project        # one project
npm run projects:archive -- my-project --refresh   # new dated capture of every source
```

Files land in `public/images/projects/<slug>/` as
`<capturedAt>-<kind>-<sha>.<ext>`, and `manifest.json` records the source URL,
capture date, size and SHA-256 for each one. The manifest is append-only: a
refresh adds a new dated capture (if the bytes changed) and keeps the old one,
so the folder becomes a timeline of how the source looked. The page's
"Archive" gallery is built from it.

Screenshots use `playwright-core` (already a devDependency) driving your
installed Google Chrome. Without Chrome, `npm i -D playwright && npx playwright
install chromium` also works.

Keep images reasonably sized (under ~500 KB each); git is the long-term store.

## Backing up the sources a page cites

Images in `archive:` are published with the page. The external articles,
docs and videos in `links:` usually aren't yours to republish, but they can
still vanish or change. `npm run projects:sources` keeps a **private** full
copy of each one and a **public** Internet Archive snapshot. Links to your
own repositories (`github.com/TOM-BOHN/…`) are skipped and never get an
`archived:` field: you control them, and `npm run projects:ds` already copies
their files into the private archive.

```bash
npm run projects:sources                          # every project page
npm run projects:sources -- my-project            # one project
npm run projects:sources -- --link-archives       # also fill each link's `archived:` field
npm run projects:sources -- --no-wayback          # skip the Internet Archive
npm run projects:sources -- my-project --force    # re-capture even if the text is unchanged
```

For each link it renders the page in Chrome and writes
`archive/sources/<project>/<source>/<date>/` (always in the main checkout,
also when run from a git worktree):

| File | Contents |
|------|----------|
| `text.md` | Readable text of the main content (Shadow DOM included) |
| `page.html` | Rendered DOM |
| `screenshot.jpg` | Full-page screenshot at 1280px wide, 2x when the page is under ~8,000px tall (older captures: `screenshot.png`) |
| `page.pdf` | The page at desktop width on one tall page. Over 5 MB, its images are downsampled to 144 dpi with Ghostscript (`brew install ghostscript`); text stays searchable |
| `images/` | Every content image, as the CDN's original file where possible (Cloudinary, WordPress); theme/chrome images skipped |
| `meta.json` | URL, title, date, SHA-256s, image sources, snapshot URL |

Before the screenshot and PDF, the script expands boxes that scroll on their
own (Salesforce Help puts its article in one), hides fixed overlays (chat
bubbles, cookie and newsletter bars), and puts sticky headers back in the flow.
Some Trailhead PDFs still end with a short second page holding only the
footer's language bar.

`index.json` beside the dated folders is the capture history. A rerun only adds
a capture when the text changed. It also asks the Internet Archive for a fresh
snapshot when there is none, or when the newest is over 180 days old.
`--link-archives` writes the newest snapshot into the link's `archived:` field.

**`archive/` is git-ignored on purpose.** It holds full copies of other
people's pages, so it must not go into this public repo or `public/`. Instead,
`archive/` is a clone of the **private** repo
[`TOM-BOHN/tom-bohn-site-archive`](https://github.com/TOM-BOHN/tom-bohn-site-archive).
After a capture run, commit and push there:

```bash
cd archive && git add -A && git commit -m "capture: <project> $(date +%F)" && git push
```

On a new machine, clone it into place from the site checkout's root:

```bash
git clone https://github.com/TOM-BOHN/tom-bohn-site-archive.git archive
```

YouTube: the script saves the title, channel, description and thumbnail. The
transcript is captured only when YouTube's "Show transcript" panel opens in the
headless browser. Otherwise `text.md` notes the gap, and you can paste the
transcript in by hand. The video file itself is never downloaded.

## Images: embed from the publisher, don't copy

Prefer the publisher's own images for what a product *is* (Trailhead, help
docs, engineering blogs) and keep the "how I built it" story in blog posts.
Third-party images go in `figures:` and are **embedded from the publisher with
credit**, not copied into `public/`. They're the publisher's work. If one
disappears, the page shows a note linking the archived source, and the
full-size file is still in your private `archive/sources/` capture. To allow a
new publisher host, add it to `FIGURE_HOSTS` and the CSP `img-src`.

## Data science pages from MsDS repositories

The **Data Science** theme is generated from the public `TOM-BOHN/MsDS-*`
repositories with `npm run projects:ds` (`scripts/projects/ds-repos.js`):

```bash
npm run projects:ds -- --list                 # repos and the page each maps to
npm run projects:ds                           # capture new commits into archive/repos/
npm run projects:ds -- --scaffold             # draft page stub for repos without one
npm run projects:ds -- --sheet <repo>         # contact sheet of a capture's figures
npm run projects:ds -- --publish              # copy notebookFigures into public/
npm run projects:check                        # quality gate for every page (CI runs it on PRs)
```

Each capture writes `archive/repos/<repo>/<date>/` in the main checkout:
README, notebooks, reports (with each PDF's text), every chart the project
has (notebook images, interactive Altair/Plotly charts rendered in Chrome,
images linked from markdown cells, and PDF report pages rendered on macOS),
a full `digest.md`, and a lean `brief.md` (the author's prose plus figure
markers) to write the page from. A figure cut from a PDF page takes a
`crop: { left, top, width, height }` (fractions of the page). Pages lead with
what / why / how / results rather than the notebook's step-by-step analysis.
`--publish` recompresses figures over 300 KB and removes ones the page no
longer lists. Pages are scored against an 11-point rubric before they ship;
`npm run projects:check` runs its mechanical half, plus checks every project
page needs (theme, status, dates, image files and sizes, alt text, links); CI
runs it on every pull request that touches project pages. The full workflow and the rubric are the
`ds-project-pages` skill
(`.cursor/skills/ds-project-pages/SKILL.md`).
