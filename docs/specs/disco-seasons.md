# Spec: Disco seasons (Space and Winter)

Status: **live**, Winter by default · Owner: Tom Bohn · Model: `lib/discoSeasonModel.ts` · Art: `components/starfield/seasons.tsx`

Disco mode itself (stars, threshold, DJ stand, ink style) is in
[star-controls.md](./star-controls.md). This spec covers what changes with the
season.

## 1. The idea

A season is a full look for the same party:

| | Space (the original) | Winter |
|---|---|---|
| Centerpiece | Mirror ball beside the page title | Big moon in the top-right sky |
| Header | – | String of holiday lights |
| Stand | – | Snow along the top edge |
| Playlist (`data/music.json`) | `disco` | `winter` |
| Party lights | Spotlights, Lasers, Dance floor, Spaceship, Aliens | Aurora, Snow, Santa, Trees, Friends, Elves |
| Bio picture | – | Hat picker |

`FEATURES.discoSeason` (`lib/features.ts`) is the season visitors get. While
`FEATURES.seasonPicker` is on, a picker in the star popover overrides it for
that browser (localStorage `disco-season`), and a Share link can carry it
(`s`).

Changing season starts a new party: the lights go off, the stand slides up
again and the new playlist opens on a random track.

## 2. How it fits together

| What | Where |
|------|-------|
| Facts: label, playlist, lights, wording, `dressUp` | `DISCO_SEASONS`, `lib/discoSeasonModel.ts` |
| Art: centerpiece, header and stand decor | `SEASON_ART`, `components/starfield/seasons.tsx` |
| A light's sky art | `EFFECTS`, `components/starfield/PartyLights.tsx` |
| A light's dancers on the stand | `STAND_DANCERS`, `components/starfield/DjStand.tsx` |
| Party state (lights, Hide text) | `lib/discoPartyModel.ts`, `lib/useDiscoParty.ts` |
| CSS hook | `data-season` on the centerpiece's stage and on the stand |

Components never ask "is it winter?". They read the season's row or its art,
so a new season is data and drawings.

### Add a season or a light

**A light:**

1. Add a row to the season's `lights`. Ids are unique across all seasons. Set
   `wideOnly` if it needs room beside the text.
2. Add its entry to `EFFECTS`: the sky art, or `null` if it only dances on the
   stand. TypeScript fails until you do.
3. If it dances, add its crew to `STAND_DANCERS`.
4. Put its CSS in its own `app/<light>.css`, imported by `app/party.css`, with a
   reduced-motion rule.

Share links, saving and the Lights tray pick it up from the row.

**A season:**

1. Add a playlist to `data/music.json`.
2. Add a row to `DISCO_SEASONS`, then its art to `SEASON_ART`.
3. Add its lights, as above.
4. To make it the default, set `FEATURES.discoSeason`. That takes a PR and a
   deploy.

## 3. Winter

Drawn in the ink style ([star-controls.md](./star-controls.md), section 6d).
Nothing flashes: every glow swells and fades over more than a second.

### Scenery

- **Moon** (`Moon.tsx`, `app/disco.css`): a full moon with craters and a
  sleepy, happy face. Its dark side is a crescent of turning mirror tiles
  (`SlidingFacets`, shared with the mirror ball). It doesn't sway: with no
  string, a swinging moon reads as a wobble.
- **Holiday lights** (`HolidayLights.tsx`, `app/winter.css`): a swagged wire
  under the header with red, green, gold and blue bulbs, each twinkling on its
  own 1.4–2.4s clock. Page content steps down a little, and the "On this page"
  bar sticks 32px lower (`--holiday-lights-clearance`), so the lights cover
  neither.
- **Stand snow** (`StandSnow.tsx`): an ink snow cap along the stand's top edge.

### Party lights

- **Aurora** (`PartyLights.tsx`, `app/winter.css`): three soft ribbons across
  the upper sky.
- **Snow** (`Snow.tsx`, `app/snow.css`): three layers of flakes, plus a drift
  that rises from the bottom of the screen over 2.5 minutes, up to 40–64px.
  Switched off early, the drift sinks from wherever it had reached.
- **Santa** (`Santa.tsx`, `app/santa.css`): 1–3s after the light comes on,
  then every 18–30s, the sleigh crosses the sky in 16s and drops 3–6 presents.
  They pile up along the bottom, at most two high, preferring places the stand
  doesn't cover. Once the pile is full, Santa stops dropping.
- **Trees** (`ChristmasTrees.tsx`, `app/trees.css`): one in each bottom corner,
  half the window's height, with tinsel, baubles, 21 twinkling bulbs and a
  star. On narrower laptops they lean off the screen's edge. Shown from 64rem
  up (`wideOnly` hides the button and the art below that).
