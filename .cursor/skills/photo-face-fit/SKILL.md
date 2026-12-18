---
name: photo-face-fit
description: Fit the bio-picture dress-up (Winter Disco hats, beards, eyewear, shirts) to the profile photo by measuring the face. Use when the profile photo changes, when a drawing sits in the wrong place on the face (too high, covering the nose, off the jaw), when adding a new hat, beard, eyewear or shirt drawing, and when checking every drawing still fits.
---

# Photo face fit

The bio picture's drawings (`components/illustration/PhotoAccessories.tsx`,
`WinterHats.tsx`, `WinterShirts.tsx`) are placed by **measuring the face**,
not by eye. The process: take the picture, find the face's features, then
fit the drawings to them through one calibration.

**Pieces**

| Piece | What it holds |
|-------|---------------|
| `data/face.json` | The landmarks measured on the current photo, in % of the photo card (x across, y down) at the desktop card size (320 × 384, `object-cover`). |
| `lib/faceModel.ts` | `REFERENCE_FACE` (the face the drawings were tuned on), `FACE_FIT` (reference → photo: a scale and shift per axis from the eyes, the face's edges and the chin), `fitPoint`, `fitCardTransform`. |
| `lib/photoAccessoryModel.ts` | `FACE_ART_PLACEMENT`: each face drawing on the **reference** face, either `at` (its viewBox center) + `width`, or `fill` (traced in card space, viewBox `0 0 100 120`). |
| `npm run photo:grid` | The photo cropped like the card, with a 5% grid and the saved landmarks marked: `scripts/photo/.cache/face-grid.png`. |
| `npm run photo:sheet` | Every Quick outfits / Hats / Eyewear / Beards / Shirts tile pressed in turn on the built site, as one contact sheet: `scripts/photo/.cache/dress-sheet-<width>.png`. |

## 1. Measure the face

1. `npm run photo:grid` (add `--photo path/to/new.jpg` for a new photo,
   `--zoom 3` for finer reading). Open the PNG.
2. Read each landmark off the grid, in % of the card: the eyes' centers, the
   face's outer edge at eye level, the ears, the bottom of the nose, the
   upper lip, the mouth's corners, the chin's lowest point, the brow line,
   the top of the hair.
3. Save them in `data/face.json` (`landmarks`; update `photo` if the file
   moved). Rerun the grid and check every dot sits on its feature.

The card crops a square photo at the sides (more on phones: 256 × 320), so
measure on the grid, never on the raw image.

## 2. Fit the drawings

- **A new photo:** saving its landmarks is enough. `FACE_FIT` moves every
  face drawing from `REFERENCE_FACE` onto it. Don't edit `REFERENCE_FACE`
  or the placements for a new photo.
- **One drawing is off on the reference photo:** fix that drawing's
  `FACE_ART_PLACEMENT` entry (anchored ones), or its card-space path in
  `PhotoAccessories.tsx` (`fill` ones), using landmarks from the grid: e.g.
  a mustache's top edge goes just under `noseBottom`, a beard's sideburns
  start at `faceEdge`, a chin-strap's bottom at `chin`.
- **A new drawing:** pick its anchor from the landmarks (eyewear on the eye
  line, mustaches on `upperLip`, full beards from the cheeks to the chin).
  Drawings that follow the face's outline (chops, chin-strap, ears, an eye
  patch) are easier traced in card space: viewBox `0 0 100 120`, where x is
  % across and y is 1.2 × % down, so grid readings go straight in.
- **Hats and shirts** still use their own tuning (`WINTER_HAT_PLACEMENT`,
  `WINTER_SHIRT_OUTLINE` in `lib/winterHatModel.ts`); a new photo means
  retuning those by hand until they join the fit. The outline's `closed`
  neckline control (the scarf) must stay just under the chin landmark.

## 3. Check every drawing

1. `npm run build`, then `npm run photo:sheet` and
   `npm run photo:sheet -- --width 375` (the phone card). `--only Beards`
   checks one row. On a machine without Chrome, set `CHROMIUM_PATH`.
2. Look at each card: nothing covers the nose that shouldn't, eyewear sits
   on the eyes, beards follow the jaw, nothing floats off the face.
3. `npm test` (the face-fit and placement tests in
   `lib/__tests__/photoAccessory.test.ts`).

Never commit the `.cache` images. Spec: `docs/specs/disco-seasons.md`
("Dressing the bio picture").
