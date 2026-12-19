---
name: code-standards-review
description: >-
  Review and refactor code against this site's architecture standards:
  reusable, configurable components; DRY code; separation of concerns
  (data / model / view / scripts); design problems solved with functions and
  data, not line-by-line special cases. Use before opening any PR that adds
  or changes code, when the user asks for a code, architecture or standards
  review, after a bug that came from one-off handling (e.g. a card rendered
  differently from its siblings), and when touching a feature area: leave it
  cleaner than you found it.
---

# Code standards review

Every change is reviewed against these standards **before** its PR opens,
and every PR leaves the area it touches cleaner. Findings are fixed in the
same PR when they're in its area; anything larger gets its own PR (say so,
don't silently skip it).

The UX side (does it look and behave like the rest of the site?) is
`.cursor/skills/ux-design-review/SKILL.md`. Run both on UI work.

**Depth.** Run this skill at the tier `AGENTS.md` → "Session economy" sets:
**Skip** (user said "skip reviews", or no code changed), **Quick** (small
fix or visual tweak: reread your own diff against the Standards headings below, fix what fails in the touched files;
no subagent), or **Full** (structural change: every step below, subagent allowed). The
user's words pick the tier; say which one ran in the PR body.

## How to review

1. **Scope.** `git diff origin/sandbox...HEAD --stat` (or the PR's files),
   plus the files those changes call into. For an area review ("review the
   release notes"), read every file in the area: route, components, `lib/`
   model and loader, scripts, data, docs.
2. **Map before judging.** For each file note: its one job, what it imports,
   what else in the repo already does part of that job (`grep` for similar
   names, class strings, regexes, helpers). Duplication is only visible
   across files.
3. **Check each standard below.** Record findings as
   `file:line — standard — problem — fix`. Prefer one structural fix over
   several local patches.
4. **Refactor.** Fix findings in the change's area, smallest safe steps,
   behavior unchanged unless the finding is a bug. Re-run the checks after.
5. **Verify.** `npm run build` (required) and `npm run lint`; for scripts,
   rerun the script and diff its output (generated data should be
   byte-identical unless the fix is meant to change it); for UI, look at the
   page (desktop and ~375px).
6. **Report** in the PR body: findings fixed, findings deferred (with why,
   each logged as a `parking-lot` issue: `.cursor/skills/parking-lot/SKILL.md`),
   and how behavior was verified.

## Standards

### 1. Reuse, and make the reusable part configurable

- Before writing a component, hook or helper, search for one: shared UI is
  in `components/ui/` (`CollapsiblePanel`, `SmartLink`, `ListFilter`,
  `TagChip`, `JumpBar`, `ShareButton` (in `components/share/`), `EmptyState`,
  `IconBadge`/`IconHeading`, `SectionHeading`, `BrandAvatar`,
  `buttonStyles.ts` for buttons, link styles and focus rings,
  `scrollOffsets.ts`, `icons.tsx`), page chrome in `PageShell` /
  `PageHeader` / `ExpandCollapseControls`, hooks and helpers in `lib/`
  (`useListFilter`, `useUrlParam`, `useExpandedSet`, `localStore`,
  `dates`, `json`), script helpers in `scripts/_shared/`.
- When two places render the same thing (a PR list, a stat tile, a
  collapsible row with the same classes), extract **one** component with
  props for what differs. Variation is a prop, a data field or a config
  table, never a copy.
- Configure with data: a lookup table (`Record<Tier, string>`) beats an
  `if`/ternary chain; a config object (`CONFIG`, `PAGES`) beats literals in
  logic.

### 2. DRY

- The same class string, regex, constant, type or 3+ lines of logic in two
  places is a finding. Name it once (constant, helper, component, shared
  type in `lib/*Model.ts`) and import it.
- Types come from `lib/*` (e.g. `lib/releaseModel.ts`); don't redeclare an
  interface in a component or a script's JSDoc.
- Generated data has one writer. Don't hand-edit generated files
  (`data/releases.json`); fix the generator or its override file.

### 3. Separation of concerns

- **Data** (`data/`, `content/`) holds facts; **models** (`lib/*Model.ts`,
  no Node imports) hold types, labels, validation and pure derivations;
  **loaders** (`lib/*.ts`) read files at build time; **components** render;
  **scripts** generate. A component shouldn't compute what the model or
  generator could; a script shouldn't hardcode what belongs in data or
  config.
- A file has one job. Over ~300 lines, or several unrelated exports, is a
  prompt to split by responsibility (not by size alone).
- Server/client boundary: client components import only client-safe
  modules (`lib/*Model.ts`), never loaders that use `fs` (lint enforces
  this for `components/**`).

### 4. Solve design problems with structure, not special cases

- **Uniform rules over per-instance branches.** If one item of a list
  renders differently (the first, the last, the "all new" one), that's a
  smell: make the rule general so every item follows it, or make the
  difference a field in the data with one rendering path. (This is the
  lesson of the release-card screenshots: the launch card had its own
  title, layout and tags.)
- No flag arguments that fork a function into two behaviors; split the
  function or pass the varying part in.
- No magic numbers or strings inline; name them next to the code that owns
  them, with a one-line why.
- Prefer a small pure function with a clear name over a block of inline
  statements; prefer composition over growing a component's prop list with
  booleans.

### 5. Less code

- Delete dead code, unused exports, unused imports, stale comments and
  commented-out code.
- Don't add options, abstractions or files nothing uses yet.
- A refactor that adds lines must remove more elsewhere, or buy a clear
  structural win (one rule instead of three paths).

### 6. Repo conventions (also checked)

- Repo style: single quotes, no semicolons, 2 spaces; match the file. Don't
  run Prettier with defaults over a file (it rewrites the style).
- Pages: `metadata = pageMetadata({...})`, `SITE` for identity, never
  hardcoded URLs or email.
- Dates through `lib/dates.ts`; localStorage through `lib/localStore.ts`;
  query strings through `useUrlParam`; list filters through
  `useListFilter` + `ListFilter`.
- Comments say *why*, not *what*; a file's top comment says its job.

## Output

A short findings list (fixed / deferred), then the refactor in the same PR
or a follow-up PR. If you find nothing, say what you checked.
