# Agent instructions — tom-bohn.github.io

<!-- docs-check: ignore data/certifications.json lib/certifications.ts brief.md (removed files named on purpose; a capture output) -->

Personal site: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS **4**, static export to GitHub Pages (`thomaslbohn.com`).

**How the site fits together** (layers, deploy flow, saved state, URL state, stacking order, outside services, how to add a page / theme / season / light / shared setting): [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Update it in the same PR when you add a storage key, a z-index layer, an outside host or a Share key. When site copy starts explaining how the site works (About, an intro, help text, a tour), add it to [`docs/site-content.json`](docs/site-content.json) in the same PR; that manifest is how stale on-site explanations get caught.

## Hard gates

- PRs target **`sandbox`**, never push straight to `main`.
- Required checks: `npm run build` (static export → `out/`), `npm run lint`, `npm test` and `npm run docs:check` (docs and `docs/site-content.json` name only files that exist). CI (`.github/workflows/ci.yml`) runs all four on every PR to `sandbox`, plus `npm run site:check` (the built pages in a browser: crashes, accessibility, key flows, page weight); run it after a change to shared UI, and `-- --update-budget` only when added weight is intended.
- Project pages: `npm run projects:check` must pass (CI: `.github/workflows/project-pages.yml` on PRs touching `content/projects/`, `public/images/projects/`, `data/projects.json`, or `scripts/projects/`).
- Promotion: merge to `sandbox` → CI may open **sandbox → main** for human review → merge to `main` deploys. Details: `.cursor/rules/sandbox-to-main-promotion.mdc`.
- **Deploy** ("deploy", "ship", "push to prod"): follow `.cursor/skills/deploy/SKILL.md` (also linked at `.claude/skills/`): refresh the Release Notes (`npm run releases` → `releases:shots` → `releases`), merge that to `sandbox`, then merge the promotion PR. The user's deploy request is the approval for that one promotion merge.
- **Hooks** (`.claude/settings.json` → `scripts/agent-hooks/`) refuse hand edits to generated files and pushes to `main` in Claude Code, and lint each edited file. A new generated file joins `scripts/agent-hooks/generated-files.json`. Don't work around a refusal; do what it says.
- Cloud Agent build/UI screenshot process: `CLOUD.md`.
- **Standards are always enforced, at a depth that fits the change** (tiers in "Session economy" below). Before any PR that changes code, review it with `.cursor/skills/code-standards-review/SKILL.md` (reusable configurable components, DRY, separation of concerns, structure over special cases, less code) and refactor what it finds in the area you touched. Before any PR that changes what visitors see, also run `.cursor/skills/ux-design-review/SKILL.md` in the browser. Claude Code can run either as an independent subagent (`code-standards-reviewer`, `ux-design-reviewer` in `.claude/agents/`; `content-reviewer` checks claims, dates and intros), on full reviews only. Report the review tier and findings fixed or deferred in the PR body.

## Session economy (spend less per change)

Long sessions re-read their whole context on every turn, so cost grows with session length, not just with the work. Keep sessions short and the work batched.

- **One feature per session.** When a feature is merged, or after any deploy, say so in one line and suggest starting a fresh session for the next feature rather than carrying on here. Don't re-read files or re-run checks already done in this session.
- **Batch.** When the user lists several fixes ("fix A, B and C, then ship once"), do them on one branch, in one PR, with one review pass and at most one deploy. Don't open a PR or deploy per item.
- **Parking lot.** Anything left out of scope (a deferred finding, a follow-up, an owner decision) becomes a `parking-lot` GitHub issue, not loose text in a PR body or closing message; at the start of a session, pick up the open ones that touch your area. How: `.cursor/skills/parking-lot/SKILL.md` (also linked at `.claude/skills/`).
- **Deploy only when asked.** Finishing a change means merged into `sandbox`, not shipped. If the user says the deploy can wait ("hold the deploy", "don't ship yet"), stop at the `sandbox` merge and say what is waiting there (`git log --oneline origin/main..origin/sandbox`). When they ask to deploy, one deploy ships everything piled up on `sandbox`.
- **Scale reviews to the change.** Pick one tier, say which in the PR body. The user's words win: "skip reviews" → Skip, "quick self-review" → Quick, "full review" → Full. Otherwise pick by the change:

  | Tier | When | What it costs |
  |------|------|---------------|
  | **Skip** | User said so, or docs / copy / data-only (JSON, Markdown) with no code | Required checks only (build, lint, test) |
  | **Quick** | Small fix or visual tweak: a few files, no new or changed shared component, hook, model or page | Reread your own diff against the skill's standard headings; for a visual change, one screenshot of the changed page at desktop and phone in the theme it affects. No subagents |
  | **Full** | Structural: a new page, component, hook or model, a change to shared UI (`components/ui/`, chrome, theme tokens), a refactor, or many files | Both skills in full, all themes and widths; subagent reviewers allowed |

  When unsure between Quick and Full, ask in one line or pick Full for anything shared.

## Architecture map

| Area | Path | Notes |
|------|------|--------|
| Routes | `app/` | Home, about, blog, certifications, contact, greetings, hub, links, projects, releases, v2me, `feed.xml` (RSS), `app/sitemap.ts`, `app/robots.ts` |
| UI | `components/` | Feature folders (`about/`, `blog/`, `contact/`, `home/`, `hub/`, `links/`, `projects/`, `releases/`, `share/` (`ShareMenu`, `ShareButton`, `useShareLink`, and `UrlStateHost` + `UrlStateBanner`, which apply a link and say how it went), `v2me/`, `xanga/`, `starfield/` for the star field and Disco mode (its seasons: `DISCO_SEASONS` in `lib/discoSeasonModel.ts`, art in `starfield/seasons.tsx`, `FEATURES.discoSeason` / `seasonPicker`; never branch on a season id, add a field or art instead; spec `docs/specs/disco-seasons.md`), `music/` for the shared SoundCloud player, `greetings/` for the holiday card at `/greetings/` (its words, page hints and name rules in `data/greetings.json`, `lib/greetingModel.ts`; spec `docs/specs/greeting-card.md`), `scene/` for `SceneHost`, which shows a page's scene (`PAGE_SCENES` in `lib/sceneModel.ts`) without saving it, `illustration/` for the hand-drawn ink style: `ink.tsx` filters, patterns, palette and line weights, mount `<InkDefs />` once; spec in `docs/specs/star-controls.md` 6d) + shared chrome (`header/` holds the Header's nav and theme menu; `seo/`) |
| Shared chrome | `PageShell`, `PageHeader`, `ExpandCollapseControls` | Prefer these over copying stars/nebula + ⟩ TITLE blocks |
| UI primitives | `components/ui/` | `CollapsiblePanel` (accessible accordion: `variant` section/item, `leading` slot before the title, `actions` slot, `bodyOverflow`), `SmartLink` (internal vs new-tab; the only place `target="_blank"` may appear, lint-enforced), `TagChip`, `JumpBar` (sticky "On this page" bar; `onNavigate`), `ListFilter` + `NoMatches`, `EmptyState` (`variant` card/inline), `LinkTile` (brand-avatar link tile), `StatusBadge` (tones), `ProgressBar`, `SegmentedControl`, `RangeSlider`, `HeaderPopover`, `Timeline` (`TimelineAxis`/`TimelineYear`), `LabeledList`, `TitledCard` / `AccentCard` (`glassCardClass`; `glassPanelClass` for a static section container: About, the Home intro), `BrandAvatar` (+ `brands.tsx` registry), `CopyButton` + `CopyStatus` (the one copy button and its `role="status"` message), `PageTile` (+ `PAGE_TILE_GRID`; glass link to another page), `TerminalStatusCard` (404 and error recovery), `SectionHeading`, `IconBadge` / `IconHeading`, `ThemeIcon`, `ctaButtons.tsx`, `icons.tsx` |
| Detail pages | `components/ui/DetailPage.tsx` | `DetailHeader`, `DetailMetaBar` (ruled row under the title: facts, Share), `HeroFigure` (caption separate from alt), `DetailColumns` (sticky, height-capped sidebar), `DetailSection`, `RelatedLinkList`; shared by blog posts and project pages |
| Style constants | `components/ui/*Styles.ts`, `scrollOffsets.ts` | `buttonStyles.ts` (buttons, `inlineLinkClass` / `textLinkClass` / `textButtonClass`, `fieldFocusClass`, focus rings baked in), `cardStyles.ts` (`cardFrameClass`, `cardLinkClass`, `panelFrameClass` on `bg-surface`; `glassFrameClass` / `glassStaticFrameClass` / `glassCardLinkClass` (the glass card frame without padding) for a card straight on the page rather than inside a glass section, never a solid box on the sky, the one card fill shared with `.glass-card`), `textStyles.ts` (`eyebrowClass`, `chevronTitleClass`), `scrollOffsets.ts` (header and jump-bar offsets); Xanga applets use `components/xanga/applets/appletStyles.ts`. Theme hooks: `theme-card`, `theme-control`, `theme-dashed`, `theme-divider`, `theme-hover`, `theme-plain` (frame merges into the page box), `theme-quiet` (quiet secondary buttons), `theme-square`, `theme-well` (see `app/xanga.css`) |
| Navigation | `lib/nav.ts` | `NAV_SECTIONS` feeds the header and the footer page list; add a page there once |
| Site identity | `lib/site.ts` | `SITE` (email, profile URLs, description, issues URL), `mailto()`, `VIP_MAILTO`, `pageMetadata()` for per-page canonical/OG (detail pages pass `image` + `type: 'article'`), `PERSON_JSON_LD`; structured data renders through `components/seo/JsonLd.tsx` |
| Data loaders | `lib/` | Thin, synchronous JSON/Markdown loaders (`blog`, `projects`, `projectPages`, `hub`, `links`, `v2me`, `releases`); shared `lib/json.ts` `readJsonFile`, `lib/content.ts` (`listMarkdownSlugs`, `resolveContentFile`), `lib/markdown.ts` `renderMarkdown` (the one sanitized GFM pipeline) |
| Models | `lib/*Model.ts` | Client-safe types, labels, validation and pure helpers, no Node imports (`blogModel`, `projectModel`, `hubModel`, `linkModel`, `v2meModel`, `releaseModel`, `starfieldModel`); lint blocks `components/**` from importing loaders, and `lib/**` from importing components (a new fs loader joins the `no-restricted-imports` regex in `eslint.config.mjs`) |
| Hooks and helpers | `lib/` | State: `useExpandedSet`, `useExpandCollapseTokens` (page-level expand/collapse), `useListFilter`, `useUrlParam`, `localStore` → `useStoredString` / `useStoredJson` / `useLocalStorageChoice`, `useSessionFlag` (per-tab sessionStorage flags), `useCopyToClipboard`; `siteSettings.ts` lists the saved visitor settings that crash recovery resets. Effects: `useFetched` (abortable client fetch with loading/error), `useExitPresence` (`lib/usePresence.tsx`, exit animations), `useDismiss`, `useMediaQuery` (live media query; `usePrefersReducedMotion` builds on it), `useHydrated` (false until after hydration), `usePublishedHeight` (an element's height as a CSS variable, e.g. `--site-header-h`), `useCollapsibleHeight` (behind `CollapsiblePanel`). Pure: `collections.ts` (`groupBy`, `newestFirst`, `countKeywords`), `dates.ts` (date formatters; see "Prefer when editing UI"), `format.ts` (`plural`, `escapeMarkup`, `NEW_TAB_LABEL`), `theme.ts` (themes, first-paint script), `features.ts` (feature flags). URL deep links / Share: `urlState.ts` (parse/serialize/scopes), `starsUrl.ts` (the `stars=` key), `shareMessages.ts` (banner + menu copy), `applyUrlState.ts` (save a link's look), `urlHistory.ts` (`replaceState` without a navigation), `urlStateBanner.ts` + `bannerDismiss.ts`; UI in `components/share/` (spec `docs/specs/url-deep-link-state.md`) |
| Feature parts | `lib/`, `components/<feature>/` | Projects: `toProjectCard` (`lib/projectModel.ts`) → `ProjectCard` / `ProjectThumbnail`. Xanga applets: `appletStyles.ts`, fetches through `useFetched`, podcast feeds in `lib/podcasts.ts`. Release Notes charts: `ChartFigure` frame + `chartData.ts`, `GrowthChart`, `InvestmentImpactChart` |
| Site JSON | `data/` | Hub, learning, links, projects, v2me, music (Vibe Tunes + Disco playlists), badges, Medium homepage |
| Blog posts | `content/blog/` | `<slug>.md` + frontmatter; sync via `npm run sync:medium` (images → `public/images/blog/<slug>/`; `source: medium` posts are refreshed, `pinned:` keeps hand edits; see `scripts/blog/README.md`) |
| Project pages | `content/projects/` | Child pages at `/projects/<slug>/`; archived images/screenshots in `public/images/projects/<slug>/` via `npm run projects:archive`; cited sources backed up privately to git-ignored `archive/sources/` via `npm run projects:sources` (never commit that folder here or publish it; `archive/` is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive`; agents **must** commit and push new captures there after every capture run, without asking: see the skill's Step 3b) (see `content/projects/README.md`) |
| Scripts | `scripts/` | One table of every npm script in `scripts/README.md`. Shared helpers in `scripts/_shared/` (`fs-json`, `cli`, `sh`, `archive.js`, `download-image.js` with `fetchImage`, `badges.js`, and the build/serve/capture/diff set behind `releases:shots` and `refactor:*`); project-page scripts share `scripts/projects/_pages.js`; CI's tracking-issue script and body templates are in `scripts/ci/` |
| CI | `.github/` | `ci.yml` (PR gate: build, lint, tests, docs check), `deploy.yml`, `project-pages.yml`, `promote-sandbox-to-main.yml`; each installs through the composite `.github/actions/setup` (Node from `.nvmrc`, `npm ci`) |
| Static assets | `public/` | Icons, images, badges, education |

### Data ownership (don’t invent parallel files)

- Certifications & learning → `data/learning/learning.json` (+ `getLearningData()` in `lib/hub.ts`)
- Hub → `data/hub/hub.json`
- Links → `data/links.json`
- Projects → `data/projects.json` (themes + artifacts); per-project case studies → `content/projects/<slug>.md` (`theme:` matches a theme id; `featured:` puts the page on Home)
- SoundCloud playlists → `data/music.json` `playlists`: `vibe` (Xanga Vibe Tunes applet, registered in `components/xanga/applets/registry.tsx`) `disco` (Disco mode's DJ stand) and `winter` (the stand in Disco's Winter season). Shared code: `lib/playlists.ts`, `lib/usePlaylist.ts`, `components/music/`
- Release Notes (`/releases/`) → `data/releases.json`, generated by `npm run releases` from git history (never hand-edit); overrides in `content/releases/releases.yml`, release summaries in `content/releases/<id>.md`; client-safe types in `lib/releaseModel.ts`. Spec: `docs/specs/release-notes-timeline.md`
- Bio-picture face landmarks and shirt outline → `data/face.json` (measured on the profile photo; drawings fit to it through `lib/faceModel.ts`, shirts through `lib/shirtModel.ts`). Process: `.cursor/skills/photo-face-fit/SKILL.md` (also linked at `.claude/skills/`)
- Dark-theme star field → `data/starfield.json`; `npm run stars` regenerates `app/starfield-layers.css` and `components/starfield/starCount.ts` (never hand-edit; look lives in `app/starfield.css`, Disco mode in `app/disco.css`, the stand crew's dance moves in `app/stand-crew.css`, its Winter season in `app/winter.css` with a file per Winter light: `snow.css`, `santa.css`, `trees.css`, `elves.css`, and `winter-hat.css`). Specs: `docs/specs/star-controls.md`, `docs/specs/disco-seasons.md`
- Xanga Now Listening podcasts → `data/podcasts.json` (fetching and parsing in `lib/podcasts.ts`; applet fetches go through `lib/useFetched.ts`)
- Homepage featured GitHub repos → `data/featured-repos.json`
- Homepage featured Medium articles → `data/medium-homepage.json` (written by `npm run sync:medium`; don't hardcode Medium URLs)
- V2ME → `data/v2me.json` is the blank **template** (`vision` is an **object** `{ id, title, description }`; legacy string vision is migrated by `normalizeV2Me` in `lib/v2meModel.ts`). Visitors' edits live in their browser's localStorage (`v2me-plan`), never in the repo
- Placeholder project themes stay in `data/projects.json` with `"draft": true` (hidden from the site) until they hold real work
- There is no live `data/certifications.json` / `lib/certifications.ts` — removed as dead code

### V2ME

- The four list sections (Values / Methods / Obstacles / Measures) are rows of `LIST_SECTIONS` in `lib/v2meModel.ts` (title, subtitle, noun, `tracked`), rendered by `components/v2me/SortableMarkdownListSection.tsx`; add a section there, not as a wrapper file. Every entry, the vision included, is a `MarkdownItemCard` (h3 accordion, edit / preview). All five sections use the `V2MeSection` frame (h2 > button with `aria-expanded`, inert body).
- `lib/v2meModel.ts` holds the types and validation with no Node imports, so client code can use it; `lib/v2me.ts` is the build-time loader.
- Page-level expand/collapse uses **React state + incrementing tokens** (`itemTokens`, read with `useExpandCollapseTokens` in `lib/useExpandCollapseTokens.ts`) — do not reintroduce `window` CustomEvents.
- JSON upload must accept object-shaped `vision`, not only legacy strings; download and upload live in `lib/v2meFile.ts`.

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
- Hand-drawn illustrations (the "ink" style from the owner's style guide: kit in `components/illustration/ink.tsx`, where to put the wobble filter so animations stay smooth, verifying animation and frame rate, a release of its own): `.cursor/skills/artist-hand-drawn/SKILL.md` (also linked at `.claude/skills/`)
- Docs refresh (READMEs, developer docs, `docs/ARCHITECTURE.md`, specs, agent docs; quick **Check** after a batch of coding, or a phased **Full refresh**; one home per fact; `npm run docs:check` finds missing paths, unknown scripts and broken links, `-- --stale` ranks docs, and the on-site explanations in `docs/site-content.json`, by drift): `.cursor/skills/docs-refresh/SKILL.md` (also linked at `.claude/skills/`). First full refresh: `docs/plans/docs-refresh-plan.md`
- Medium blog sync workflow: `.cursor/rules/medium-blog-sync.mdc` + `npm run sync:medium`
- Badge pipelines: `npm run badges:credly` / `badges:accredible` / `badges:trailhead` (see `scripts/README.md`)
- Whole-site audit, graded against the last one (`npm run site:audit`): `.cursor/skills/site-audit/SKILL.md`; is a change faster or slower (`npm run site:perf`): `.cursor/skills/perf-review/SKILL.md` (both also linked at `.claude/skills/`)
- What to work on next (issues ranked by WSJF, in phases, with owner decisions): `docs/plans/improvement-roadmap.md`; tracking issue #425
- Bio-picture dress-up (Winter Disco) status and next steps: `docs/plans/bio-picture-dress-up.md`
- Site-wide refactoring (phased, one fresh session per phase; status table, safety net, findings register): `docs/plans/refactoring-plan.md`. Refactor PRs join the `refactoring` initiative in `content/releases/releases.yml`.
- Page intro copy (`PageHeader` `description`): template + 12-point rubric in `CONTRIBUTING.md` → "Page intros"; ship at 11+/12
- Human docs: `SITE.md` (site reader), `docs/ARCHITECTURE.md`, `README.md`, `CONTRIBUTING.md`, `QUICKSTART.md`, `DEPLOYMENT.md`, `SECURITY.md`
- Runtime: Node **24+** (`.nvmrc`, which CI reads, and `engines`). TypeScript pin: see "Dependency upgrades" above.

## Prefer when editing UI

- Reuse `PageShell` + `PageHeader` for page chrome.
- Reuse `ExpandCollapseControls` for expand/collapse button pairs.
- Accordions: `CollapsiblePanel` + `useExpandedSet` (`lib/useExpandedSet.ts`); keep links and controls in its `actions` slot (drag handles and icons before the title in `leading`), never inside the toggle button.
- Blog posts and project pages build from `components/ui/DetailPage.tsx`; a new detail page does too. Project cards go through `toProjectCard` → `ProjectCard`.
- Cards and tiles reuse `LinkTile`, `StatusBadge`, `cardStyles.ts` and `eyebrowClass` rather than retyping class strings.
- Xanga restyles shared components through theme tokens (`globals.css`: e.g. `link-muted` / `link-title` for links that light up on hover, `accent-heading`, the `--btn-*` tokens, `chip` / `chip-text` for tag chips, `toggle-*` for pressed toggles, `surface` for the one card fill) and the `theme-*` hook classes, never by matching class-name substrings or with `!important` (`app/xanga.css` header lists the hooks). A new card, chip or divider that should look like its siblings in Xanga uses `cardStyles.ts` or the same hook.
- Entrance fades: `fade-in-up` on load, `ScrollReveal` on scroll. Both hand the fade down past any box that holds a `.glass-card` or a `.glass` panel (`panelFrameClass`; `app/globals.css`), so a card's blur is there from the first frame; never fade a glass container with your own opacity animation or transition.
- Client fetches use `useFetched`; enter/exit animations use `useExitPresence`; group, sort and count lists with `lib/collections.ts`.
- New pages export `metadata = pageMetadata({ title, description, path })` so each gets its own canonical URL; don't hardcode the email or profile URLs (use `SITE`).
- Format content dates with `formatContentDate` (`lib/dates.ts`), months/periods with `formatContentMonth` / `formatPeriod`, date-times with `formatTimestamp`; `new Date('YYYY-MM-DD').toLocaleDateString()` shows the previous day in US time zones.
- Card lists (Blog, Links, Projects) filter with `useListFilter` (`lib/useListFilter.ts`: `?q=` text + `?topic=` keyword) and the shared `ListFilter` bar (`components/ui/ListFilter.tsx`); a new card list reuses them. Other query-string state uses `useUrlParam` / `replaceUrlParam` (`lib/useUrlParam.ts`).
- Project status labels, `PROJECT_STATUSES` and `FIGURE_HOSTS` come from `lib/projectModel.ts` (client-safe; `lib/projects.ts` / `lib/projectPages.ts` read files and can't be imported by components).
- Escape text for generated HTML/XML with `escapeMarkup` (`lib/format.ts`); the new-tab screen-reader text is `NEW_TAB_LABEL`.
- localStorage goes through `lib/localStore.ts` (`useSyncExternalStore`-friendly); clipboard buttons are `CopyButton` + `CopyStatus` driven by `useCopyToClipboard`.
- Detail pages (blog post, project) pass `titleAsLabel` to `PageHeader` so their own title is the page's only `<h1>`.
- Prefer types from `lib/*` over re-declaring the same interfaces in components.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
