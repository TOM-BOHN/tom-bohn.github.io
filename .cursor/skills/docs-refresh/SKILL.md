---
name: docs-refresh
description: >-
  Check or refresh the repo's own documentation so it matches the code:
  READMEs, developer docs (QUICKSTART, CONTRIBUTING, DEPLOYMENT, CLOUD,
  SECURITY, scripts/ and data/ READMEs), docs/ARCHITECTURE.md, feature specs
  and plans, the agent docs (AGENTS.md, skills, rules, agents), and the
  site content that explains how the site works (About, page intros, control
  labels, Share copy; listed in docs/site-content.json). Two modes: a quick docs check after a batch of coding (only the areas that
  changed), and a full site-wide docs refresh. Use when the user asks to
  update, refresh, audit or check the docs, READMEs or architecture docs,
  after a refactoring phase or a run of merged features, or when
  `npm run docs:check` fails.
---

# Docs refresh

Docs describe the code as it is **now**. History lives in git, PRs and the
Release Notes; plans and findings registers are the only docs that record
it. Every fact has one home doc; other docs link to it rather than copy it
(map below). A refresh is docs-only, so it runs at the **Skip** review tier
(`AGENTS.md` → "Session economy"): required checks, no review subagents.

## Pick the mode

| Mode | When | Scope |
|------|------|-------|
| **Check** | After a batch of coding, before or with the batch's PR | Docs that name the files the batch changed, the home docs of anything it added (page, storage key, script, host, z-index layer, Share key, skill), and every `docs/site-content.json` entry whose `truth` the batch changed |
| **Full refresh** | Asked for, after a refactoring phase, or when `docs:check -- --stale` shows many docs far behind | Every doc, in the phases below, one phase per session and PR |

## Where each fact lives (one home, others link)

| Fact | Home | Not repeated in |
|------|------|-----------------|
| What the site is, stack, folder tree, links to the rest | `README.md` | QUICKSTART, CONTRIBUTING |
| First run: install, dev server, first change | `QUICKSTART.md` | README, CONTRIBUTING |
| Conventions, branching, how to add each kind of content, page intro rubric | `CONTRIBUTING.md` | QUICKSTART, README |
| Live pages, doc map for readers | `SITE.md` | README |
| Layers, deploy flow, saved state, URL state, stacking order, outside hosts, "how to add…" | `docs/ARCHITECTURE.md` | AGENTS.md (links only) |
| Reusable components, hooks, loaders, style constants; UI and V2ME conventions | `docs/SHARED-PARTS.md` | AGENTS.md, ARCHITECTURE, CONTRIBUTING |
| Agent gates, session economy, "read before you change" table | `AGENTS.md` (loads every session: keep it under 9 KB) | |
| Every npm script | `scripts/README.md` | everywhere else links to it |
| Data files, and which one owns which fact | `data/README.md` + per-folder READMEs | AGENTS.md, SHARED-PARTS |
| Domain, DNS, Pages settings | `DEPLOYMENT.md` | |
| Cloud-agent checks and screenshots | `CLOUD.md` | AGENTS.md (gates only) |
| How a feature behaves | its spec in `docs/specs/` | ARCHITECTURE (one line + link) |
| A process an agent follows | its skill in `.cursor/skills/` | AGENTS.md (one-line pointer) |

When two docs say the same thing, keep it in the home doc and replace the
other copy with a link.

## Site content that explains the site

Some of the site itself describes how the site works: the About page's
"About this page" and "VIP + Beta" sections, page intros and nav
descriptions, the Home cards, star-control labels and announcements, Share
copy, the holiday card's page hints, Release Notes summaries. Visitors read
these, so a stale one is a visible bug. They are listed in
`docs/site-content.json`, one entry per place:

- `where`: the page and section a visitor sees; `sources`: the files that
  hold the words; `truth`: the code and docs those words describe.
- `kind`: `live` stays current with its `truth`; `history` (release
  summaries, the About history eras) was true when written: check names
  and links only, never rewrite what shipped.
- When a page starts explaining the site (a new help text, an About
  section, a tour), add an entry in the same PR.

`npm run docs:check` fails on a path in the manifest that no longer exists;
`-- --stale` ranks `live` entries by changes to their `truth` since their
`sources` were edited. A site-content fix changes what visitors see, so it
runs at the **Quick** review tier: look at the changed section in the
browser, and follow `CONTRIBUTING.md` → "Page intros" for intro copy. It
ships with the next deploy, like any visible change.

## Steps

### 1. Measure

```bash
npm run docs:check                 # missing paths, unknown npm scripts, broken relative links
npm run docs:check -- --stale      # docs ranked by changes to the files they name since they were edited
git log --oneline --merges <since>..origin/sandbox   # what merged since the last refresh (log below)
```

