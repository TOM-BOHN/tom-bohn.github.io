---
name: artist-hand-drawn
description: >-
  Draw or redraw site illustrations in the hand-drawn "ink" style from the
  owner's style guide: wobbly ink outlines, flat cel shading with
  cross-hatched shadows and paper/marker grain, built from the
  shared kit in components/illustration/ink.tsx. Use when adding a new
  illustration, character or decorative SVG; when restyling an existing
  drawing, Disco mode part or decorative control to match the style; when
  the user mentions the ink style, the style guide, cartoon or hand-drawn
  art; and when checking that a redraw kept its animation and frame rate.
---

# Artist: hand-drawn ink style

The site's illustrations share one hand-drawn look: Disco mode (the
aliens, saucer, mirror ball, turntables, DJ stand and its crew), the Winter
season (`docs/specs/disco-seasons.md`: Santa, elves, trees, snow, holiday
lights, the moon), the bio-picture dress-up (`components/illustration/`:
hats, beards, eyewear, shirts) and the holiday card's envelope. Every new
drawing reuses the same kit, so the look stays consistent and is cheap to
change in one place. A drawing fitted to the profile photo also follows
`.cursor/skills/photo-face-fit/SKILL.md`.

**Sources of truth, in this order:**
1. The owner's style guide: `docs/specs/images/dancing-aliens-style-guide.jpg`
   (and `.pdf`). Look at it before drawing. It lives under `docs/` only and
   never ships with the site.
2. The spec: `docs/specs/star-controls.md`, section 6d "Illustration style".
3. The kit: `components/illustration/ink.tsx`. Never redefine its filters,
   patterns or colors in a drawing.

## The kit

