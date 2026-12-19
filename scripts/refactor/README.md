# Refactoring safety net

<!-- docs-check: ignore markup/styles.css (written under the git-ignored .cache/working/) -->

The unit tests (`npm test`) cover logic, not looks, so "this refactor changes
nothing visitors see" is checked by comparing builds. Plan: [`docs/plans/refactoring-plan.md`](../../docs/plans/refactoring-plan.md)
(phase R0).

```bash
git fetch origin
npm run refactor:baseline              # snapshot origin/sandbox (once per sandbox commit)
npm run refactor:check                 # build the working tree and compare
```

`refactor:check` takes the baseline first when it's missing, so the first
command is optional. Exit code: 0 no change, 1 changes found, 2 the tool
failed.

## What a snapshot holds

Stored in the git-ignored `scripts/refactor/.cache/<sha>/` (baseline) and
`.cache/working/` (last check):

| Part | What | Why |
|------|------|-----|
| `markup/<route>.html` | Every exported route's HTML, normalized | Real markup changes show as a diff; build noise doesn't |
| `markup/styles.css`, `feed.xml` | All stylesheets (in link order) and the RSS feed | A CSS change shows even off-screen |
| `shots/<route>/<theme>-<width>.png` | Every route (all blog posts and project pages too) at 1280 and 390 wide, in dark, light and Xanga themes, top 2,400 px | Visible change, per theme and width |
| `export/` | The baseline's static export | Retake a snapshot without rebuilding (`--force`) |

Normalization removes what changes on every build without changing the page:
hashed asset names (`/_next/static/chunks/[hash].js`), the build id, script
tags and script preloads (chunking isn't markup), and the framework's inline
scripts: the React payload (`self.__next_f.push`), whose module ids move
whenever code moves (the HTML already contains what it renders), and the
bundler's chunk list. Markup is split one tag (and one CSS
rule) per line so diffs read well. JavaScript itself isn't compared; what it
renders is, through the screenshots.

Screenshots reuse the release notes capture (`scripts/_shared/capture.js`):
only the local export is loaded (no fonts, embeds or live widgets),
animations are off, the role typewriter is hidden, and the theme is set the
way the site saves it (localStorage `theme`).

## Reading the report

```
~ about.html  markup changed
    @@ -120,1 +120,1 @@
    -<h2 class="text-xl …">
    +<h2 class="text-2xl …">

~ /about/  pixels changed (over 0.10% marked *)
    * dark-1280   3.41%
      dark-390    0.00%
    …
```

A shot counts as changed when more than `--tolerance` of its pixels changed
(default 0.1%; a pixel changes when a channel differs by more than 24 of
255, as in `releases:shots`). Open the two PNGs the report points to, side by
side, to see where. Intended changes go in the PR body with the reason.

## Options

```bash
npm run refactor:baseline -- --ref HEAD~1     # any commit-ish (default origin/sandbox)
npm run refactor:baseline -- --force          # retake the snapshot from the cached export
npm run refactor:baseline -- --rebuild        # rebuild the export too
npm run refactor:baseline -- --keep           # keep the temporary worktree
npm run refactor:check -- --ref HEAD          # compare against another ref's baseline
npm run refactor:check -- --no-build          # reuse the existing out/
npm run refactor:check -- --tolerance 0.005   # allow more pixel change per shot
```

A baseline takes about 1.5 minutes (install and build in a temporary
worktree, then six screenshots of every route: three themes at two widths); a check about the same. A
baseline is about 90 MB (export 30, screenshots 60); delete old
`.cache/<sha>/` folders when you like.

A screenshot is retaken until two in a row match, `Math.random` is seeded
and every image is decoded first, so two runs of the same build compare
equal; if a shot still flickers, rerun before you trust it.

## Code map

| File | Job |
|------|-----|
| `baseline.js`, `check.js` | Entry points |
| `lib/baseline.js` | A ref's baseline: cached, or built and snapshotted |
| `lib/snapshot.js` | Routes of an export, markup normalization, screenshots |
| `lib/compare.js` | Markup diffs and pixel shares between two snapshots |

Building, serving, capturing and the pixel diff live in `scripts/_shared/`
and are shared with `npm run releases:shots`.
