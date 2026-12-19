---
name: photo-face-fit
description: Fit the bio-picture dress-up (Winter Disco hats, beards, eyewear, shirts) to the profile photo by measuring the face, and draw shirts on its two templates (open V or closed neckline). Use when the profile photo changes, when a drawing sits in the wrong place on the face (too high, covering the nose, off the jaw), when a sliver of his own shirt or hair shows past a drawing, when adding a new hat, beard, eyewear or shirt drawing, and when checking every drawing still fits.
---

# Photo face fit

The bio picture's drawings (`components/illustration/face/`: beards, eyewear,
hat parts, drawn by `PhotoAccessories.tsx`;
`WinterHats.tsx`, `WinterShirts.tsx`) are placed by **measuring the face**,
not by eye. The process: take the picture, find the face's features, then
fit the drawings to them through one calibration.

**Pieces**

| Piece | What it holds |
|-------|---------------|
| `data/face.json` | The landmarks measured on the current photo, in % of the photo card (x across, y down) at the desktop card size (320 × 384, `object-cover`), and `shirt`, the shirt outline traced on the same grid. |
| `lib/faceModel.ts` | `REFERENCE_FACE` (the face the drawings were tuned on), `FACE_FIT` (reference → photo: a scale and shift per axis from the eyes, the face's edges and the chin), `fitPoint`, `fitCardTransform`. |
| `lib/photoAccessoryModel.ts` | `FACE_ART_PLACEMENT`: each face drawing on the **reference** face, either `at` (its viewBox center) + `width`, or `fill` (traced in card space, viewBox `0 0 100 120`). |
| `lib/shirtModel.ts` | The two shirt templates (each shirt picks its `neckline` in `PHOTO_ACCESSORIES`), `shirtGeom` / `shirtBodyPath` (the outline's points and body path), `neckFront`, `shoulderY`. |
| `npm run photo:grid` | The photo cropped like the card, with a 5% grid, the saved landmarks marked and both shirt templates drawn (open V orange, closed green): `scripts/photo/.cache/face-grid.png`. |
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
  `components/illustration/face/` (`fill` ones), using landmarks from the grid: e.g.
  a mustache's top edge goes just under `noseBottom` (full beards too:
  their puffy mustache's top should meet `noseBottom`. A percent higher
  covers the nostrils; a few percent lower and the beard looks dropped off
  the face, so move them in small steps and compare), a
  beard's sideburns start at `faceEdge`, a chin-strap's bottom at `chin`,
  ears (elf ears) span his real ear: the base a few percent below `ears`,
  the tip up near the brows.
- **A new drawing:** pick its anchor from the landmarks (eyewear on the eye
  line, mustaches on `upperLip`, full beards from the cheeks to the chin).
  A full beard's top is a U, not a flat line across the cheeks: build it
  with `fullBeardPath` (`components/illustration/face/beards.tsx`), whose arms are sideburns
  in front of the ears (up to about the ear's top, below the eyes, never
  over the ear) and whose curve sweeps down the cheeks and scoops just under
  the nose; each beard only draws its own bottom from jaw to jaw.
  Drawings that follow the face's outline (chops, chin-strap, ears, an eye
  patch) are easier traced in card space: viewBox `0 0 100 120`, where x is
  % across and y is 1.2 × % down, so grid readings go straight in.
- **Hats** still use their own tuning (`WINTER_HAT_PLACEMENT` in
  `lib/winterHatModel.ts`): see "Hats" below.

## Shirts

Every shirt fills one outline, traced on the photo and saved as `shirt` in
`data/face.json`. The outline has two templates, its two necklines:

| Template | Neckline | For |
|----------|----------|-----|
| `v` | From each collar point down to an apex, leaving his own collar showing | Open collars, jackets and robes worn over his shirt (Santa suit, elf tunic, Hawaiian, flannel, pirate coat, wizard robe) |
| `closed` | One curve between the collar points, passing just under the chin | Crew necks, a shirt buttoned to the neck, anything that wraps the neck (both sweaters, hockey jersey, tuxedo, scarf) |

### Trace the outline (new photo, or a sliver of his shirt shows)

1. `npm run photo:grid` and open it: the current outline is drawn over the
   photo (open V orange, closed green).
2. Read off the grid, in % of the card:
   - `leftShoulder.edge` / `rightShoulder.edge`: where his shirt's top meets
     each side of the card;
   - `leftShoulder.neck` / `rightShoulder.neck`: his collar points, where
     the collar leaves the neck;
   - `v`: the open V's sides and apex (below the chin, inside his collar);
   - `closed`: the curve's control point. The curve's middle lands halfway
     between the control and the collar points' average height, so for a
     curve through height `t` (about 1.5 below `chin`), set the control's
     y to `2 × t − (left neck y + right neck y) / 2`. Check the green line
     runs just under the `chin` dot.
3. Err **outside** his shirt: the line should sit on the background or skin
   just past his collar and shoulders, never inside them, or a sliver of
   his real shirt shows next to the drawing.
4. Save them in `data/face.json`, rerun the grid, then `npm run build` and
   `npm run photo:sheet -- --only Shirts` to see every shirt on the new line.
   `npm test` checks the closed neckline sits just under the chin and the V
   opens below it.

### Draw a new shirt

1. Add the item to `PHOTO_ACCESSORIES` (`lib/photoAccessoryModel.ts`) with
   `slot: 'shirt'` and its template, `neckline: 'v'` or `'closed'`.
