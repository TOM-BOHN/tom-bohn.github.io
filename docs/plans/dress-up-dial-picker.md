# Dress-up pickers on phones: a combination-lock dial

Status: **built** (decisions at the end; the curve extra included). Where it differs from the first draft: the tile count is set by a `ResizeObserver` alone (`dialSide`), and the shared pieces live in `components/starfield/pickerParts.tsx`, the dial maths in `lib/pickerModel.ts`. Feature: the bio-picture dress-up
(`docs/plans/bio-picture-dress-up.md`, spec `docs/specs/disco-seasons.md` →
"Dressing the bio picture").

## The ask

On phones, stop tapping tiles. Each row gets a fixed selection outline in its
middle; you drag the row left and right, and whatever settles in the outline is
worn, like the wheels of a combination lock. To make that work, every row needs
a **None** stop, and the Quick outfits row needs a **Custom** stop for a mix
that isn't one of the presets.

## Today

- `components/starfield/PhotoTilePicker.tsx`: a row of `aria-pressed` tile
  buttons; under 1024px it's a horizontal scroll strip (snap `start`, fades),
  640–1023px wraps instead.
- Hats, Eyewear, Beards, Shirts rows are toggles (tap the lit tile again to take
  it off). Only Quick outfits has a None tile; the Hats row has `NoHatArt`
  already drawn (`WinterHatTileArt id="none"`) but no tile.
- `DjStand` folds when an `[aria-pressed]` tile inside `[data-folds-dj-stand]`
  is clicked.
- The phone fit (`--photo-below` in `app/winter-hat.css`) counts five rows of
  `--dress-tile-size`.

## Design

### 1. Every row is one choice with a None stop (all widths)

- **Model** (no React):
  - Rows: `PartPickers` in `PhotoDress.tsx` maps Hats and `ACCESSORY_SLOTS`
    the same way, each with None first (`noneStop` in `lib/pickerModel.ts`).
  - `noneStop(noun)` → `{ id: 'none', label: 'No <part>', short: 'None' }`
    prepended per row. Hats already has `'none'` as a `WinterHatId`;
    accessories use a row-local `'none'` that maps to "take this slot off"
    (`wearInSlot(worn, slot, id | null)` replaces `toggleAccessory`).
  - Quick outfits: add `{ id: 'custom', short: 'Custom', label: 'Your own mix' }`
    at the end. `currentOutfit(hat, worn)` returns the matching preset id, else
    `'custom'` (never undefined, so the dial always has something centred).
  - The "eleven per row" test becomes "eleven plus None"; a new test covers
    `currentOutfit` and `wearInSlot`.
- **Desktop and tablet keep tapping** (a mouse has nothing to drag), but the
  rows become radio groups: tap None to take a part off; tapping the lit tile
  no longer toggles. One behaviour on every width.
- **Icons**: one shared `NoneTileArt` (a dashed empty circle with a slash, ink
  style, `components/illustration/`) for every None tile, replacing the
  bare-hat `NoHatArt` there; a new `CustomOutfitArt` (a small mannequin/dress
  form with a sparkle) for Custom.

### 2. The dial (phones and tablets, below 1024px)

A new `PhotoDialPicker` view of the same row props, chosen by
`useMediaQuery("(max-width: 1023px)")` inside `PhotoTilePicker` (one component,
two layouts).

- **Layout**: the strip keeps its place beside the row caption. A fixed
  outline (`.photo-dial-window`, `pointer-events: none`, theme accent ring) sits
  at the strip's centre. Strip padding of `50% − tile/2` on both sides lets the
  first and last tiles reach the centre. Fades at both ends; tiles away from the
  centre dim slightly so the window reads as "the pick".
- **Snap**: `scroll-snap-type: x mandatory`, `scroll-snap-align: center`,
  `scroll-snap-stop: always` (one stop per flick is optional; see decisions).
- **Selecting**: on settle (`scrollend`, with a 120ms debounced `scroll`
  fallback for browsers without it), the centred index =
  `round(scrollLeft / (tile + gap))`; if it differs from the current value and
  the scroll was started by the visitor (pointer, touch, wheel or key), call
  `onPick`. Programmatic scrolls never pick, so there's no feedback loop.
- **Following outside changes**: when the value changes elsewhere (a quick
  outfit sets the four part dials, a part dial moves the outfit dial to its
  preset or Custom, a Share link, Reset), the dial scrolls that item into the
  window (smooth unless reduced motion). This replaces `revealPick`.
- **Custom on the outfit dial**: landing on Custom puts back the visitor's last
  own mix (kept in memory for the visit); with no mix yet it leaves the picture
  as it is. (Decision below.)
- **Tap**: tapping a tile off-centre scrolls it into the window, which then
  picks it. Kept as a quiet fallback for screen readers and switch access;
  there's no tap-to-toggle anywhere.
- **Accessibility**: each dial is `role="radiogroup"` named by its caption,
  tiles `role="radio"` + `aria-checked`, one Tab stop; Left/Right/Home/End move
  the selection and scroll it into the window (radio semantics: arrows pick).
  The live name of the centred item is already the checked radio's name, so no
  extra live region.