| Part | Use it for |
|------|------------|
| `INK.color`, `INK.outline` / `medium` / `detail` | Line color and the three line weights (silhouettes / small shapes and features / fine lines). Weights are in the drawing's user units, so give each SVG a viewBox close to its display size. |
| `PALETTE` (`base` + `shade` per color) | Every fill. One flat shadow tone per color, no gradients. Add a new paint here, not inline in a drawing. |
| `InkShape` | Any filled shape: shadow tone + hatching underneath, the base color offset toward the light (up and left), the paper grain, then the ink outline. Children are clipped inside it (a belly, a pilot in a dome). |
| `InkStroke` | A colored stroke with ink edges on both sides (arms, stalks, a tonearm). |
| `InkLine` | A plain ink line (mouths, lids, knuckles, glints' outlines). |
| `InkFlat` | A part too small to show hatching (a bell, a button nose, a bulb): a flat fill with a thin ink rim. |
| `Bulb`, `BulbGlow` | A string-light bulb (socket at a point, glass hanging or `up`, any `scale`) and its twinkling light for the moving layer. |
| `InkStillShade` | A still shadow crescent over a moving or unfiltered surface (mirror-ball facets, a spinning platter, the moon): shade at partial opacity, then the same path hatched. |
| `ellipsePath`, `roundRectPath`, `starPath` | Circles and ellipses, rounded rectangles and stars as paths, for `InkShape` and for crescents (`fillRule="evenodd"` of two offset shapes). |
| `INK_WOBBLE` | The hand-drawn wobble filter, on a light background. |
| `INK_STICKER` | The wobble plus a paper-white rim, for drawings on a dark background (every Disco drawing). |
| `INK_IDS` + `svgUrl(id)` | Fill or filter directly by id: `.hatch` (cross-hatch), `.paper` (dark grain tile), `.paperLight` (pale grain tile, for dark fills such as vinyl, where dark speckles vanish); `.grain` / `.grainLight` are the filters behind the tiles. |

`<InkDefs />` is mounted once in `app/layout.tsx`; drawings reference its
ids.

## Drawing rules

- **Characters, not recolors.** Each figure gets its own body, face and
  moves. Pick hues that stay distinct at display size: the Noodle's lime and
  the Blob's chartreuse read alike, so the Blob became light blue
  (`PALETTE.sky`). Compare every new hue against its neighbors on screen.
- **No motion lines or flashing marks.** Strokes that pop in beside moving
  hands and feet (the guide's motion ticks) read as strobing and were
  removed at the owner's request; let the motion carry itself. Nothing in a
  drawing should blink on and off.
- **Light from the upper left**, everywhere: the base color's offset, the
  shadow crescents and the white glints all agree.
- **Glass:** a flat pale tint (`PALETTE.sky.base` at low opacity), an ink
  rim drawn over a wider paper-white stroke, and a white glint stroke. Keep
  see-through glass **outside** `INK_STICKER`: the sticker rim floods
  translucent fills and turns the glass milky.
- **Light is not ink.** Beams, lasers, spotlights, dance-floor pools and
  glows stay soft and unoutlined; inking them makes them read as solid
  objects. Small lights that glow (a saucer's rim lights, an antenna tip)
  get a thin ink ring but stay outside the filter.
- **HTML controls are never filtered** (the wobble distorts text, iframes
  and focus rings). Give them the ink look with CSS instead, through one
  shared class (`.dj-control` in `app/dj-stand.css` is the pattern): a
  1.5px `INK.color` border, a 1px paper-white rim (`box-shadow`), a flat
  face with a hard-edged shadow band, and the grain tile. A large decorative
  edge around HTML (the DJ stand's frame) is a separate SVG behind the
  content (`z-index: -1` inside the parent's stacking context), wobbled once.
- **Accessibility:** decorative art is `aria-hidden`; text on inked
  controls keeps WCAG AA contrast.

## Animation and performance

The wobble filter re-renders a drawing every frame that anything inside it
changes. Plan what moves before choosing where the filter goes:

1. **One filter per drawing**, on one group, never one per part.
2. **Moving parts:** if a part moves constantly (spinning records, sliding
   mirror-ball facets), filter only the **still** parts (the platter's rim,
   the tonearm, the ball's outline) and lay still texture (hatched crescent,
   grain, glint) **over** the moving part. The lighting stays fixed, which
   also makes the motion read as real.
   Dress-up drawings have a slot for this: `moving` on `InkSvg`, `Moving` on a face
   drawing or shirt (all through `InkLayers`), each part wrapped in `DressMove`
   (`components/illustration/DressMove.tsx`). A drawing that moves as a whole (a
   mustache's twitch) sets `move` on the face drawing (`InkLayers` `move`): it
   re-filters while it plays, so keep that move brief with a long rest. Mark a
   detail a few pixels across on a phone (a glint) `small` so it grows there.
   A part that tucks under another (the trapper's flaps under its fur front)
   can't move from the `moving` slot without redrawing what covers it.
3. **Animated lights and glass** sit outside the filtered group, so their
   glow doesn't re-filter the drawing.
4. **Big static filtered art next to moving parts** gets its own layer
   (`will-change: transform`), so it's rasterized once. Without it, the DJ
   stand's frame cost about 4fps at 6x CPU throttle.
5. Characters that dance must be filtered as a whole; that is the known cost
   of the style (about 10% at 6x throttle on desktop, none at phone width
   or unthrottled). Keep their count and size modest.
6. Moves run only under `prefers-reduced-motion: no-preference`; every move
   starts and ends in the rest pose; a reduce block stops everything.
7. Keep existing animation hooks (class names the CSS animates) when
   redrawing a part, so its animation keeps running.

## Verify every redraw

Build (`npm run build`), serve `out/`, and check in a browser (the
pre-installed Playwright Chromium in a cloud session):

1. **Look closely.** Small art (a 56px ball) can't be judged at size:
   inject a temporary debug `<style>` that enlarges and pauses it, screenshot
   or zoom, then remove the style. Check desktop and 375px phone width.
2. **Animations still run:** for every animated part, check
   `el.getAnimations().map(a => a.animationName + ':' + a.playState)` shows
   `running` (saucer lights `party-glow`, ball `disco-spin`, records `dj-spin`
   with the stand's `data-playing` set, meter `dj-vu`, dancers' moves).
3. **Frame rate against a baseline** in headless Chromium (a Playwright
   script) with CDP `Emulation.setCPUThrottlingRate`
   at 6, counting `requestAnimationFrame` calls over 5s, for this build and
   the current sandbox build, at 1280px and 375px, with and without the
   heavy lights. Gotchas that produced wrong numbers before:
   - localStorage is **per origin**: set `theme` and the Disco
     `starfield` value on each port, and confirm the effect is on (count
     `.dj-stand`, `.party-ship`, `.dj-crew-member`) before trusting a number;
   - unthrottled runs cap at 60fps and hide differences;
   - a hidden Browser pane throttles timers, so never time it there;
   - the page settles lower after its first click (any button): take the
     baseline after clicking a light on and off, not straight after load,
     or every cost reads too high.
   Fix any regression, then report the numbers honestly in the PR body
   (correct earlier numbers there if they were wrong).
4. Remove leftovers: debug styles, `.playwright-mcp/` output in the worktree.

## Ship it

- **Docs:** update `docs/specs/star-controls.md` section 6d (and the
  feature's own spec bullets) with what the new drawing is and any new kit
  part. Keep the style guide files under `docs/`.
- **Reviews:** run `code-standards-review` and `ux-design-review` (AGENTS.md
  hard gate) before the PR.
- **Release Notes:** a style change gets its **own release**, not a line in
  another initiative. In `content/releases/releases.yml` add an initiative
  (`id`, `title`, `prs`, `tier`), a `split_before_pr` release with a title
  and tier, and a `shots` entry for the before/after view; write
  `content/releases/<id>.md` (1–3 visitor-facing sentences). The generator
  reads merges on `origin/sandbox`, so to check before merging: make a
  throwaway branch from `origin/sandbox`, merge the PR branch with the
  message `Merge pull request #N from …`, apply the yml change, run
  `npm run releases -- --dry-run --ref HEAD`, read the release id off the
  output, then delete the branch. Never commit a regenerated
  `data/releases.json`; the deploy refreshes it.