2. Register it in `SHIRT_FILL` (`components/illustration/WinterShirts.tsx`)
   under the same id: its body `paint` and a `Details` component.
   `WinterShirtArt` draws the body once, clipped to the outline, and
   `Details` gets the geometry `g` to draw over it. Build details from the outline, never from
   fixed numbers near the neck or shoulders, so it follows a retrace:
   - `collarTrim(g, paint)` for the collar: a trim along the V, or a ribbed
     crew collar on a closed neck. Draw it **last** when bands cross the neck,
     so the collar sits on top.
   - `chestBand(g, y0, y1, paint)` for a straight band across the chest (it
     stops at an open V, runs through under a closed neck).
   - `yokeBand(g, offset, thickness, paint)` and `shoulderY(g, x)` for
     anything that follows the shoulders (a yoke, a zigzag, motifs on the
     shoulder panels).
   - `neckFront(g)` for anything centered under the neck (a tie, a tree, a
     button line): the V's apex, or the closed curve's middle.
   - `hemRib(g, paint)` for a knit hem at the card's bottom edge.
   - Something only one template has (the tuxedo's white shirt between the
     closed neck and the jacket's V) can use both: `closedNeckPath(g)` and
     `vCollarTrim(g, ...)` draw the other template's line inside this one.
   Things far from the neck (a pocket square, flowers, stars) can sit at
   fixed card positions.
3. Check it: `npm run build`, `npm run photo:sheet -- --only Shirts`, at
   desktop and `--width 375`. Move a shirt between templates by changing its
   `neckline`; a fill built from the helpers needs no other
   change.

## Hats

Hats sit above the brim line (`WINTER_HAT_PLACEMENT`: `brim` is the hat's
bottom edge, about a third of the way up from the brows to the hairline;
`left` and `width` size it as a share of the card plus a fixed margin).
Drawings use a 100 × 80 viewBox whose bottom band is the head fit.

- **Cover the hair, keep the shape.** Hair pokes out at the sides when
  the crown or cone is narrower than his hair just above the brim, or the
  brim stops short of the temples. Balance three levers, in this order:
  1. **Shape:** let the part that touches the head do the covering (a brim
     curled up at the ends, a cone that flares at its base) while the rest
     keeps the hat's real silhouette. Never just widen a crown toward the
     bottom: the top hat turned into a bucket and the wizard hat into a
     tent that way.
  2. **Scale:** then size the whole hat (`width` in `WINTER_HAT_PLACEMENT`)
     only as far as coverage still needs: once reshaped, the top hat and
     wizard hat both needed only the elf fit (+10%).
  3. **Height:** last, trim the crown so it tops out near the Santa hat's
     tip; a bigger hat is also a taller one.
  The hair isn't symmetric: on the current photo it sweeps up higher on his
  right (the card's right), so a crown that narrows evenly leaves a patch
  there. Lean or fill that side (the wizard cone leans right) rather than
  widening the whole hat. Check both sides zoomed in: screenshot the page
  at `deviceScaleFactor: 3` and crop to the top of the card; at normal size
  a small patch of hair is easy to miss.
- **Mind what's above.** On desktop the hat spills over the space above
  the card toward the header's string lights; on phones it runs behind the
  quick-outfit tiles (which are opaque and sit above it). Keep crowns about
  as tall as the Santa hat.
- Check every hat: `npm run photo:sheet -- --only Hats` (the sheet crops at
  the card, so tall crowns are cut there), then the page itself at desktop
  and 375px.

## 3. Check every drawing

1. `npm run build`, then `npm run photo:sheet` and
   `npm run photo:sheet -- --width 375` (the phone card). `--only Beards`
   checks one row; `--lines` draws dashed lines at the eyes (magenta), ears
   (green), nose bottom (cyan) and chin (yellow), so a drawing that covers
   the nose or sits low on the ears shows at a glance. On a machine without
   Chrome, set `CHROMIUM_PATH`.
2. Look at each card: nothing covers the nose that shouldn't, eyewear sits
   on the eyes, beards follow the jaw, nothing floats off the face.
3. `npm test` (the face-fit and placement tests in
   `lib/__tests__/photoAccessory.test.ts`).

Never commit the `.cache` images. Spec: `docs/specs/disco-seasons.md`
("Dressing the bio picture").

## How a tuning round goes

What worked while building the dress-up with the owner:

- **Fix the shape before the position.** When a drawing keeps looking off
  after a move or two (the full beards covered the nose, then looked
  dropped), the outline is wrong, not the placement: redraw it on the
  landmarks (the U-shaped beard top) instead of nudging it again.
- **Small steps, then compare side by side.** Move by a percent or two;
  if a move overshoots, split the difference rather than going back. Show
  the owner one strip with every affected drawing (a zoomed crop of the
  card with `--lines`), not one drawing at a time.
- **Change the shared part once.** A fix that applies to a family of
  drawings (full beards, both shirt templates, the hat fits) goes in its
  shared helper or placement, and every member is checked in the same
  sheet.
- **Changing a box changes its anchor.** Anchored drawings are placed by
  their viewBox's center, so growing a viewBox (taller sideburns) moves the
  drawing unless `FACE_ART_PLACEMENT` moves with it by half the growth
  (in card %, at the drawing's scale). Picker tiles show the whole viewBox
  unless a `tileViewBox` crops it: look at the row after a box grows.
- **Commit each round** the owner accepts, with a one-line message saying
  what moved and why, so a step back is one revert.
