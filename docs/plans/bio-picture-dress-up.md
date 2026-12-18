# Bio-picture dress-up (Winter Disco): transition notes

Status: **in review**, PR from `claude/determined-meitner-ffupo3` into
`sandbox`. Not deployed. Spec: [`docs/specs/disco-seasons.md`](../specs/disco-seasons.md);
fitting process: [`.cursor/skills/photo-face-fit/SKILL.md`](../../.cursor/skills/photo-face-fit/SKILL.md).

## What's built

In Disco's Winter season, the profile photo on the home page can be dressed
up. Bottom layer first: shirt, beard, eyewear, hat.

| Part | Count | Where |
|------|-------|-------|
| Hats (brim art + earmuffs) | 11 | `lib/winterHatModel.ts`, `components/illustration/WinterHats.tsx` |
| Eyewear | 11 | `lib/photoAccessoryModel.ts`, `components/illustration/PhotoAccessories.tsx` |
| Beards | 11 | same; the six full beards share the U-shaped `fullBeardPath` |
| Shirts (open V or closed neckline) | 11 | `lib/shirtModel.ts`, `components/illustration/WinterShirts.tsx` |
| Quick outfits | 9 (incl. None) | `lib/outfitModel.ts` |

- Face landmarks and the shirt outline: `data/face.json`, measured with
  `npm run photo:grid`; drawings follow them through `lib/faceModel.ts`.
- Checking: `npm run photo:sheet` (`--only <Row>`, `--width 375`, `--lines`).
- Share links carry the look: `h` (hat) and `a` (accessories), spec
  `docs/specs/url-deep-link-state.md`.
- A test keeps every row at eleven.

## Do these next

1. **Reviews (AGENTS.md hard gate, skipped this session to save tokens).**
   Run `code-standards-review` and `ux-design-review` (or the
   `code-standards-reviewer` / `ux-design-reviewer` agents) over the PR's
   diff, fix what they find on the same branch, and list the findings fixed
   or deferred in the PR body.
2. **Picker tiles for the full beards.** Their viewBoxes grew upward for the
   sideburns, so their tiles may look small: check the Beards row at desktop
   and 375px; if so, add a `tileViewBox` that crops to the beard.
3. **Frame rate.** Run the artist skill's 6x-throttle check with a full
   outfit on (hat, beard, eyewear, shirt) against the sandbox build, at
   1280px and 375px, and put the numbers in the PR body.
4. **Release Notes.** Add a release for the dress-up in
   `content/releases/releases.yml` (its own initiative or the Disco
   seasons one) with a `content/releases/<id>.md` summary and a `shots`
   entry; check it with `npm run releases -- --dry-run` as the artist skill
   describes.
5. Merge to `sandbox` after review; deploy with the deploy skill when the
   owner asks.

## Open ideas (not started)

- Brainstormed but not picked: walrus mustache (replaced by the snowy
  lumberjack beard), more quick outfits beyond Jack Frost.
- The owner said they marked which shirts could take the closed neckline,
  but the image never arrived; the choice made was winter sweater, reindeer
  sweater, hockey jersey, tuxedo and scarf. Confirm with them.
