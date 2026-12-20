# Dress-up pickers on phones: a combination-lock dial

Status: **built** (#380); **focus mode subplan below: built** (decisions: phones and tablets, Back closes it, names above the dials, opened only by its button) (decisions at the end; the curve extra included). Where it differs from the first draft: the tile count is set by a `ResizeObserver` alone (`dialSide`), and the shared pieces live in `components/starfield/pickerParts.tsx`, the dial maths in `lib/pickerModel.ts`. Feature: the bio-picture dress-up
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

## Subplan: focus mode (built, 2026-12-19)

As built, where it differs from the proposal below:

- **The button** is an expand icon in the photo's bottom-right corner, not
  a "Full screen" button on the panel: a row for it cost about 2rem that
  small phones (375×667) don't have (the last dial slid under the folded
  stand), and a corner expand icon is what image and video viewers use.
- **Behind it** is the plain page color; no stars showing through.
- **Names above the dials** on portrait phones only; tablets and a phone
  on its side keep them beside (there's width to spare, not height).
- **Big tablets** (owner, after launch): touch-only screens up to 1400px
  wide get the dials and focus mode in both orientations (`DIAL_QUERY`
  adds `(hover: none) and (pointer: coarse) and (max-width: 1400px)`; an
  iPad Pro 13" is 1032px upright, most iPads 1133–1376px sideways).
  Sideways they use the photo-left, rows-right layout, and the focus photo
  goes up to 36rem tall (the 800px source stays sharp enough).
- **Deep link** (owner, after launch): `?dress=full` (a live key in
  `lib/urlState.ts`). Focus mode is open exactly while the address has it:
  the button pushes an entry with it, Back pops it, and a page opened with it
  moves the key to an entry of its own so Back lands on the page. Desktop
  scrolls the panel into view and drops the key. For any visitor:
  `/?d=1&s=winter&dress=full`.
- **Parking lot** (#385–#387): a one-line hint under the title (it sits
  beside the X, so the bar is no taller); a balancing column after each
  dial above 640px so the windows line up under the photo; and a phone on
  its side gets the compact DJ stand, folded at first, so the open one never
  covers the screen and its Fold button stays below the header.
- **Back**: opening pushes one history entry (Next's router keeps its own
  state in it); Back closes the dialog, and closing it any other way (X,
  Escape, Android's Back closing the dialog itself) takes the entry back off.

### The ask

On phones, a button opens the dress-up in a **focus mode**: the photo and
the five dials fill the screen, there's no vertical scrolling, and nothing
else of the page shows (header, page text, DJ stand, Back to top). The
visitor leaves with an **X** and lands back on the page where they were.

### Is this a common pattern?

Yes. It's the **full-screen modal** (Material calls it a "full-screen
dialog", Apple's guidelines a "full-screen modal presentation"): used on
phones for a focused task that needs the whole screen, with a close (X) at
the top. The closest relatives:

- Camera filter pickers (Instagram, Snapchat): a carousel turned under a
  fixed ring in the middle, over a full-screen preview. Our dial is that
  same control.
- Avatar editors (Memoji, Bitmoji): a preview on top and rows of parts below,
  nothing else on screen, and a Done or X to leave.
- Photo editors (iOS Photos): full screen, changes show live, Done or X to
  return.

Picks apply live (they already do), so there's nothing to save: the X just
closes. A stand-alone Done button isn't needed.

### Design

- **Native `<dialog>` opened with `showModal()`**, a new
  `PhotoDressFocus` in `components/starfield/`. That gives the top layer (above the
  header and the DJ stand, with no z-index to manage), makes the page behind
  it inert, traps focus, and returns focus to the button that opened it. It
  goes in the stacking-order table in `docs/ARCHITECTURE.md` as
  "top layer: dress-up focus mode".
- **No scrolling**: the dialog is `100dvh` tall (`dvh`, so the phone's
  toolbars don't push the dials off-screen), with the safe-area insets for
  the notch and home bar. While it's open, `html:has(dialog.dress-focus[open])`
  turns off page scrolling, and `overscroll-behavior: none` stops a swipe
  from scrolling the page behind it.
- **Layout** (a CSS grid, no JS sizing):
  1. a bar at the top: "Dress up" and the X (44px target);
  2. the photo, as big as the room left allows (keeping 4:5 and the hat
     headroom; the overlays scale with it because they're placed in %);
  3. the five dials, full width (more tiles either side than in the page
     panel, since there's no caption column to share: the caption moves
     above each dial as a small label, or stays beside it, see decisions).
  On a phone turned sideways, the photo sits on the left and the dials on
  the right.
- **Same pieces, no copies**: the dialog renders `PhotoDressPhoto` and the
  same `QuickOutfitPicker` / `PartPickers` that the panel uses, so the look
  stays in step (it's all in the saved hat and accessories).
- **The button that opens it**: an expand icon button "Full screen" at the
  top right of the dress-up panel, phones and tablets only (below 1024px,
  where the dials are). Desktop already shows every tile, so it gets
  none.
- **Behind it**: an opaque page-color backdrop with the star field
  showing faintly (it's still Disco). The music keeps playing; the DJ stand
  is simply covered.
- **Leaving**: the X. Escape also closes it (a native dialog does this
  for free, and keyboard users expect it). The phone's Back gesture: see
  decisions.
- **Not saved or shared**: focus mode isn't remembered or put in Share
  links; reloading shows the page.
- **Reduced motion**: it opens and closes without the slide-up.

### Files

| File | Change |
|------|--------|
| New `PhotoDressFocus` component, in components/starfield | the dialog: top bar, photo, rows |
| `components/starfield/PhotoDress.tsx` | the Full screen button on the panel; rows exported for the dialog |
| `components/ui/icons.tsx` | expand and close icons, if not there already |
| `app/winter-hat.css` | the dialog's grid, `100dvh`, safe areas, scroll lock, landscape |
| `docs/ARCHITECTURE.md` | top-layer row in the stacking order |
| `docs/specs/disco-seasons.md` | a focus mode bullet under "Dressing the bio picture" |

### Checks

Quick-to-Full review (a new component, no shared UI changed): screenshots at
320×568, 375×667, 390×844 and 844×390 (sideways) and 768×1024 with no
vertical scrollbar and every dial whole; open → drag a dial → X keeps
the look and the page's scroll position; Escape closes; focus returns to
the button; the page behind can't be scrolled or tabbed into.

### Decisions for the owner

1. **Where it's offered**: phones only (below 640px), or phones and
   tablets (below 1024px, recommended, where the dials are)?
2. **Back gesture**: should the phone's Back close focus mode (recommended:
   it's what people expect from a full-screen view, and it costs one
   history entry), or only the X and Escape, as you described?
3. **Captions in focus mode**: a small label above each dial so it can use
   the full width (recommended: about one more tile each side), or beside
   it, as on the page?
4. **Open by itself?** Only from the button (recommended), or also the first
   time a visitor touches a dial on a phone?
