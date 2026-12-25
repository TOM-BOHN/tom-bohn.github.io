# Agent instructions — tom-bohn.github.io

Personal site: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS **4**, Node 24+, static export to GitHub Pages (`thomaslbohn.com`).

This file loads in every session, so it holds only the gates, how to run a session, and where to read the rest. Put a new detail in its home doc (map: `.cursor/skills/docs-refresh/SKILL.md`), not here.

## Hard gates

- PRs target **`sandbox`**; never push to `main`. Merging to `sandbox` may open a **sandbox → main** promotion PR for human review, and merging that deploys (`.cursor/rules/sandbox-to-main-promotion.mdc`).
- Required checks: `npm run build`, `npm run lint`, `npm test` and `npm run docs:check`. Changed shared UI: also `npm run site:check` (the built pages in a browser: crashes, accessibility, key flows, page weight); `-- --update-budget` only when added weight is intended. Changed `content/projects/`, `data/projects.json` or their images: also `npm run projects:check`. CI runs all of them.
- **Deploy** ("deploy", "ship", "push to prod") only when asked, by `.cursor/skills/deploy/SKILL.md`. The request approves that one promotion merge.
- **Review before every PR**, at the tier below: `.cursor/skills/code-standards-review/SKILL.md` when code changes, and `.cursor/skills/ux-design-review/SKILL.md`, in the browser, when visitors will see a change. Refactor what they find in the area you touched. The PR body names the tier and what was fixed or deferred.
- **Generated files are never hand-edited**: `scripts/agent-hooks/generated-files.json` lists them with the command to run. In Claude Code, hooks (`.claude/settings.json`) refuse those edits and pushes to `main`, and lint each edited file. Do what a refusal says; don't work around it.
- **Never commit or publish `archive/`** here. It is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive`; after every capture run, commit and push the new captures there without asking (`.cursor/skills/project-page-archive/SKILL.md`, Step 3b).

## Session economy (spend less per change)

Cost grows with session length, because every turn re-reads the whole context.

- **One feature per session.** After a merge or a deploy, say so in one line and suggest a fresh session for the next feature. Don't re-read files or re-run checks already done.
- **Batch.** Several fixes listed together go on one branch, in one PR, with one review pass and at most one deploy.
- **Parking lot.** Anything left out of scope becomes a `parking-lot` GitHub issue, not loose text; at the start of a session, pick up the open ones that touch your area (`.cursor/skills/parking-lot/SKILL.md`).
- **Done means merged into `sandbox`, not shipped.** Say what is waiting there (`git log --oneline origin/main..origin/sandbox`); one deploy ships all of it.
- **Scale reviews to the change.** The user's words win ("skip reviews", "quick self-review", "full review"). Otherwise:

  | Tier | When | What it costs |
  |------|------|---------------|
  | **Skip** | User said so, or docs / copy / data-only (JSON, Markdown) with no code | Required checks only (build, lint, test) |
  | **Quick** | Small fix or visual tweak: a few files, no new or changed shared component, hook, model or page | Reread your own diff against the skill's standard headings; for a visual change, one screenshot of the changed page at desktop and phone in the theme it affects. No subagents |
  | **Full** | Structural: a new page, component, hook or model, a change to shared UI (`components/ui/`, chrome, theme tokens), a refactor, or many files | Both skills in full, all themes and widths; subagent reviewers allowed |

  Unsure between Quick and Full: ask in one line, or pick Full for anything shared. Subagent reviewers (`.claude/agents/`: `code-standards-reviewer`, `ux-design-reviewer`, `content-reviewer`) run on Full only.

## Read before you change…

| Changing | Read first |
|----------|------------|
| Any component, page, hook, style or helper | [`docs/SHARED-PARTS.md`](docs/SHARED-PARTS.md): what to reuse, and the UI and V2ME conventions. Search it for the part or area; no need to read it all |
| How the site fits together: layers, saved state, Share links, stacking order, outside services; adding a page, theme, season or setting | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Update it in the same PR when you add a storage key, z-index layer, outside host or Share key |
| Data or content: which file owns which fact | [`data/README.md`](data/README.md#who-owns-what), [`CONTRIBUTING.md`](CONTRIBUTING.md#adding-content) |
| Page intros (`PageHeader` `description`) | [`CONTRIBUTING.md`](CONTRIBUTING.md#page-intros): rubric, ship at 11+/12 |
| Site copy that explains how the site works | `docs/site-content.json`: add or update its entry in the same PR |
| Stars, Disco, seasons, Share links, holiday card, Release Notes | the feature's spec in `docs/specs/` |
| Project pages | `.cursor/skills/project-page-archive/SKILL.md`; from `MsDS-*` repos, `.cursor/skills/ds-project-pages/SKILL.md` |
| Illustrations; drawings on the bio picture | `.cursor/skills/artist-hand-drawn/SKILL.md`; `.cursor/skills/photo-face-fit/SKILL.md` and `docs/plans/bio-picture-dress-up.md` |
| Blog posts synced from Medium | `.cursor/rules/medium-blog-sync.mdc` |
| Dependencies | `.cursor/skills/dependabot-upgrade/SKILL.md`. Never a forever-ignore; TypeScript stays on 6.0.x until #109 |
| Scripts, badge pipelines | [`scripts/README.md`](scripts/README.md): every npm script and shared helper |
| Docs | `.cursor/skills/docs-refresh/SKILL.md` |
| Speed; a whole-site audit | `.cursor/skills/perf-review/SKILL.md`; `.cursor/skills/site-audit/SKILL.md` |
| Outside links: the link check's tracking issue, a dead link | `.cursor/skills/link-review/SKILL.md` |
| Cloud build and screenshots | `CLOUD.md` |
| What to work on next | `docs/plans/improvement-roadmap.md` (tracking issue #425); refactoring, `docs/plans/refactoring-plan.md` |

Skills are also linked at `.claude/skills/`.

## Rules that break most easily

- Look for a shared part first; solve a design problem with a shared part or data, never a special case for one item.
- Components import types and helpers from `lib/*Model.ts`, never from the loaders that read files.
- Colors and spacing are theme tokens. Xanga restyles through tokens and `theme-*` hook classes, never `!important` or class-name matching.
- Email, profile URLs and page metadata come from `lib/site.ts`; content dates go through `lib/dates.ts` (a bare `new Date('YYYY-MM-DD')` shows the day before in US time zones).
- Visitors' data stays in their browser. V2ME plans never go into the repo or a Share link.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
