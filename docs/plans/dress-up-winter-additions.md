# Bio-picture dress-up: winter and holiday additions, and idle animation

Status: **A built (★ parts in #399, the rest of its table in the phone-sizing batch); B (★ picks and
five outfits) built.** Left: B's alternates, if wanted. As built, B differs from the tables below:
the puffer has the closed neckline (it zips to the chin), the Nutcracker outfit wears the
handlebar mustache and no eyewear, the Snowman outfit no eyewear (its face is drawn on), and
Après-ski the Winter hat (no penguin beanie yet). After a look on the photo, the hot-cocoa mustache was swapped for Rudolph's red nose (its glow blinks); Après-ski wears the handlebar mustache instead, and the snowman face got a bigger carrot and five much bigger coal lumps. Three moves joined: puff (chimney smoke),
spin (peppermint swirls) and bob (the snowman's coal smile). Decisions: rows grow to **14**; idle loops run always
(not tied to the DJ stand), photo only, stopped under reduced motion. Follows [`bio-picture-dress-up.md`](bio-picture-dress-up.md)
(what's built). Spec: [`docs/specs/disco-seasons.md`](../specs/disco-seasons.md); fitting:
[`.cursor/skills/photo-face-fit/SKILL.md`](../../.cursor/skills/photo-face-fit/SKILL.md); drawing
and animation rules: [`.cursor/skills/artist-hand-drawn/SKILL.md`](../../.cursor/skills/artist-hand-drawn/SKILL.md)
("Animation and performance").

Two parts, which can ship separately:

- **A. Make existing accessories move:** small idle loops on parts that would really move
  (a pom-pom, bulbs, a bell). No model change and no new ids.
- **B. New accessories:** winter and holiday drawings in each row, plus quick outfits that use them.

## Owner decisions first

1. **Row length: decided, grow to 14.** `lib/__tests__/photoAccessory.test.ts` keeps every row at **11** today. Options were:
   - **Grow every row to 14** (recommended): add 3 per row, update the test to 14. Old Share
     links keep working because no id goes away. Check the phone dial
     (`docs/plans/dress-up-dial-picker.md`) with 15 stops, and the desktop tile rows still wrap
     cleanly at 1280px.
   - **Swap 3 per row, stay at 11:** drop the least wintry ones (Hawaiian shirt, heart shades,
     3D glasses, Fu Manchu, ...). Links that name a dropped id lose that part, because
     `normalizeAccessories` drops unknown ids. That is not ideal for a holiday card someone
     already sent.
2. **Which picks.** Section B lists 3 recommended picks per row, then alternates.
3. **Animation scope: decided, always.** Should idle loops run always, or only while Disco's DJ stand plays
   (`data-playing`)? Recommended: always, gently, and stopped under reduced motion.

## A. Idle animation for existing accessories

### Rules (from the ink skill)

- Move only **transform and opacity**, and only under `prefers-reduced-motion: no-preference`.
  The `reduce` block in `app/winter-hat.css` stops everything.
- **A moving part sits outside the drawing's `INK_STICKER` group**, or the wobble filter
  re-renders the whole drawing every frame. Draw it as its own small group with its own
  filter, or with no filter for glows and glints. Lay any still texture over it.
- Each loop **starts and ends at rest**: 2–6s periods, staggered with negative delays so two
  parts never tick together, and a long still pause in most loops so the picture is calm.
- **Photo only, not the picker tiles.** 44+ looping tiles cost too much. A tile can play its
  loop once on hover or focus, which is optional.
- **Built:** a moving part is wrapped in `DressMove` (`components/illustration/DressMove.tsx`:
  `move`, `pivot`, `delay`, `period`) and drawn in its drawing's moving slot: `moving` on
  `InkSvg` (hats), `Moving` on a `FaceDrawing` (beards, eyewear) and on a `SHIRT_FILL` entry.
  Moves so far: swing, jingle, twinkle, glint, drip (`.dress-move-*` in `app/winter-hat.css`);
  add a move there only when none of these fits. Unfiltered moving parts are small flat
  shapes, so the missing wobble doesn't show.

### Candidates (★ = do first)

| Row | Accessory | Motion | Move |
|-----|-----------|--------|------|
| Hats | Santa hat ★ | Pom-pom swings on the floppy tip | swing (pivot at the fold) |
| Hats | Elf hat ★ | Bell on the tip jingles (small fast shake, then a pause) | swing |
| Hats | Winter hat | Pom bounces | bob |
| Hats | Christmas tree hat ★ | Ornaments twinkle, star on top glows | twinkle (reuse `holiday-twinkle` timing from `app/winter.css`) |
| Hats | Reindeer | An ear flicks now and then | swing |
| Hats | Wizard hat | Stars on the cone twinkle | twinkle |
| Hats | Trapper | Ear flaps sway slightly | swing |
| Eyewear | Christmas-light glasses ★ | Bulbs chase around the frames | twinkle, staggered per bulb |
| Eyewear | Snowflake glasses | Flakes turn slowly | spin |
| Eyewear | Star sunglasses / Aviators / Ski goggles | A glint sweeps across the lens every few seconds | glint (clip-path to the lens) |
| Eyewear | Heart sunglasses | Heartbeat pulse | bob (scale) |
| Eyewear | Monocle | Chain sways | swing |
| Eyewear | Disguise | Brows waggle once in a while | bob |
| Beards | Jack Frost icicle beard ★ | An icicle tip glints, a drop falls and fades | glint + drip |
| Beards | Snowy lumberjack beard | Flakes drift down onto it and fade | drip |
| Beards | Handlebar mustache | Tips twitch upward | swing |
| Shirts | Reindeer sweater ★ | Rudolph's nose blinks red | twinkle |
| Shirts | Striped scarf | Tassels sway | swing |
| Shirts | Tuxedo | The bow tie turns a full spin now and then (the classic gag) | spin |
| Shirts | Elf tunic | Collar bells jingle | swing |
| Shirts | Santa suit | Buckle glints | glint |

Leave still: the big filtered areas (Santa and wizard beards, Viking helmet, hockey jersey,
flannel), since moving them would mean re-filtering a large drawing every frame.

Frame rate, 6x CPU throttle, three runs, fps (the ★ look: Santa hat, light glasses, icicle
beard, reindeer sweater): 1280px none 16.2/16.0/19.2, look held still 13.8/16.4/20.4, look
moving 14.0/13.6/17.2; 375px none 13.2/17.6/17.6, still 11.4/16.8/16.8, moving 11.4/17.0/16.0.
About 10% at desktop width, within noise on phones, the same cost as the stand crew's dancing.

As built, the rest of the table: every row above moves except the trapper's flaps (they tuck
under the fur front, so swinging them means redrawing that front outside the filter) and the
striped scarf (it has no tassels; its tails tuck under the knot). The elf tunic got two bells on
its V trim to jingle, since it had none. The star, aviator and goggle glints are sparkles like
the ornament glasses' (no clip-path sweep). Two moves joined: beat (the heart glasses, the
whole drawing) and twirl (the bow tie's full turn now and then); the handlebar mustache twitches
as a whole too (`move` on a face drawing). Phones: glints, the sweater's noses and the elf's
bells are `small`, 1.6× on phone-width photos (#398). Frame rate, 6x CPU throttle, the busiest
new look (reindeer, heart glasses, mustache, tuxedo) against the sandbox build where those were
still: 1280px 6.2/6.4/7.0 vs 6.6/6.6/6.2, 375px 10.0/9.2/9.2 vs 8.8/9.2/11.8, no change.

### Steps (all done)

1. Shared keyframes and the `dress-move-*` classes in `app/winter-hat.css`, with the reduce block.
2. Pull the ★ parts out of their filtered groups in `components/illustration/WinterHats.tsx`,
   `components/illustration/face/eyewear.tsx`, `components/illustration/face/beards.tsx` and
   `components/illustration/WinterShirts.tsx`, then add the classes.
3. Make sure the settle animation and the idle loop don't fight: the loop is on an inner group,
   the settle stays on the overlay.
4. Verify as in the ink skill: `getAnimations()` shows each loop `running`, nothing runs under
   reduced motion, and the frame rate at 6x CPU throttle (1280px and 375px), wearing the
   full ★ outfit vs none, against the sandbox build. Also check `npm run photo:sheet` at rest.
5. Then the rest of the table in a second pass, if the frame rate allows (done).

## B. New accessories

Each new drawing follows the photo-face-fit skill (placement in `FACE_ART_PLACEMENT` or
`WINTER_HAT_PLACEMENT`, and a neckline for shirts) and the ink style, and is drawn with its
moving parts already outside the filter, using the section A classes.

### Hats (`lib/winterHatModel.ts`, `components/illustration/WinterHats.tsx`)

| Pick | Hat | Notes | Motion |
|------|-----|-------|--------|
| ★ | Nutcracker shako | Tall red-and-gold soldier hat with a plume and chin strap | Plume sways |
| ★ | Ice crown | Snow King crown of icicles, frosted band | Icicle glints |
| ★ | Gingerbread house | A tiny house with an iced roof and gumdrops | Chimney puff (reuse `chimney-puff` from `app/winter.css`) |
| | Penguin beanie | Knit beanie with a penguin face and beak brim | Pom bob |
| | Holly wreath crown | Wreath with berries and a ribbon bow | Ribbon tails sway |
| | Snow globe dome | Clear dome with falling snow | Snow falls inside (no filter on the dome glass) |
| | Candy-cane bobble hat | Red-white striped knit with a long tail | Tail bell swings |

### Eyewear (`lib/photoAccessoryModel.ts`, `components/illustration/face/eyewear.tsx`)

| Pick | Eyewear | Notes | Motion |
|------|---------|-------|--------|
| ★ | Peppermint swirl glasses | Round lenses painted as peppermint candies | Swirl spins slowly (the lens art turns, the rim stays still and filtered) |
| ★ | Ornament glasses | Each lens a bauble with a cap and hook on top | Glint sweep |
| ★ | Frosted glasses | Iced-over lenses with frost ferns at the edges | Frost creeps in and clears (opacity) |
| | Wreath glasses | Each lens rimmed with a small wreath | Berry twinkle |
| | Gift-bow glasses | A big bow on the bridge | Bow loops wiggle |
| | Steamed-up cocoa glasses | Fogged lenses with steam curls rising | Steam rises and fades |

### Beards (`lib/photoAccessoryModel.ts`, `components/illustration/face/beards.tsx`)

| Pick | Beard | Notes | Motion |
|------|-------|-------|--------|
| ★ | Hot-cocoa mustache | A cocoa mustache with a marshmallow at one corner | None, or a drip |
| ★ | Tinsel beard | Shimmering silver tinsel strands on the full-beard path (`fullBeardPath`) | Strand glints |
| ★ | Snowman face | Carrot nose and coal-dot smile | Coal pieces bob one after another (a smile "wave") |
| | Mall-Santa cotton beard | Cotton-ball beard with a visible elastic strap (the cheap-costume joke) | Strap stays still |
| | Frosted walrus mustache | The walrus idea that was set aside, now frosted | Frost glint |
| | Candy-cane mustache | Two candy canes curled into a handlebar | None |

The snowman face is a beard-slot drawing even though it covers the nose. Check the layer order:
glasses still go on top (`LAYER_ORDER`).

### Shirts (`lib/photoAccessoryModel.ts`, `lib/shirtModel.ts`, `components/illustration/WinterShirts.tsx`)

| Pick | Shirt | Neckline | Notes | Motion |
|------|-------|----------|-------|--------|
| ★ | Light-up ugly sweater | closed | Loud knit with tinsel trim and real bulbs | Bulbs chase |
| ★ | Nutcracker coat | closed | Red jacket with gold braid and buttons | Button glint |
| ★ | Puffer ski jacket | v | Quilted puffer, zipper, lift-ticket tag on the zip | Tag swings |
| | Snowman body | closed | White with coal buttons and a scarf | None |
| | Reindeer onesie pajamas | closed | Plaid onesie with a hood tie | None |
| | Gingerbread suit | v | Iced trim and gumdrop buttons | None |
| | Blue-and-white holiday sweater | closed | Snowflakes and stars, a non-Christmas winter option | Flake twinkle |

### Quick outfits (`lib/outfitModel.ts`)

| Outfit | Hat | Beard | Eyewear | Shirt |
|--------|-----|-------|---------|-------|
| Nutcracker | Nutcracker shako | Handlebar mustache | Monocle | Nutcracker coat |
| Snowman | Winter hat | Snowman face | none | Striped scarf |
| Après-ski | Penguin beanie (or Winter hat) | Hot-cocoa mustache | Ski goggles | Puffer ski jacket |
| Ugly-sweater party | Christmas tree hat | none | Christmas-light glasses | Light-up ugly sweater |
| Snow King | Ice crown | Jack Frost icicle beard | Frosted glasses | Wizard robe |

Five more outfits (14 with None) also fit a "row of 14" if the owner wants the outfit row to
match. No test holds it to a length today.

### Steps (per row, one fresh session each, or all four in one batch)

1. Add the ids to the row's table (the hats' `WINTER_HAT_PLACEMENT` and the shirts'
   `neckline` follow, since types require them), then update the length test.
2. Draw each one and fit it (`npm run photo:sheet --only <Row>`, also at `--width 375`).
3. Picker tile art (`WinterHatTileArt` / the accessory tiles), and check labels and `short`
   names fit a 3.5rem tile.
4. Quick outfits once their parts exist. Add an entry for each to the `bio-dress-up` initiative in
   `content/releases/releases.yml`, with a `shots` look.
5. Update `bio-picture-dress-up.md` (counts table) and the spec.

## Order and review tier

1. **A, ★ parts:** Full review (it changes shared art and CSS and needs a frame-rate check).
2. **B, hats + outfits that need only hats**, then eyewear, beards, shirts. Full for the first
   (it grows rows and the dial), Quick for later rows that only add drawings.
3. **A, the rest of the table**, if the frame rate allows.

Anything deferred goes to a `parking-lot` issue.
