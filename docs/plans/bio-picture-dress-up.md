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

- Later (#358): Home and About use the holiday card's one picker panel
  (`PhotoDressPickers`, framed by `ProfilePhotoPickers`), so the phone tuning
  applies everywhere; the quick-outfit column, the More / Less folding and
  `PhotoDressStage`'s stage are gone. The note below about More is history.

- Phones and tablets (below 1024px): every picker row is a swipe row with
  all its tiles in place of the More tile; desktop keeps More / Less
  (`app/winter-hat.css`, `photo-tile-extra`).

- Code-standards and UX reviews run; must-fix findings fixed (listed in the
  PR body), optional ones listed there as deferred.
- Full-beard picker tiles checked: readable as they are, no crop needed.
- Frame rate at 6x CPU throttle, 1280px, full outfit vs none: within noise
  (none 4.4–6.0 fps, outfit 4.8–5.4 over three runs).
- Release Notes: initiative `bio-dress-up`, release `2026-12-o`
  ("Dress up the bio picture"), a `shots` entry with the Santa look.

## Do these next

1. Owner merges #324 into `sandbox`; deploy with the deploy skill when asked.
2. Every review finding is now fixed, the optional ones included: hat and
   shirt ids derived from their tables (shirts keyed by accessory id, each
   with its `neckline`), a `Band` helper for shirt trims, the face drawings
   split into `components/illustration/face/` (beards, eyewear, hat parts),
   and the stage renamed `PhotoDressStage` with the season flag `dressUp`.

## Open ideas (not started)

- Brainstormed but not picked: walrus mustache (replaced by the snowy
  lumberjack beard), more quick outfits beyond Jack Frost.
- The owner said they marked which shirts could take the closed neckline,
  but the image never arrived; the choice made was winter sweater, reindeer
  sweater, hockey jersey, tuxedo and scarf. Confirm with them.
