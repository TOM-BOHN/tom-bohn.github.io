# Agent instructions — tom-bohn.github.io

Personal site: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS **4**, static export to GitHub Pages (`thomaslbohn.com`).

## Hard gates

- PRs target **`sandbox`**, never push straight to `main`.
- Required check: `npm run build` (static export → `out/`). `npm run lint` is informational only.
- Project pages: `npm run projects:check` must pass (CI: `.github/workflows/project-pages.yml` on PRs touching `content/projects/`, `public/images/projects/`, `data/projects.json`, or `scripts/projects/`).
- Promotion: merge to `sandbox` → CI may open **sandbox → main** for human review → merge to `main` deploys. Details: `.cursor/rules/sandbox-to-main-promotion.mdc`.
- Cloud Agent build/UI screenshot process: `CLOUD.md`.

## Architecture map

| Area | Path | Notes |
|------|------|--------|
| Routes | `app/` | Home, about, blog, certifications, contact, hub, links, projects, v2me |
| UI | `components/` | Feature folders (`about/`, `blog/`, `home/`, `hub/`, `links/`, `projects/`, `v2me/`, `xanga/`) + shared chrome |
| Shared chrome | `PageShell`, `PageHeader`, `ExpandCollapseControls` | Prefer these over copying stars/nebula + ⟩ TITLE blocks |
| UI primitives | `components/ui/` | `CollapsiblePanel` (accessible accordion), `SmartLink` (internal vs new-tab), `BrandAvatar` (+ `lib/brands.tsx` registry), `SectionHeading`, `IconBadge` / `IconHeading` (card icon + title), `EmptyState`, `icons.tsx`, `buttonStyles.ts` |
| Navigation | `lib/nav.ts` | `NAV_SECTIONS` feeds the header and the footer page list; add a page there once |
| Site identity | `lib/site.ts` | `SITE` (email, profile URLs, description, issues URL), `mailto()`, `VIP_MAILTO`, `pageMetadata()` for per-page canonical/OG (detail pages pass `image` + `type: 'article'`), `PERSON_JSON_LD`; structured data renders through `components/seo/JsonLd.tsx` |
| Data loaders | `lib/` | Thin JSON/Markdown loaders; shared `lib/json.ts` `readJsonFile` |
| Site JSON | `data/` | Hub, learning, links, projects, v2me, music (Xanga Vibe Tunes), badges, Medium homepage |
| Blog posts | `content/blog/` | `<slug>.md` + frontmatter; sync via `npm run sync:medium` (images → `public/images/blog/<slug>/`; `source: medium` posts are refreshed, `pinned:` keeps hand edits; see `scripts/blog/README.md`) |
| Project pages | `content/projects/` | Child pages at `/projects/<slug>/`; archived images/screenshots in `public/images/projects/<slug>/` via `npm run projects:archive`; cited sources backed up privately to git-ignored `archive/sources/` via `npm run projects:sources` (never commit that folder here or publish it; `archive/` is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive`; agents **must** commit and push new captures there after every capture run, without asking: see the skill's Step 3b) (see `content/projects/README.md`) |
| Scripts | `scripts/` | Medium, icons/OG, badge pipelines; shared helpers in `scripts/_shared/` |
| Static assets | `public/` | Icons, images, badges, education |

### Data ownership (don’t invent parallel files)

- Certifications & learning → `data/learning/learning.json` (+ `getLearningData()` in `lib/hub.ts`)
- Hub → `data/hub/hub.json`
- Links → `data/links.json`
- Projects → `data/projects.json` (themes + artifacts); per-project case studies → `content/projects/<slug>.md` (`theme:` matches a theme id)
- Xanga Vibe Tunes playlist → `data/music.json` (applets registered in `components/xanga/applets/registry.tsx`)
- Homepage featured GitHub repos → `data/featured-repos.json`
- Homepage featured Medium articles → `data/medium-homepage.json` (written by `npm run sync:medium`; don't hardcode Medium URLs)
- V2ME → `data/v2me.json` is the blank **template** (`vision` is an **object** `{ id, title, description }`; legacy string vision is migrated by `normalizeV2Me` in `lib/v2meModel.ts`). Visitors' edits live in their browser's localStorage (`v2me-plan`), never in the repo
- Placeholder project themes stay in `data/projects.json` with `"draft": true` (hidden from the site) until they hold real work
- There is no live `data/certifications.json` / `lib/certifications.ts` — removed as dead code

### V2ME

- List sections (Values / Methods / Obstacles / Measures) share `components/v2me/SortableMarkdownListSection.tsx`; keep wrappers thin. All five sections use the `V2MeSection` frame (h2 > button with `aria-expanded`, inert body).
- `lib/v2meModel.ts` holds the types and validation with no Node imports, so client code can use it; `lib/v2me.ts` is the build-time loader.
- Page-level expand/collapse uses **React state + incrementing tokens** (`expandItemsToken` / `collapseItemsToken`) — do not reintroduce `window` CustomEvents.
- JSON upload must accept object-shaped `vision`, not only legacy strings.

## Dependency upgrades

Configured in `.github/dependabot.yml` (targets `sandbox`).

**Convention when an upgrade breaks:** do not forever-ignore. Open a `migrate: …` issue → fix in a dedicated PR (`Fixes #N`) → remove any temporary ignore. Full workflow: `.cursor/skills/dependabot-upgrade/SKILL.md` (rule: `.cursor/rules/dependabot-upgrades.mdc`). Issue form: `.github/ISSUE_TEMPLATE/blocked-dependency-upgrade.yml`.

Current temporary ignores (each must stay linked to an open issue):

- **TypeScript majors** — TS 7 builds but hard-crashes `npm run lint` (`typescript-eslint` unsupported). On **6.0.x**. Tracking: **#109**.

`tailwindcss` majors are unblocked (v4 migration closed #102). `react-icons` is unblocked (Fa fallbacks for removed Si* brands; see #101). Excluded from catch-all group (solo PRs, not ignored): `tailwindcss`, `typescript`, `@types/node`. GitHub Actions majors are grouped monthly and reviewed on CI.

## Content / automation pointers

- Dependabot / blocked upgrades: `.cursor/skills/dependabot-upgrade/SKILL.md` + `.cursor/rules/dependabot-upgrades.mdc`
- Project pages from public sources (gather links → `npm run projects:sources` → figures → product-first page): `.cursor/skills/project-page-archive/SKILL.md` (also linked at `.claude/skills/`)
- Data Science project pages from the public `MsDS-*` repos (`npm run projects:ds` → read `brief.md` → what/why/how/results page → `--publish` figures → push the archive): `.cursor/skills/ds-project-pages/SKILL.md` (also linked at `.claude/skills/`)
- Medium blog sync workflow: `.cursor/rules/medium-blog-sync.mdc` + `npm run sync:medium`
- Badge pipelines: `npm run badges:credly` / `badges:accredible` / `badges:trailhead` (see `scripts/README.md`)
- Page intro copy (`PageHeader` `description`): template + 12-point rubric in `CONTRIBUTING.md` → "Page intros"; ship at 11+/12
- Human docs: `SITE.md` (site reader), `README.md`, `CONTRIBUTING.md`, `QUICKSTART.md`, `DEPLOYMENT.md`, `SECURITY.md`
- Runtime: Node **20+** (`.nvmrc`, `engines`). TypeScript is currently **6.0**; TS **7** is deferred until `typescript-eslint` supports it ([#109](https://github.com/TOM-BOHN/tom-bohn.github.io/issues/109)).

## Prefer when editing UI

- Reuse `PageShell` + `PageHeader` for page chrome.
- Reuse `ExpandCollapseControls` for expand/collapse button pairs.
- Accordions: `CollapsiblePanel` + `useExpandedSet` (`lib/useExpandedSet.ts`); keep links and controls in its `actions` slot, never inside the toggle button.
- New pages export `metadata = pageMetadata({ title, description, path })` so each gets its own canonical URL; don't hardcode the email or profile URLs (use `SITE`).
- Format content dates with `formatContentDate` (`lib/dates.ts`), months/periods with `formatContentMonth` / `formatPeriod`; `new Date('YYYY-MM-DD').toLocaleDateString()` shows the previous day in US time zones.
- Card lists (Blog, Links, Projects) filter with `useListFilter` (`lib/useListFilter.ts`: `?q=` text + `?topic=` keyword) and the shared `ListFilter` bar (`components/ui/ListFilter.tsx`); a new card list reuses them. Other query-string state uses `useUrlParam` / `replaceUrlParam` (`lib/useUrlParam.ts`).
- Project status labels come from `lib/projectStatus.ts` (client-safe; `lib/projects.ts` reads files and can't be imported by client components).
- localStorage goes through `lib/localStore.ts` (`useSyncExternalStore`-friendly); clipboard buttons use `useCopyToClipboard` with a `role="status"` message.
- Detail pages (blog post, project) pass `titleAsLabel` to `PageHeader` so their own title is the page's only `<h1>`.
- Prefer types from `lib/*` over re-declaring the same interfaces in components.
