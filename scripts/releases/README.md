# Release notes builder

`npm run releases` turns the site's merged PRs into `data/releases.json`, the
data behind the Release Notes timeline. Spec:
[`docs/specs/release-notes-timeline.md`](../../docs/specs/release-notes-timeline.md).

```bash
npm run releases                # write data/releases.json + note stubs
npm run releases -- --dry-run   # print the release table only
npm run releases -- --refresh   # re-fetch PR titles from GitHub
```

Deploys run it for you: the deploy skill (`.cursor/skills/deploy/SKILL.md`)
refreshes the notes, merges them to `sandbox`, then promotes to `main`. Its
`*release-notes-refresh*` branches count as upkeep. By hand: fetch
`origin/sandbox`, run it, review the printed table, adjust
`content/releases/releases.yml` if a split or tier is wrong, and commit the
JSON with any new notes.

## How it works

1. **PRs** come from merge commits on the first-parent line of
   `origin/sandbox`. Files and line counts come from `git diff` of each merge.
   `gh` only fills PR titles missing from merge messages (cached in the
   git-ignored `.cache/`). Authorship is never read.
2. **Areas** (Projects, Blog, Xanga, …) are assigned from file paths;
   **kinds** (feature, fix, content, design, upkeep, docs) from the branch
   prefix, PR title, then file areas.
3. **Bursts**: a new burst starts after 5 quiet days.
4. **Initiatives** within a burst: same session suffix on the branch name
   (`-abac`), same branch stem (`projects-timeline-*`), Dependabot together,
   then adjacent single PRs in the same area within 12 hours.
5. **Scores** per initiative: *investment* (log-scaled churn, files, PRs,
   span, breadth; lockfiles, images and synced blog posts excluded) and
   *visitor impact* (new pages, new UI components, new content, share of
   visitor-facing change). They suggest a tier.
6. **Releases**: bursts over 15 PRs or 6 non-upkeep initiatives are split at
   the biggest quiet gap between initiatives. Consecutive upkeep-only
   releases fold into one band; tiny polish releases fold into a neighbor.
7. **Overrides** from `releases.yml`, then titles and summaries from
   `content/releases/<id>.md` notes.

Tunables are in `CONFIG` in `lib/config.js`.

## Code map

`build-releases.js` and `capture-screenshots.js` are thin entry points; each
step lives in `lib/`:

| Module | Job |
|--------|-----|
| `lib/git.js` | Git and `gh` reads: merged PRs, each merge's files, cached PR titles |
| `lib/classify.js` | Files → areas, branches and titles → kinds, per-PR stats |
| `lib/cluster.js` | PRs → bursts → initiatives |
| `lib/segment.js` | Initiatives → releases: split, fold, ids |
| `lib/score.js` | Investment, impact, tiers, and visual change folded in |
| `lib/overrides.js` | `releases.yml` overrides and `content/releases/<id>.md` notes |
| `lib/activity.js` | Weekly activity and growth counters |
| `lib/output.js` | The `data/releases.json` shape, summary table, note stubs |
| `lib/config.js`, `lib/time.js` | Tunables; timestamp helpers |
| `shared.js` | Files and helpers both entry points use |

Building old commits, the capture setup and the pixel diff are shared with
`refactor:check` in `scripts/_shared/` (`static-export.js`, `static-server.js`,
`capture.js`, `pixel-diff.js`).

Tier and area names and labels come from the repo's `lib/releaseVocab.json`,
which `lib/releaseModel.ts` (the site's types) reads too.
Add a tier or area there, never in a script.

## Screenshots and visual change

```bash
npm run releases:shots                          # releases whose comparison is new or stale
npm run releases:shots -- --plan                # only report what would be captured and what the cache lacks
npm run releases:shots -- --release 2026-12-b   # recompare one release
npm run releases:shots -- --all                 # recapture and recompare every release
npm run releases:shots -- --rebuild             # rebuild the cached exports, retry failed builds
npm run releases:shots -- --keep                # keep the temporary worktrees
npm run releases:shots -- --diff-only           # no captures: recompare the scope from the cache
npm run releases                                # fold the result into the scores
```

A release whose committed comparison still holds (same last commit, same
release before it, every configured shot) is kept as committed; the rest are
the run's scope. For each commit in scope whose shots the cache lacks,
`capture-screenshots.js` builds it once in a temporary worktree
(`../_shared/static-export.js`; the export is cached in the git-ignored
`.cache/builds/`, about 30 MB each), then captures it in dark mode at desktop and phone widths: Home, About, Blog,
Projects and Hub, a sample blog post and project page, Home in Xanga mode
when the release touches Xanga, and any view toggles listed under `shots:` in
`releases.yml`. Each release is compared with the one before. It writes
`content/releases/visual.json` and thumbnails of the shots cards show (new
page types, or 5%+ change, `MIN_PAGE_CHANGE`) to
`public/images/releases/<short commit>/`, adding or removing only the
thumbnails that changed; commit both.

A build that finishes its export but exits 1 only because the old Next.js
version has a security advisory is still used. A commit that really doesn't
build is skipped with the build's error, and the release after it has no
comparison. The failure is remembered (`.cache/builds/<commit>.failed`), so
later runs skip that commit without rebuilding it; `--rebuild` retries.

## Notes

Each Milestone or Major release gets a stub note,
`content/releases/<release-id>.md`, on first run. Edit its `title` and add a
1–3 sentence summary below the frontmatter. Notes are never overwritten. If a
release id changes (a split moved), the script warns: rename the note.
