# Release notes builder

`npm run releases` turns the site's merged PRs into `data/releases.json`, the
data behind the Release Notes timeline. Spec:
[`docs/specs/release-notes-timeline.md`](../../docs/specs/release-notes-timeline.md).

```bash
npm run releases                # write data/releases.json + note stubs
npm run releases -- --dry-run   # print the release table only
npm run releases -- --refresh   # re-fetch PR titles from GitHub
```

Run it after a burst of merges (fetch `origin/sandbox` first), review the
printed table, adjust `content/releases/releases.yml` if a split or tier is
wrong, and commit the JSON with any new notes.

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

Tunables are in the `CONFIG` block at the top of `build-releases.js`.

## Notes

Each Milestone or Major release gets a stub note,
`content/releases/<release-id>.md`, on first run. Edit its `title` and add a
1–3 sentence summary below the frontmatter. Notes are never overwritten. If a
release id changes (a split moved), the script warns: rename the note.
