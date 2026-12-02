# Project pages

Each `*.md` file here becomes a child page at `/projects/<slug>/` and is listed
under its theme on `/projects/` (match `theme:` to a theme `id` in
`data/projects.json`).

## Frontmatter

| Field | Notes |
|-------|-------|
| `title`, `summary` | Required. `summary` shows on the theme card. |
| `theme` | Theme id from `data/projects.json`. |
| `status` | `active`, `shipped`, `archived`, or `retired`. |
| `role`, `start`, `end` | `start`/`end` as `YYYY-MM` or `YYYY-MM-DD`. Omit `end` while active. |
| `stack` | List of tools/technologies. |
| `links` | `[{ label, url, offline?, archived? }]`. Set `offline: true` once a link dies; the page keeps it but labels it, and points at the archive. `archived` is an `https://` copy (e.g. a `web.archive.org` snapshot) shown as "archived copy" under the link. Prefer this for third-party articles you don't own: link and summarize them, don't copy their text or images into `public/`. |
| `related` | `[{ label, href }]` to on-site pages (blog posts, other projects). |
| `hero`, `heroAlt` | Optional. Defaults to the first archived image. |
| `archive` | Sources to capture (see below). |
| `draft` | `true` hides the page from the build. |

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

Screenshots use Playwright, which is optional:

```bash
npm i -D playwright && npx playwright install chromium
```

Keep images reasonably sized (under ~500 KB each); git is the long-term store.
