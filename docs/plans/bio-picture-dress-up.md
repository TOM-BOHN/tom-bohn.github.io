# Bio-picture dress-up (Winter Disco): transition notes

Status: **reviewed, ready to merge**, PR #324 from `claude/determined-meitner-ffupo3` into
`sandbox`. Not deployed. Spec: [`docs/specs/disco-seasons.md`](../specs/disco-seasons.md);
fitting process: [`.cursor/skills/photo-face-fit/SKILL.md`](../../.cursor/skills/photo-face-fit/SKILL.md).

## What's built

In Disco's Winter season, the profile photo on the home page can be dressed
up. Bottom layer first: shirt, beard, eyewear, hat.

| Part | Count | Where |
|------|-------|-------|
| Hats (brim art + earmuffs) | 11 | `lib/winterHatModel.ts`, `components/illustration/WinterHats.tsx` |
| Eyewear | 11 | `lib/photoAccessoryModel.ts`, `components/illustration/face/eyewear.tsx` |
| Beards | 11 | `components/illustration/face/beards.tsx`; the six full beards share the U-shaped `fullBeardPath` |
| Shirts (open V or closed neckline) | 11 | `lib/shirtModel.ts`, `components/illustration/WinterShirts.tsx` |
| Quick outfits | 9 (incl. None) | `lib/outfitModel.ts` |

- Face landmarks and the shirt outline: `data/face.json`, measured with
  `npm run photo:grid`; drawings follow them through `lib/faceModel.ts`.
- Checking: `npm run photo:sheet` (`--only <Row>`, `--width 375`, `--lines`).
- Share links carry the look: `h` (hat) and `a` (accessories), spec
  `docs/specs/url-deep-link-state.md`.
- A test keeps ev## Done in the review round

- Code-standards and UX reviews run; must-fix findings fixed (listed in the
  PR body), optional ones listed there as deferred.
- Full-beard picker tiles checked: readable as they are, no crop needed.
- Frame rate at 6x CPU throttle, 1280px, full outfit vs none: within noise
  (none 4.4–6.0 fps, outfit 4.8–5.4 over three runs).
- Release Notes: initiative `bio-dress-up`, release `2026-12-o`
  ("Dress up the bio picture"), a `shots` entry with the Santa look.

## Do these next

1. Owner merges #324 into `sandbox`; deploy with the deploy skill when asked.
2. Optional follow-ups left from the reviews (see the PR body): derive the
   hat and shirt id unions from their tables (key shirts by accessory id),
   split `PhotoAccessories.tsx` into beards and eyewear files, a `Band`
   helper for the shirts, and a row-config entry for the Hats row. Done in
   the tail pass: `useWinterHat()`, `roundRectPath` in the ink kit, still
   tiles, the "pick one" hint, a clearer None icon, bigger aviator, star
   and heart glasses.

the
   owner asks.

## Open ideas (not started)

- Brainstormed but not picked: walrus mustache (replaced by the snowy
  lumberjack beard), more quick outfits beyond Jack Frost.
- The owner said they marked which shirts could take the closed neckline,
  but the image never arrived; the choice made was winter sweater, reindeer
  sweater, hockey jersey, tuxedo and scarf. Confirm with them.