- **DJ stand fold**: `DjStand` listens for a `dress-up-pick` event (dispatched
  by both layouts' `onPick`) instead of clicks on `[aria-pressed]`, so a drag
  folds it too.

### 3. Fit and copy

- Row height is unchanged, so `--photo-below` stays; re-check at 375×667 and
  390×844 that the photo plus five dials clear the folded stand.
- `DRESS_UP_COPY`: phone hint "Drag each row; whatever stops in the box is
  worn." Row hint becomes "Pick one; None takes it off." Update
  `docs/site-content.json` entry if the wording moves.
- Spec (`docs/specs/disco-seasons.md` → "Phones swipe", "Tile names") and
  `docs/plans/bio-picture-dress-up.md` updated.
- `scripts/photo/dress-sheet.js`: picks by `role="radio"` name instead of
  `aria-pressed`; check `--width 375` still drives the dials (it can call the
  keyboard path).

## Files

| File | Change |
|------|--------|
| `lib/outfitModel.ts` | `custom` outfit, `currentOutfit()` |
| `lib/photoAccessoryModel.ts` | `wearInSlot()`; None items per slot |
| `lib/__tests__/photoAccessory.test.ts` (+ outfit test) | row lengths, `currentOutfit`, `wearInSlot` |
| `components/starfield/PhotoTilePicker.tsx` | radio semantics; dial layout under 640px; settle detection; follow-value scroll |
| `components/starfield/PhotoDress.tsx` | rows from one table; None/Custom art; `dress-up-pick` event |
| `components/starfield/DjStand.tsx` | fold on `dress-up-pick` |
| `components/illustration/` | `NoneTileArt`, `CustomOutfitArt` (ink kit) |
| `app/winter-hat.css` | dial window, centre padding, mandatory centre snap, dimming |
| `docs/specs/disco-seasons.md`, `docs/plans/bio-picture-dress-up.md`, `docs/site-content.json` | behaviour and copy |
| `scripts/photo/dress-sheet.js` | select by radio |

## Review and checks

**Full** tier (shared picker component, new illustrations, behaviour change):
code-standards and UX reviews; screenshots at 375 and 390 wide in dark Disco
Winter, plus desktop and tablet to confirm the None tiles; a Playwright touch
drag on a phone viewport to confirm settle → pick, outfit ↔ part dial sync, no
pick on programmatic scroll, and the stand folding. `npm run build`, `lint`,
`test`, `docs:check`. Release Notes entry joins the `bio-dress-up` initiative.

## Decisions (owner, 2026-12-19)

1. **Dial on phones and tablets** (below 1024px). Desktop keeps visible tiles.
2. **Custom does nothing.** It's where the outfit dial rests when the parts
   don't match a preset. Dragging onto it while wearing a preset changes
   nothing, and the dial eases back to that preset. On desktop it's a tile you
   can't click; it lights up only while you're wearing your own mix.
3. **Tap** picks the tile and turns it into the box; dragging is the main way.
4. **A pick applies when the dial comes to rest.**
5. **None everywhere**; no tapping the lit tile again to take it off.

### Infinite dial (proposed, to confirm)

- Each row is drawn about five times end to end with the browser's own
  scrolling and snap; when it comes to rest in an outer copy, jump the
  scroll position back to the same tile in the middle copy (it's still, so
  the jump can't be seen).
- Only the middle copy is real radio buttons; the copies are drawings
  (`aria-hidden`), and tapping one works out which item it is.
- **None sits at the seam** (last item, None, first item), and by default it
  rests in the box with neighbours on both sides.
- Optional curve: tiles shrink and fade toward the edges with a
  scroll-driven animation (off when reduced motion is on, flat where
  the browser can't do it).
- The 640–1023px wrap rules in `app/winter-hat.css` go; the strip rules
  apply below 1024px.

### How many tiles show (owner, 2026-12-19)

- The window shows an odd number of whole tiles: the centre plus `k` on each
  side, `k` = as many whole tiles as fit in the row's width, at least 1, and
  capped so no item shows twice (`2k + 1` ≤ the row's stops: 5 per side for
  the 12-stop rows, 4 for Quick outfits).
- The strip is sized to exactly `2k + 1` tile spacings, so the end fades fall
  on tile boundaries (container query on the row's width, `round(down, …)`,
  with a `ResizeObserver` fallback that sets `--dial-side`).
- Rough estimate (to be measured): beside the caption, a 375–390px phone
  gives the strip about 240–260px, and five of today's 48px tiles need about
  265px. So the dial spaces tiles about 42px apart and scales the centre one to
  about 48px inside the outline, with side tiles shrinking and fading
  (the curve). That gives about 1 per side at 320px, 2 at 360–430px,
  3–4 on portrait tablets and 4–5 in landscape.
- Check: screenshots at 320, 375, 390, 430, 768 and 1024 wide showing the
  per-side count.