`docs:check` catches names that no longer exist. It can't catch a doc that
names files that still exist but describes them wrongly, or that leaves out
something new. Steps 2 and 3 cover that.

### 2. List what changed in the code

From the merged PRs and `git diff --stat <since>..origin/sandbox`, list
what each one added, moved or removed, then the home doc each change
belongs in (map above). Check the inventories against the code, not memory:

- **Routes**: `ls app/` and `lib/nav.ts` vs `SITE.md` live pages and the
  `docs/SHARED-PARTS.md` routes row.
- **Components, hooks, loaders**: `ls components/ui lib` vs the
  `docs/SHARED-PARTS.md` table (every name listed exists, every shared one is listed).
- **Scripts**: `package.json` scripts vs the `scripts/README.md` table.
- **Saved state, Share keys, z-index layers, outside hosts**: grep the code
  (`lib/localStore.ts` callers, `lib/urlState.ts`, `z-` classes in
  `app/*.css` and `components/`, `fetch(` / `src=` hosts) vs the tables in
  `docs/ARCHITECTURE.md` and `SECURITY.md` → "Outside services".
- **Workflows**: `ls .github/workflows` vs the `docs/SHARED-PARTS.md` CI row, `DEPLOYMENT.md`
  and `.cursor/rules/sandbox-to-main-promotion.mdc`.
- **Skills**: `ls .cursor/skills .claude/skills` (every skill linked at
  `.claude/skills/`, pointed to from `AGENTS.md`).
- **Site content**: for each `docs/site-content.json` entry whose `truth`
  changed, read its `sources` against that change; look for pages or
  sections that explain the site but have no entry (`grep -rn -i "this site"
  app components data`).

### 3. Fix, home doc first

For each doc, in the phase order below:

1. Fix every `docs:check` problem. A path named on purpose (a removed file,
   a capture's output) goes in `<!-- docs-check: ignore a b -->`; a
   historical register gets `<!-- docs-check: history -->`.
2. Bring it in line with step 2's list: add what's missing, delete what's
   gone, correct what moved.
3. Replace duplicated facts with a link to the home doc.
4. Plans: a finished plan says so in its first line (`**Status: done**
   (PR #n)`); an abandoned one says why. Don't rewrite their history.

Writing rules: plain words, short sentences, present tense, say what is
rather than what changed. Name files, scripts and components exactly, in
backticks, so `docs:check` can verify them. No line-by-line inventories of
things the code already lists (link to the folder or the source instead).

### 4. Verify and ship

```bash
npm run docs:check        # must exit 0 for every doc the PR touched
npm run build && npm run lint && npm test   # required gates (docs-only: quick)
```

One PR per phase into `sandbox`, titled `Docs refresh: <phase>`; the body
lists the docs changed and anything deferred (each deferred item logged as a
`parking-lot` issue, `.cursor/skills/parking-lot/SKILL.md`). Docs and site content fixed in
a Check go in the batch's own PR. Don't deploy for docs alone:
they ride the next deploy (`AGENTS.md` → "Session economy").

### 5. Log it

Append a row to the refresh log below in the last PR of a full refresh, or
in a Check that fixed more than one doc. The next refresh starts from that
commit.

## Full refresh phases (one session and PR each)

1. **Checker clean**: fix every `docs:check` problem and add the ignore
   markers.
2. **Entry docs**: `README.md`, `QUICKSTART.md`, `CONTRIBUTING.md`,
   `SITE.md`: one home per fact, routes current.
3. **Developer docs**: `scripts/README.md` and the per-folder READMEs,
   `data/` READMEs, `DEPLOYMENT.md`, `CLOUD.md`, `SECURITY.md`.
4. **Architecture and specs**: `docs/ARCHITECTURE.md` inventories, each
   spec in `docs/specs/` against its feature, status lines on `docs/plans/`.
5. **Site content**: every `live` entry in `docs/site-content.json`
   against its `truth`, in the browser (Quick tier); names and links in
   `history` entries.
6. **Agent docs**: `AGENTS.md`, `docs/SHARED-PARTS.md`, every skill in
   `.cursor/skills/`, `.cursor/rules/`, `.claude/agents/`.

A Check runs the same steps, limited to the docs its batch touched.

## Refresh log

| Date | Mode | Up to commit | PRs |
|------|------|--------------|-----|
| 2026-12-19 | Skill and `docs:check` added; first full refresh planned in `docs/plans/docs-refresh-plan.md` | `55458d0` | |
| 2026-12-19 | Full refresh, phase 1 (checker clean, `docs:check` in CI) | `b406847` | |
| 2026-12-19 | Full refresh, phase 6 (agent docs); first full refresh done | `3174587` | |
