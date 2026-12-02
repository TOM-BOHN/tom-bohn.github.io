# Site reader

Orientation for humans (and agents) reading this repository and the live site at [thomaslbohn.com](https://thomaslbohn.com).

## Live pages

| Path | Purpose | Nav section | Primary data / content |
|------|---------|-------------|------------------------|
| `/` | Home — intro + featured Medium articles | Main | `data/medium-homepage.json` |
| `/about` | Background and narrative | Main | `app/about/page.tsx` |
| `/blog` | Post index with topic filter (`?topic=<tag>`) | Main | `content/blog/*.md` via `lib/blog.ts` |
| `/blog/[slug]` | Article summary + sticky sidebar, link to full post on Medium | Main | same (images in `public/images/blog/<slug>/`) |
| `/contact` | Email / LinkedIn / Hub | Main | `app/contact/page.tsx` |
| `/hub` | Linktree-style presence | Explore (open) | `data/hub/hub.json` |
| `/links` | Tools & docs directory | Explore (open) | `data/links.json` |
| `/certifications` | Education, credentials, goals | Explore (open) | `data/learning/learning.json` |
| `/projects` | Theme → artifact portfolio | VIP + Beta | `data/projects.json` |
| `/projects/[slug]` | Project case study (figures, archive gallery, Sources) | VIP + Beta | `content/projects/*.md` via `lib/projectPages.ts` |
| `/v2me` | Interactive V2MOM planner | VIP + Beta | `data/v2me.json` (+ in-browser edit/export) |

Themes: light, dark, and Xanga (header tray). Xanga mode adds sidebar applets (registry: `components/xanga/applets/registry.tsx`); the Vibe Tunes playlist lives in `data/music.json`. New visitors start in **dark**; a choice made with the header toggle (or the home page "Try Xanga Mode" card) is stored in `localStorage` and applied before first paint by an inline script in `app/layout.tsx`.

The header menu is grouped into the three nav sections above (`navSections` in `components/Header.tsx`). VIP + Beta pages get a lock icon and a "VIP" hover badge. That's a label, not access control: the domain is DNS-only on Cloudflare, so every page is served straight from GitHub Pages (see DEPLOYMENT.md → "Cloudflare Access and VIP pages").

## Doc map (start here)

| Doc | When to use it |
|-----|----------------|
| [README.md](./README.md) | Product overview, stack, branching, content table |
| [QUICKSTART.md](./QUICKSTART.md) | Fastest path to run and edit content |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Setup, PR target (`sandbox`), content schemas |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Pages deploy, DNS, HTTPS |
| [SECURITY.md](./SECURITY.md) | Vulnerability reporting |
| [AGENTS.md](./AGENTS.md) | Cursor/Cloud agent invariants and footguns |
| [CLOUD.md](./CLOUD.md) | Cloud Agent build / screenshot workflow |
| [data/README.md](./data/README.md) | JSON layout under `data/` |
| [data/learning/README.md](./data/learning/README.md) | Certifications & Learning data + badge wiring |
| [content/projects/README.md](./content/projects/README.md) | Project page frontmatter, figures, archiving, source backups |
| [scripts/README.md](./scripts/README.md) | Medium sync, project archiving, icons/OG, badge pipelines |
| [scripts/blog/README.md](./scripts/blog/README.md) | Medium sync details, frontmatter, env vars |

## Branching in one line

Work lands on **`sandbox`** → CI build gate → human-reviewed **sandbox → main** promotion → GitHub Pages deploy from **`main`**.

## Shared UI building blocks

Prefer these over copying page chrome:

- `components/PageShell.tsx` — stars/nebula + content column
- `components/PageHeader.tsx` — role typewriter + ⟩ TITLE + actions
- `components/ExpandCollapseControls.tsx` — expand/collapse control pair
- `formatContentDate` in `lib/dates.ts` — use for content dates (avoids the off-by-one-day `new Date('YYYY-MM-DD')` bug)

Page-level expand/collapse is **React state / tokens** (Hub, Links, Learning, Projects, V2ME), not `window` CustomEvents.
