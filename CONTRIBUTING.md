# Contributing

This is a personal website, but suggestions and bug reports are welcome via issues or pull requests.

For a page map and doc index, see [SITE.md](./SITE.md) (site reader).

## Required checks

To get a copy running, follow [QUICKSTART.md](./QUICKSTART.md). Before opening a PR, run:

```bash
npm run build       # static export → out/
npm run lint
npm test
npm run docs:check  # docs name only files, scripts and links that exist
```

CI (`.github/workflows/ci.yml`) runs all four on every PR to `sandbox`, plus `npm run site:check` (opens the built pages in a browser: crashes, accessibility, key flows, page weight), and the promotion workflow runs the build, tests and lint again. A PR that touches project pages also runs `npm run projects:check` (`.github/workflows/project-pages.yml`).

The stack is listed in [README.md](./README.md#tech-stack); exact versions are in `package.json`.

## Code conventions

Every PR is reviewed against the code standards (`.cursor/skills/code-standards-review/SKILL.md`) and, when it changes what visitors see, the UX rules (`.cursor/skills/ux-design-review/SKILL.md`). The short version:

- Reuse the shared parts before writing new ones: the list is "Architecture map" and "Prefer when editing UI" in [AGENTS.md](./AGENTS.md). How the parts fit, and where a new page, theme, setting or light goes: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).
- Components import types and helpers from the client-safe `lib/*Model.ts` files, never from the loaders that read files (lint enforces this), and open new-tab links only through `SmartLink`.
- Repo style: single quotes, no semicolons; don't run Prettier over a file.

## Branching

1. Branch from `sandbox` (not `main`).
2. Open PRs targeting **`sandbox`**.
3. After merge, automation may open a **sandbox → main** promotion PR for human review (how it works: `.cursor/rules/sandbox-to-main-promotion.mdc`). Do not push to `main` or merge the promotion PR unless you own production releases.

Anything a PR leaves out of scope goes in a `parking-lot` issue (form: `.github/ISSUE_TEMPLATE/parking-lot.yml`; workflow: `.cursor/skills/parking-lot/SKILL.md`), so the next session finds it.

Dependabot also targets `sandbox`; when an upgrade breaks, follow "Dependency upgrades" in [AGENTS.md](./AGENTS.md).

## Adding Content

