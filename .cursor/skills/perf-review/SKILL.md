---
name: perf-review
description: >-
  Prove whether a change makes the site faster, slower or neither, with
  repeated before-and-after runs instead of one timing. Use for any
  performance work (the star field, Disco, bundle size, page weight), when
  a change adds animation, effects or a dependency, and when the user says a
  page feels slow or janky.
---

# Performance review

One timing proves nothing here: the same page has measured more than 2x
apart between runs. Compare medians of repeated runs that take turns.

## How to review

1. **Name the measure first.** Loading: weight and blocking time. Scrolling
   and animation: style recalculation and main-thread time. Say which one
   the change should move.
2. **Weight** is exact, so check it first: `npm run site:check` fails a page
   over `scripts/site/budget.json`. Raise the budget only when the weight is
   wanted, and say why in the PR.
3. **Check the noise**: `npm run site:perf -- --before out` compares the
   build with itself. If that shows a clear difference, the machine is too
   busy to measure.
4. **Compare**: `npm run build`, then
   `npm run site:perf -- --before origin/sandbox`. Use `--path` and `--theme`
   for the page the change touches. `--before` also takes a folder: a copy of
   `out/` with the feature taken out shows the most a change could save. Nothing else heavy may run meanwhile:
   no build, tests or second browser.
5. **Read it honestly.** "faster" and "slower" appear only when the two sets
   of runs don't overlap. For "no clear difference", try `--runs 9` once;
   if it stays, report no measurable change.
6. **Report** the table in the PR body, with the page, theme and commit.

## Limits

- It measures the first three seconds on an emulated phone at 4x slowdown,
  without outside services. It compares two builds; it doesn't predict a
  visitor's speed.
- Disco mode isn't covered. Its frame rate is measured as
  `.cursor/skills/artist-hand-drawn/SKILL.md` describes.
- A faster number never excuses a visible change: check the page by eye.