- **Friends** (`WinterFriends.tsx`): an elf, a snowman, a reindeer and a
  chimney dance on the stand. They use the same frame and moves as the aliens
  (`StandCrew.tsx`, `app/stand-crew.css`).
- **Elves** (`Elves.tsx`, `app/elves.css`): elves parachute in, at most one per
  side, look around and walk off along the snow line. `ElfBody.tsx` draws both
  these and the dancing elf.

The sky's order, back to front: snow, trees, Santa and presents, elves. The
whole site's order is in
[ARCHITECTURE.md](../ARCHITECTURE.md#stacking-order).

### Dressing the bio picture

While Winter Disco is on, the profile photo on Home and About (and the
holiday card) can be dressed up in four parts: a hat, a beard, eyewear and a
shirt.

- **One panel, every page:** Home, About and the holiday card place the
  same picker panel (`PhotoDressPickers`, in `components/starfield/PhotoDressSlot.tsx`)
  with the photo (`PhotoDressPhoto`, through `ProfilePhoto`), so a layout change
  lands everywhere at once. The panel is a row per picker, every tile
  showing, with its hint (`DRESS_UP_COPY` in `PhotoDress.tsx`, with the panel's other words): Quick
  outfits, then Hats, Eyewear, Beards, Shirts. On phones it sits right under
  the photo: on Home after the bio, on About between the photo and the bio,
  on the card after the greeting. On desktop it sits under the hero on Home,
  under the About me bio on About (beside the photo, which stays in view as you
  scroll), and across the card under the greeting. Home and About frame it in
  a glass card (`ProfilePhotoPickers`); the card puts it after a rule.
- **Quick outfits**: None, Santa, Elf, Winter, Jack Frost, Pirate, Wizard,
  Lumberjack, Fancy, Nutcracker, Snowman, Après-ski, Ugly-sweater party and
  Snow King, then Custom. One pick sets all four parts
  (`QUICK_OUTFITS` in `lib/outfitModel.ts`); every outfit but None wears a
  hat and a shirt (a test checks). `icon` picks the tile's drawing: the
  hat, or one of the outfit's parts when the hat doesn't say it
  (Lumberjack's earmuffs show its flannel). The row rests on the outfit the
  photo wears exactly (`currentOutfit`), else on **Custom** (`CUSTOM_OUTFIT`,
  a dress-form drawing): a stop that puts nothing on. It can't be picked on
  desktop, and a dial stopped on it turns back to the outfit worn.
- **Idle moves:** most worn parts move on the photo. Hats: Santa's pom-pom
  swings, the elf bell jingles, the beanie's pom bounces, the reindeer's
  ears flick, the tree hat's ornaments and star glint, the wizard hat's
  stars twinkle, the Nutcracker shako's plume sways, the ice crown glints
  and the gingerbread house's chimney smokes. Eyewear: the light-up
  glasses' bulbs chase round each lens, snowflakes and peppermint swirls
  turn, star, aviator, ornament and ski-goggle lenses glint, frost creeps
  over the frosted glasses, the monocle's chain swings, the disguise's brows
  waggle and the heart glasses beat. Beards: the icicle beard glints and
  drips, snowflakes settle and melt on the snowy beard, the handlebar
  mustache twitches, Rudolph's nose blinks, tinsel twinkles and the
  snowman's coal smile does the wave. Shirts: the reindeer sweater's noses
  blink, the light-up sweater's bulbs chase, the Santa buckle and a
  Nutcracker coat button glint, the elf tunic's bells jingle, the tuxedo's
  bow tie spins now and then and the puffer's lift ticket swings. Still: the
  big filtered drawings (Santa and wizard beards, Viking helmet, jerseys),
  and the trapper's flaps and the scarf's tails, which tuck under other
  parts. A moving part is drawn in its drawing's `moving` / `Moving` slot,
  outside the wobble filter, through `DressMove`
  (`components/illustration/DressMove.tsx`: swing, jingle, twinkle, glint,
  drip, puff, spin, bob, beat, twirl; keyframes in `app/winter-hat.css`).
  A drawing that moves as a whole (the mustache, the heart glasses) sets
  `move` instead, for a brief move that then rests. Details only a few
  pixels across on a phone (glints, the sweater's noses, the elf's bells)
  are `small`: they grow 1.6× on phone-width photos (not in focus mode).
  The picker tiles stay still, and nothing moves with reduced motion. Plan:
  `docs/plans/dress-up-winter-additions.md`.
- **The DJ stand folds** when a visitor picks in the dress-up (a row sends
  `PHOTO_PICK_EVENT` from inside `[data-folds-dj-stand]`; `DjStand` listens), so
  the fixed stand stops covering the rows. Once the visitor unfolds it by
  hand, picks leave it open. Keyboard focus scrolls clear of the stand
  (`scroll-padding-bottom: var(--dj-stand-h)`).
- **Layout:** the photo has room above it for the tallest hats (clear of a
  sticky bar such as About's "On this page"). On desktop (1024px and up
  with a mouse or trackpad, or wider than 1400px) each caption sits beside its row, every tile showing
  (`PhotoTilePicker`); between about 1024 and 1150px the tiles shrink a little (to 2.9rem at least)
  so every row of 15 stays on one line.
- **Phones and tablets turn dials** (`PhotoDialPicker`, where `DIAL_QUERY`
  in `components/starfield/pickerParts.tsx` matches: below 1024px, or a
  touch-only screen up to 1400px, so a big iPad in either orientation): each
  row is a combination-lock wheel with a fixed window in its middle;
  drag it left and right, and whatever comes to rest in the window is
  picked. A tap turns that tile into the window. The wheel has no ends: its
  stops are drawn five times end to end (`DIAL_COPIES` in
  `lib/pickerModel.ts`) and brought back to the middle copy whenever it
  rests, so None sits between the last stop and the first. The window
  shows whole tiles only: as many either side as fit (`dialSide`, at least
  one, never a stop twice), about two on phones, four or five on tablets.
  Tiles shrink and fade away from the window (a scroll-driven animation;
  flat with reduced motion or without support). A pick made elsewhere (a
  quick outfit, a Share link, Reset) turns the dial to it without picking.
  On phones (below 640px) the tiles are smaller (each dial 48px tall), the
  hint follows the rows, and the photo shrinks on short screens so it and
  all five rows fit between the header and the folded DJ stand (`--photo-h`
  in `app/winter-hat.css`). Plan: `docs/plans/dress-up-dial-picker.md`.
- **Focus mode** (phones and tablets, `PhotoDressFocus`): an expand button
  in the photo's bottom-right corner opens the photo and every dial in a
  full-screen modal dialog (native `<dialog>`, `showModal`, in the top layer
  over the header and the DJ stand). Nothing scrolls: the page behind is
  locked, and the dialog is the screen's height (`dvh`, inside the safe
  areas): a bar with the title, a one-line hint under it ("Drag a row; what
  stops in the box is worn.", the dialog's description) and an X, the photo as big as the room
  left (up to 36rem tall), then the rows (names above the dials on portrait
  phones; wider, an empty column as wide as the names after each dial, so
  its window sits under the middle of the photo; a phone or touch tablet on its side puts the photo left and the
  rows right). Picks apply live, so
  leaving only closes it: the X, Escape, or the phone's Back (opening adds
  one history entry, and closing any other way takes it back off). Focus
  goes back to the button, and the page keeps its scroll position. That
  entry's address carries `?dress=full`, a deep link: a page opened with it
  starts in focus mode (desktop scrolls to the panel instead), and
  `/?d=1&s=winter&dress=full` gets any visitor there
  ([url-deep-link-state.md](./url-deep-link-state.md)).
- **Tile names** start with the word on the tile, then the full label
  ("Stache: Handlebar mustache"), so voice control finds a tile by what it
  shows. Each row is announced with how it works ("Pick one; None takes it
  off"). Each row is a radio group and one Tab stop (its picked tile);
  arrow keys pick the next tile, wrapping around, and Home and End the
  ends. Only the photo floats; the tiles stay still.
- **A row per part**, in the order the parts sit on the face: Hats,
  Eyewear, Beards, Shirts. Each row is one choice and starts with **None**
  (`noneStop`, one ringed-slash drawing for every row, `NoneTileArt` in
  `components/illustration/TileMarks.tsx`), which takes that part off.
- **Hats** (`WINTER_HATS` in `lib/winterHatModel.ts`): Santa, Elf (the hat
  brings elf ears), Winter beanie, Reindeer antlers and ears, Trapper hat
  (fur ear flaps), Christmas tree, Viking helmet, Pirate tricorn, Wizard
  hat, Top hat, Earmuffs, Nutcracker shako, Ice crown, Gingerbread house. A
  hat is a `brim` drawing that may spill past the frame
  (`components/illustration/WinterHats.tsx`, fit by `WINTER_HAT_PLACEMENT`),
  a `face` drawing inside it, or both. Saved as `winter-bio-hat`, shared as
  `h`.
- **Beards, eyewear and shirts** (`PHOTO_ACCESSORIES` in
  `lib/photoAccessoryModel.ts`): fourteen beards (Santa, handlebar mustache,
  Viking, Jack Frost icicle beard, snowy lumberjack beard, goatee, mutton
  chops, Fu Manchu, wizard, chin-strap, pirate, Rudolph's red nose, tinsel
  beard, snowman face), fourteen eyewear (glasses, ski goggles, monocle,
  snowflake glasses, Christmas-light glasses, star sunglasses, disguise
  glasses, 3D glasses, heart sunglasses, pirate eye patch, aviators,
  peppermint candy glasses, ornament glasses, frosted glasses) and fourteen
  shirts (Santa suit, elf tunic, winter sweater, reindeer sweater, tuxedo
  with bow tie, Hawaiian, hockey jersey, lumberjack flannel, pirate coat,
  wizard robe, striped scarf, light-up holiday sweater, Nutcracker coat,
  puffer ski jacket; each a
  shirt accessory drawn by `WinterShirts.tsx` under its own id inside the shirt outline traced from
  the photo, `shirt` in `data/face.json`, read through `lib/shirtModel.ts`).
  The outline has two templates, its necklines (each shirt's `neckline`): an open
  V that leaves his own collar showing (Santa suit, elf tunic, Hawaiian,
  flannel, pirate coat, wizard robe), or `closed`, a curve just under the
  chin: the sweaters, the hockey jersey and the Nutcracker coat get a crew
  collar, the puffer a stand-up collar zipped to it, the
  tuxedo a white collared shirt and bow tie inside its lapels, and the
  scarf wraps the neck. `collarTrim`, `chestBand` and `yokeBand` follow the
  shirt's template, so a shirt moves between the two by changing its
  `neckline`. Saved together as
  `winter-bio-accessories`, shared as `a`. A test keeps all four rows, hats
  included, at fourteen.
- **Fitting the face:** the face drawings
  (`components/illustration/face/`, drawn by `PhotoAccessories.tsx`) are placed on a measured
  face, not by eye. `data/face.json` holds the landmarks measured on the
  photo; `lib/faceModel.ts` maps the reference face the drawings were tuned
  on onto it (`FACE_FIT`), so a new photo needs new measurements, not new
  drawings. Drawings that follow the face's outline (mutton chops,
  chin-strap, eye patch, earmuffs, elf ears) are traced in card space
  (viewBox `0 0 100 120`) and fill the card. `npm run photo:grid` and
  `npm run photo:sheet` measure and check; the steps are in
  `.cursor/skills/photo-face-fit/SKILL.md`, which also covers tracing the
  shirt outline and drawing a new shirt. Hats keep their own tuning
  (`WINTER_HAT_PLACEMENT`); their crowns are wide enough to hide his hair.
- **Layers:** the picture is built bottom first: shirt, beard, eyewear
  (glasses over a beard's top), then the hat on top, its face part (elf
  ears, earmuffs) included (`LAYER_ORDER` in `lib/photoAccessoryModel.ts`;
  brim hats sit above the card anyway).
- Look in `app/winter-hat.css`; the pickers are `PhotoTilePicker.tsx`
  (desktop) and `PhotoDialPicker.tsx` (phones and tablets), sharing
  `pickerParts.tsx`, and the photo and panel `PhotoDress.tsx`, all in
  `components/starfield/`. Pages use them through `PhotoDressSlot.tsx`, which
  downloads the rest when the photo can first be dressed.

### Reduced motion

Everything holds still and stays visible: flakes hang, the drift is full, bulbs
rest at `--holiday-twinkle-rest`, Santa is parked over a small pile, one elf
stands per side, and the photo's hats and accessories appear without settling.

## 4. Frame rate

Measured at launch (static build, 6× CPU throttle, frames per second, about ±3
between runs). Not remeasured since the elves and the ink snow were added.

| 1280px | nothing on | one light | all lights |
|---|---|---|---|
| Space | 60 | Aliens 48 | 43 |
| Winter | 40 | Friends 36, others 39–40 | 33 |

At 375px everything stayed at 54 or above. Winter's lower base comes from the
header lights and the moon together. Hiding either one brings it back to 55–58.
**Open:** this needs a profiling pass of its own.

**The dress-up** (#405, December 2026, same throttle, headless, so compare the
numbers with each other, not with the table above):

- Wearing something costs little or nothing measurable. The drop from 40 to 6fps
  logged in #405 could not be reproduced, on this build or reliably on the one
  before the star canvas (#420), so its cause is unknown.
- On phones the dials were the largest cost: all 375 drawn slots were kept
  rendered, and most were animated, to show a few per row. The slots now set
  `content-visibility: auto`, so the browser skips those far out of view: Home at
  375px in the Santa outfit went from about 8 to 18fps.

## 5. Decisions (owner, Dec 2026)

- The moon has a face and a little disco sparkle. Santa doesn't cross it,
  because he has his own light.
- Presents pile up, and the pile is capped.
- Stars keep their rainbow colors in winter.
- The season picker stays on, so visitors can switch.
- After the holidays, a PR sets `discoSeason` back to `'space'`.