Where each kind of content lives. The folder layout is in [README.md](./README.md#project-structure); the JSON files are described in [`data/README.md`](./data/README.md).

### About / Contact

The copy is in `app/about/page.tsx` and `app/contact/page.tsx`; the email address and profile URLs come from `SITE` in `lib/site.ts`.

### Blog Posts

- Usually synced from Medium: `npm run sync:medium` (see `scripts/blog/README.md`). Synced posts carry `source: medium` and are refreshed on every run; add a field name to `pinned:` to keep a hand edit (e.g. `pinned: [title, excerpt]`).
- Hand-written posts: create `content/blog/<slug>.md` (the filename is the URL slug). Frontmatter: `title`, `date` (`YYYY-MM-DD`), `excerpt`; optional `subtitle`, `dek`, `mediumUrl`, `heroImage`, `heroAlt`, `tags`, `readingTime`, `moreSections`. The sync never overwrites a post without `source: medium`.

  ```markdown
  ---
  title: "Your Post Title"
  date: "2024-01-15"
  excerpt: "A brief description"
  tags: [Leadership, Frameworks]
  ---

  Your content here...
  ```
- `tags` drive the topic chips and the `/blog?topic=` filter. Put post images in `public/images/blog/<slug>/` (the CSP doesn't allow Medium's image CDN).

### Projects

Edit `data/projects.json` (themes, each with its artifacts). A theme with `"draft": true` stays hidden from the site until it holds real work.

Case-study pages live in `content/projects/<slug>.md` and render at `/projects/<slug>/`, listed under the theme whose `id` matches their `theme:`. Frontmatter, figures, archiving and source backups are documented in [`content/projects/README.md`](./content/projects/README.md); the end-to-end workflow for building a page from public links is `.cursor/skills/project-page-archive/SKILL.md`.

### Links

Edit `data/links.json` (categories, each with link objects: `id`, `title`, `url`, optional `description`).

### Certifications & Learning

Edit `data/learning/learning.json` (education, accomplished certification groups, planning goals).  
Badge images live under `public/badges/`; the badge pipelines (`npm run badges:*`) are described in `scripts/README.md` and each folder's `INSTRUCTIONS.md`.

### Hub

Edit `data/hub/hub.json`.

### Xanga mode and playlists

Applets are registered in `components/xanga/applets/registry.tsx`. SoundCloud playlists live in `data/music.json` `playlists`: `vibe` (the Vibe Tunes applet), and `disco` and `winter` (Disco mode's DJ stand, by season); shared code is `lib/playlists.ts`, `lib/usePlaylist.ts` and `components/music/`.

### V2ME

`data/v2me.json` is the blank **template** every visitor starts from. Edits made on the page stay in the visitor's browser (localStorage, with JSON download/upload) and never change the repo; edit the JSON only to change the template.  
`vision` is an object `{ id, title, description }` (legacy string vision is migrated on load).

### Release Notes

`data/releases.json` is generated from git history by `npm run releases`; never edit it by hand. Overrides go in `content/releases/releases.yml` and release summaries in `content/releases/<id>.md` (spec: `docs/specs/release-notes-timeline.md`).

### Holiday card

The card's words, page hints and name rules are in `data/greetings.json` (spec: `docs/specs/greeting-card.md`). It shows while `FEATURES.greetingsCard` in `lib/features.ts` is on.

### Page intros

Every page that uses `PageHeader` (About, Hub, Links, Learning, Projects, V2ME, Blog, Contact, Release Notes) has a one- or two-sentence intro, passed as a plain string to `description`. Don't wrap it in your own `<p>` or size classes; `PageHeader` handles the styling so every intro looks the same. Home opens with a name and bio instead and doesn't follow this pattern.

**Template:** *what it is → how it's organized → what you can do.*

1. **Sentence 1, what and scope:** start with a concrete noun phrase that says what the page holds, in first person where it's mine ("My degrees, certifications, and…", "The apps, services, and docs I use…"). Never open with "A collection of", "A curated…", or "My journey".
2. **Sentence 2, how it's organized and what you can do:** name the real groupings the visitor is about to see (match the section headings, or give their range: "from AI and writing to data and DevOps"), then the main action (open a login, edit in place, download JSON, read the full article).

**Rubric:** score each criterion 0–2. Ship at **11/12 or higher with no zeros**; otherwise rewrite and score again.

| # | Criterion | 2 means… |
|---|-----------|----------|
| 1 | Purpose | The first clause says what the page is and whose it is. |
| 2 | Accuracy | Every claim matches what's on the page (section names, actions, sources). Nothing promised that isn't there. |
| 3 | Structure cue | It tells the reader how the page is organized, so the headings below feel expected. |
| 4 | Specificity | Concrete nouns, not filler like "collection", "curated", "journey", "living", "various", "insights", "presence". |
| 5 | Concision | 18–40 words, at most two sentences, scannable at a glance. |
| 6 | Voice & mechanics | Follows the template, present tense, consistent first person, full sentences ending in a period, no dashes (use commas, colons, semicolons), and unfamiliar terms named (e.g. "Salesforce's V2MOM framework"). |

When a page's content changes (new sections, new actions), re-check its intro against criteria 2 and 3.

## Scripts

Every `npm run` script is listed in [`scripts/README.md`](./scripts/README.md).

Domain and HTTPS setup: [DEPLOYMENT.md](./DEPLOYMENT.md). Security reporting: [SECURITY.md](./SECURITY.md).
