# Learning / Certifications Data

Source of truth for the Certifications & Learning page (`/certifications`).

## What it powers

- **Education** — schools and degrees
- **What I've Accomplished** — certification groups with badge images and metadata
- **What I'm Planning** — this year's learning goals with a progress bar

## Files

| Path | Role |
|------|------|
| `data/learning/learning.json` | Education, `accomplished` groups, `planning` goals |
| `lib/hubModel.ts` | Types (client-safe) |
| `lib/hub.ts` | `getLearningData()` loader |
| `components/hub/LearningPageWrapper.tsx` | Page container: summary, accomplished groups, goals |
| `components/hub/CertificationGroup.tsx` | Badge group UI |
| `components/hub/LearningGoals.tsx` | Goals list and progress bar |
| `components/hub/Education.tsx` | Education entries |

## Updating badges

1. From the repo root, run `npm run badges:credly`, `badges:accredible`, and/or `badges:trailhead` (see each `scripts/*-badge/INSTRUCTIONS.md`). The organize steps write into `learning.json`, which is curated by hand: review the diff.
2. Place or refresh images under `public/badges/`.
3. Point `badgeImages[].src` (and optional `url`) in `learning.json` at those assets.

## Notes

- Goal status (`completed`) comes from `learning.json` and is read-only on the page; edit the JSON to mark a goal done.
- Types for certification groups and goals are defined once in `lib/hubModel.ts` and imported by the components that consume them.
