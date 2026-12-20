# Bio-picture dress-up (Winter Disco): transition notes

Status: **live** (first shipped in #324, tuned since; see the `bio-dress-up` initiative in
`content/releases/releases.yml`). Spec: [`docs/specs/disco-seasons.md`](../specs/disco-seasons.md);
fitting process: [`.cursor/skills/photo-face-fit/SKILL.md`](../../.cursor/skills/photo-face-fit/SKILL.md).

## What's built

In Disco's Winter season, the profile photo on Home, About and the holiday card can be dressed
up. Bottom layer first: shirt, beard, eyewear, hat.

| Part | Count | Where |
|------|-------|-------|
| Hats (brim art + earmuffs) | 14 | `lib/winterHatModel.ts`, `components/illustration/WinterHats.tsx` |
| Eyewear | 14 | `lib/photoAccessoryModel.ts`, `components/illustration/face/eyewear.tsx` |
| Beards | 14 | `components/illustration/face/beards.tsx`; the seven full beards share the U-shaped `fullBeardPath` |
| Shirts (open V or closed neckline) | 14 | `lib/shirtModel.ts`, `components/illustration/WinterShirts.tsx` |
| Quick outfits | 14 (incl. None), then Custom | `lib/outfitModel.ts` |

- Face landmarks and the shirt outline: `data/face.json`, measured with
  `npm run photo:grid`; drawings follow them through `lib/faceModel.ts`.
- Checking: `npm run photo:sheet` (`--only <Row>`, `--width 375`, `--lines`).
- Share links carry the look: `h` (hat) and `a` (accessories), spec
  `docs/specs/url-deep-link-state.md`.
- A test keeps every row at fourteen, plus None first.
- Phones and tablets turn each row like a combination-lock dial (None and
  Custom stops, no ends): `docs/plans/dress-up-dial-picker.md`.
- One picker panel on every page (#358): Home and About use the holiday card's
  `PhotoDressPickers` (framed by `ProfilePhotoPickers`), so the phone tuning
  applies everywhere; the quick-outfit column and the More / Less folding are gone.

## Done in the review round

- Code-standards and UX reviews run; must-fix findings fixed (listed in the
  PR body), optional ones listed there as deferred.
- Full-beard picker tiles checked: readable as they are, no crop needed.
- Frame rate at 6x CPU throttle, 1280px, full outfit vs none: within noise
  (none 4.4–6.0 fps, outfit 4.8–5.4 over three runs).
- Release Notes: initiative `bio-dress-up`, release `2026-12-o`
  ("Dress up the bio picture"), a `shots` entry with the Santa look.
- Every review finding fixed, the optional ones included: hat and shirt ids
  derived from their tables (shirts keyed by accessory id, each with its
  `neckline`), a `Band` helper for shirt trims, the face drawings split into
  `components/illustration/face/` (beards, eyewear, hat parts), and the
  season flag `dressUp`. The photo and its pickers are in
  `components/starfield/PhotoDress.tsx`.

## Open ideas (not started)

- Winter and holiday additions for every row, and idle animation for existing
  accessories: [`dress-up-winter-additions.md`](dress-up-winter-additions.md).

- Brainstormed but not picked: walrus mustache (replaced by the snowy
  lumberjack beard), more quick outfits beyond Jack Frost.
- The owner said they marked which shirts could take the closed neckline,
  but the image never arrived; the choice made was winter sweater, reindeer
  sweater, hockey jersey, tuxedo and scarf. Confirm with them.
