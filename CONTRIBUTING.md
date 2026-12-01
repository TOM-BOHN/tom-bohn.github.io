# Contributing

This is a personal website, but suggestions and bug reports are welcome via issues or pull requests.

For a page map and doc index, see [SITE.md](./SITE.md) (site reader).

## Development Setup

1. Use **Node.js 20+** (`.nvmrc` / `engines`)
2. Clone the repository
3. Install dependencies: `npm install`
4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

Before opening a PR, run:

```bash
npm run build
```

`npm run build` is the hard gate used by promotion CI. `npm run lint` is informational and may report pre-existing findings unrelated to your change.

## Tech Stack

- **Framework**: Next.js 16 (App Router, `output: 'export'`)
- **Language**: TypeScript 6.0
- **UI**: React 19 + Tailwind CSS 4
- **Icons**: react-icons **^5.7** (Fa fallbacks for brands dropped from Simple Icons — see #101)
- **Content**: Markdown (remark / react-markdown) with sanitize-html
- **Drag & Drop**: @dnd-kit (V2ME)
- **Fonts**: Next.js font optimization (Open Sans)

## Branching

1. Branch from `sandbox` (not `main`).
2. Open PRs targeting **`sandbox`**.
3. After merge, automation validates the build and may open a **sandbox → main** promotion PR for human review. Do not push to `main` or merge the promotion PR unless you own production releases.

Dependabot also targets `sandbox`. If an upgrade fails `npm run build`, open a `migrate: …` issue and land a dedicated migration PR — do not forever-ignore. See `.cursor/skills/dependabot-upgrade/SKILL.md`. Temporary ignores (TypeScript majors → #109) must stay linked to open tracking issues.

## Project Structure

```
tom-bohn.github.io/
├── app/                  # App Router pages (about, blog, certifications, contact, hub, links, projects, v2me)
├── components/           # Feature folders + shared PageShell / PageHeader / ExpandCollapseControls
├── lib/                  # JSON/Markdown loaders (blog, hub/learning, links, projects, v2me, json helper)
├── data/                 # Site JSON (hub, learning, links, projects, v2me, badges, medium-homepage)
├── content/blog/         # Markdown posts
├── scripts/              # Medium sync, icons/OG, badge pipelines (+ scripts/_shared helpers)
├── public/               # Static assets
└── .github/              # deploy + promote-sandbox-to-main workflows, dependabot.yml
```

## Adding Content

### Blog Posts

- Create markdown in `content/blog/` as `YYYY-MM-DD-title.md`
- Frontmatter: `title`, `date`, `excerpt`, optional `mediumUrl`
- Or sync from Medium: `npm run sync:medium`

### Projects

Edit `data/projects.json` (theme → artifacts structure). Legacy flat arrays are ignored by the loader.

### Links

Edit `data/links.json` (category → link arrays).

### Certifications & Learning

Edit `data/learning/learning.json` (education, accomplished certification groups, planning goals).  
Badge images live under `public/badges/`; pipelines:

```bash
npm run badges:credly
npm run badges:accredible
npm run badges:trailhead
```

See `scripts/README.md` and each folder’s `INSTRUCTIONS.md`.

### Hub

Edit `data/hub/hub.json`.

### V2ME

Edit `data/v2me.json`, or use the on-page editor and JSON download/upload.  
`vision` is an object `{ id, title, description }` (legacy string vision is migrated on load).

### Page intros

Every page that uses `PageHeader` (Hub, Links, Learning, Projects, V2ME, Blog, Contact) has a one- or two-sentence intro, passed as a plain string to `description`. Don't wrap it in your own `<p>` or size classes; `PageHeader` handles the styling so every intro looks the same. Home and About open with a name and bio instead and don't follow this pattern.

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

| Script | Purpose |
|--------|---------|
| `npm run sync:medium` | Import missing Medium posts + refresh homepage featured links |
| `npm run generate:icons` | Rebuild favicon / PWA PNGs |
| `npm run generate:og-image` | Rebuild Open Graph image |
| `npm run badges:credly` | Credly badge pipeline |
| `npm run badges:accredible` | Accredible pipeline |
| `npm run badges:trailhead` | Trailhead pipeline |

Shared helpers: `scripts/_shared/download-image.js`, `scripts/_shared/fs-json.js`.

## Building for Production

```bash
npm run build
```

Static files land in `out/` for GitHub Pages. See `DEPLOYMENT.md` for domain and HTTPS setup. Security reporting: `SECURITY.md`.
