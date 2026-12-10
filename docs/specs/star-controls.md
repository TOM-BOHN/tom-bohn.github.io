# Spec: Star controls and Disco mode (dark theme)

Status: **Phases 1–4 deployed** (random star field; ✨ star controls with presets; Disco mode; per-star twinkle; DJ stand) · Date: 2026-12-04 · Owner: Tom Bohn · Open items: [`docs/plans/star-controls-closeout.md`](../plans/star-controls-closeout.md)

## 1. Goal

In the **dark** theme, visitors can tune the star background from a ✨ button
next to the theme toggle: **brightness**, **twinkle speed**, **star count**,
**star size** and **color** (white → rainbow). Once the sliders together reach
80% of their range, the site goes into **Disco mode**: a mirror ball drops
from the header and throws colored light across the page. Pulling them back
below 80% ends the party.
A later phase adds a **DJ stand** pinned to the bottom of the screen, with a
Lights tray (party lights, Max stars, Hide text) and its own SoundCloud Disco playlist (section 6b).

Three hard requirements:

1. **Default keeps today's character, without the grid.** Same star density,
   palette (mostly white, some blue and orange), sizes, brightness range and
   8s twinkle as today, but **randomly scattered with no visible repeat**
   (section 3a). Settings change it from there. With the feature flag off,
   visitors still get the new random field (it's an improvement, not part of
   the toy), just without the controls.
2. **Feature gated.** One switch turns the whole thing off (no button, no
   saved settings applied, no disco). That's the "job hunting" mode.
3. **Dark theme only.** The control is hidden in Light and Xanga, and the
   settings don't apply there. Stars only render in dark mode anyway
   (`[data-theme="dark"] .stars-bg`).

### Non-goals

- No canvas or WebGL rewrite. The current layer is pure CSS, and the plan
  keeps it that way (section 3 explains why).
- No server state. Settings live in the visitor's browser only.
- No changes to the nebula layer, Light theme or Xanga theme.
- No strobe effects (section 7).

## 2. How the stars work today

- `components/PageShell.tsx` (and the page wrappers that use it) renders
  `<div class="stars-bg">` + `<div class="nebula-bg">` on every page.
- `app/globals.css` → `[data-theme="dark"] .stars-bg`: **8 `radial-gradient`
  dots** in a `350px × 200px` tile, repeated across the viewport. Six are
  white, one is blue (`95,162,206`), one is orange (`252,125,11`), with
  alpha 0.4 to 0.8 and radius 1px or 2px.
- One animation, `twinkle`: the **whole layer** fades opacity 0.5 → 0.9 over
  8s, `ease-in-out infinite alternate`. Stars don't twinkle on their own.
- **Problem:** a 350×200 tile repeats about 4 times across and 5 times down
  a laptop screen, so with the content out of the way you see an obvious
  grid of the same 8 dots.
- Theme lives in `components/ThemeProvider.tsx` as `data-theme` on `<html>`.
  The header's `ThemeMenu` (in `components/Header.tsx`) is the icon + tray.

## 3. Research

### Decision: keep a pure-CSS layer, driven by custom properties

Stars stay CSS `radial-gradient` dots (no canvas, no JS animation loop,
rendered in the static HTML so there's no blank frame before hydration):
one empty `<i>` per star, each on its own twinkle cycle (3a).
Every value a slider changes is a CSS variable whose default is today's value:

| Value | Written as | Default |
|-------|-----------|---------|
| Star size | `calc(2px * var(--r) * var(--star-size))` square, gradient to `closest-side` | `--star-size: 1` |
| Twinkle | `calc(var(--c) / var(--star-speed))`, each star's own 4–10s half-cycle | `--star-speed: 1` |
| Star alpha (brightness) | `calc(var(--a) * var(--star-gain))` | `--star-brightness: 1` (gain 1) |
| Twinkle keyframes 0.18 → 0.9 | `--star-lit` and `--star-dim` (dim = lit × 0.2) | `--star-brightness: 1` |
| Star colors | tone tokens `--star-tone-white / -blue / -orange`, per star `--t` | today's three colors |
| Glow | `html[data-star-glow] .stars-bg > i`: the box grows by `4px × (brightness − 1)` and a faint second gradient (35% of the star's alpha) fades out across it, in the star's tone. Not `box-shadow` or `drop-shadow` per star: those draw a ring around a hard dot | off (no attribute) |

### 3a. Random, non-repeating layout

**Technique (current): one element per star, each on its own cycle.**
`StarField` renders an empty `<i>` per star inside `.stars-bg`. The
generator writes one rule per star into `app/starfield-layers.css`, selected
by position (`.stars-bg > i:nth-child(N)`): `left` / `top` as a % of the
screen, `--r` radius, `--t` tone, `--a` alpha, `--h` rainbow hue, `--c`
twinkle half-cycle (4–10s) and `--p` a negative start offset. Every star
grows to full brightness and fades to a fifth of it on its own rhythm, so no
two stars pulse together.

- **Density:** `data/starfield.json` `viewports` sets how many stars show at
  each width (40 on phones, 110 under 1024px, 150 under 1600px, 240 under
  2200px, 420 above), about one per 8,750 px² as before. Stars are generated
  in random order, so each smaller screen shows the first N: an evenly spread
  random subset. Positions are in %, so nothing tiles or repeats.
- **Palette:** tones at 6 white : 1 blue : 1 orange; radius 1px or 2px
  (50/50) with a rare 3px star (3%); alpha 0.35–0.85.
- **Deterministic:** seeded PRNG (mulberry32), so every build and visitor
  sees the same sky.
- **Cost:** about 3 KB of `<i>` tags per page, and 42 KB of generated CSS
  (8.5 KB gzipped) cached once for the whole site. Each star is a tiny
  element whose opacity animates on the compositor. Measured in Chrome at
  1255px (150 stars): a steady 16.7ms per frame, with no frames over 20ms,
  both at defaults and with every setting maxed.

**History: tiled layers (Phase 1 to the twinkle fix).** The first version
drew the stars as gradients on four tiled layers at prime tile sizes
(1291×887, 1031×743, 1427×967, 1187×811: the "cicada principle"), each
layer fading as a whole at its own phase. It removed the old grid, but about
30 stars in a layer still brightened and dimmed together, so it was replaced
with per-star elements.

**Prototype result** (Chrome, 1156×1430 viewport, twinkle frozen): the
current CSS shows an obvious 350×200 grid. The layered version with the table
above reads as a random field. An earlier try with smaller tiles (~450–700 px)
still showed faint bands, because a tile repeated inside the viewport, so
**tiles must be larger than a typical laptop viewport.**

Rejected options:

- **Canvas:** fully random, but needs a JS loop, a frame of blank sky before
  hydration, and a resize handler. Not worth it when CSS gets there.
- **`box-shadow` star field** (1px element, hundreds of shadows over a fixed
  2560×1600 area): no tiling at all, but about 4× the markup, and edges show on
  very large screens.
- **One big tile:** a single 1400px tile repeats visibly on 1440p+ screens.
  Layering at coprime sizes is what removes the repeat.

### 3b. Color (white → rainbow)

Gradients reference **tone tokens** written as HSL components, and each star
adds its own alpha: `hsl(var(--star-tone-white) / 0.62)` (as built in
Phase 1). Rainbow therefore means redefining the three tokens as HSL
triplets, with no `color-mix`: saturation and lightness move toward a vivid
color and hue shifts, each scaled by `--star-color`, so at 0 every token is
exactly its Phase 1 value.

See the `html[data-star-color] .stars-bg > i` rule in `app/starfield.css`.
Each tone is written once as hue, saturation and lightness parts
(`--star-blue-h/-s/-l`). The rainbow rule moves saturation and lightness
toward named targets (`--star-rainbow-s/-l`) and adds the star's own random
`--h`, all scaled by `--star-color`, so at full color every star has its own
hue. Because
nothing uses `color-mix`, there's no browser-support fallback to maintain.

**Static, not rotating (changed in Phase 2):** the first draft rotated the
hues with an animated `@property --star-hue`. That changes the gradients
every frame, which repaints four full-screen layers continuously. The
rainbow is static instead. Motion belongs to Disco mode (Phase 3), which can
use cheap transforms and opacity.

### 3c. Earlier finding (still applies)

The first prototype rewrote today's rule with variables and pixel-diffed it
against the original: **0 of 4,648 lit channels differed** at default
settings, and keyframes, duration and live opacity matched. So the
variable-driven approach itself adds no visual drift. Two details from that
test carry over:

- Rainbow overrides are only turned on (`html[data-star-color]`) when the
  slider is above 0, so the default path never runs extra color math.
- Lightning CSS (Tailwind 4's compiler) keeps `calc(var())`,
  `hsl(var(…) / a)` and `@property` intact (confirmed again in the Phase 1
  build output).

**Support:** HSL with `calc()` and `var()` works in every current browser.

## 4. Settings model

Settings are defined in **one table**, and everything else is derived from
it: slider UI, defaults, clamping, CSS variables, the "is default" check and
the "is disco" check. Adding a slider means adding one row (star count, the
fifth, also needed generated CSS: see below).

The table lives in `lib/starfieldModel.ts` (client-safe, no React, no DOM).
Each row has `id`, `label`, `cssVar`, `min`/`max`/`step`, `default`, a
read-out `unit` (`times` → "1.5×", `percent` → "40%") and an optional
`attribute` (a data attribute on `<html>`, set to the setting's value while
it's off its default, which switches on CSS that costs nothing at defaults
or picks a generated level):

| id | Label | CSS variable | Range | Default | Unit | Attribute |
|----|-------|--------------|-------|---------|------|-----------|
| brightness | Brightness | `--star-brightness` | 1–2 (step 0.25) | 1 | × | `data-star-glow` |
| speed | Twinkle speed | `--star-speed` | 1–4 (step 0.5) | 1 | × | — |
| count | Star count | `--star-count` (unused by CSS) | 0.5–2 (step 0.25) | 1 | × | `data-star-count` |
| size | Star size | `--star-size` | 1–4 (step 0.5) | 1 | × | — |
| color | Color | `--star-color` | 0–1 (step 0.2) | 0 | % | `data-star-color` |

Exports from the model (all pure functions, easy to check):

- `type StarSettings = Record<StarSettingId, number>`
- `DEFAULT_STARS`: built from the table
- `normalizeStars(raw: unknown): StarSettings | null`: clamps, fills gaps,
  drops unknown keys (like `normalizeV2Me`); null for non-objects
- `isDefaultStars(s)`, `starIntensity(s)` (each slider's share of its range,
  averaged: 0 at all-min, 1 at all-max) and `isDisco(s)` (intensity at or
  above `DISCO_THRESHOLD`, 0.8)
- `starCssVars(s): Record<string, string>`: the variables to set on `<html>`
- `starAttributes(s)` and `STAR_ATTRIBUTE_NAMES`, derived from the
  `attribute` column (Phase 4 adds `data-disco`)
- `formatStarSetting(setting, value)`: the read-out, from the `unit` column

The "enabled" gate (feature flag on and dark theme) is one hook,
`useStarControls()` in `components/starfield/`, used by every star control
and effect.

Ranges start at today's value, because the sliders "change it away" from the
current look. Speed max 4× means one fade every 2s, a long way below the 3
flashes per second limit (section 7).

**Star count** can't be a CSS variable: `nth-child` takes no `var()`. Its
range lives in `data/starfield.json` (`count`), which both the table and the
generator read. The generator makes `widest viewport's stars × count.max`
stars (840) and, per screen width and count level, one
`html[data-star-count="1.5"] .stars-bg > i:nth-child(n + K) { display: none }`
rule (`html:not([data-star-count])` at the default). Stars are in random
order, so any first N are an even spread. Hidden stars cost nothing; the
extra 420 `<i></i>` elements add about 3 KB of HTML per page (a few bytes gzipped).

**Disco threshold.** Defaults sit at 7%. 80% is reached by, for example,
every slider one step below max, or four maxed and one left alone, so the
party needs a deliberate push but not every slider pinned.

### 4a. Presets

The popover opens with three one-click looks (`STAR_PRESETS` in
`lib/starfieldModel.ts`), shown as a `SegmentedControl` above the sliders.
Each slider moves toward max at its own pace, never in lockstep:

| Preset | Brightness | Twinkle speed | Star count | Star size | Color | Intensity |
|--------|-----------|---------------|------------|-----------|-------|-----------|
| **Default**: a light business touch | 1× | 1× | 1× | 1× | 0% | 7% |
| **Medium**: clearly noticeable | 1.25× | 2× | 1.25× | 2× | 40% | 36% |
| **High**: as much as stays under Disco | 1.75× | 3.5× | 1.75× | 3× | 80% | 78% |

**High's rule:** under the threshold, but maxing any one slider tips it into
Disco. Disco needs the five slider shares (each 0–1) to sum to 4. High sums
to 3.88, and no slider in it is past 0.83 of its range, so maxing any one
adds at least 0.17. Both hold only if every share is at most (sum − 3), which
forces the sum to at least 3.75. Changing a preset or the threshold means
re-checking this.

The preset the sliders match is shown pressed; moving a slider off it
presses none. Default clears the saved settings (same as reset); the others
save their values. Announced: "Stars set to Medium." (plus "Disco mode off."
when leaving Disco), or the reset messages for Default.

## 5. Architecture

Each module has one job. React state never touches CSS directly, and the CSS
never knows about React.

```
lib/features.ts            FEATURES.starControls — the on/off switch
lib/starfieldModel.ts      settings table + pure functions (section 4)
data/starfield.json        star field config: seed, stars per viewport, Star count range, tone + size mix
scripts/starfield/build-star-layers.js   `npm run stars`: seeded PRNG → app/starfield-layers.css (+ components/starfield/starCount.ts)
lib/useStoredJson.ts       generic localStorage JSON hook (new, shared)
lib/useStarfield.ts        { settings, setSetting, setAll, reset } for key 'starfield'
components/starfield/
  StarField.tsx            one <i> per star (840) inside .stars-bg, in PageShell
  StarfieldEffects.tsx     applies vars/attributes to <html>; mounts DiscoBall (and, Phase 4, DjStand)
  StarControls.tsx         ✨ header button + popover: presets, then sliders
  ResetStarsButton.tsx     header power button (Disco only); the DJ stand will reuse it
  DiscoBall.tsx            presentational: ball, string, beams
  useDiscoPlacement.ts     hangs the ball beside the page title, clear of nearby content
components/ui/
  RangeSlider.tsx          label + <input type=range> + value; reusable
  HeaderPopover.tsx        trigger + tray + outside-click/Escape (from ThemeMenu)
app/starfield.css          star look: tone tokens, gradient + glow, twinkle, rainbow (imported by globals.css)
app/disco.css              mirror ball, beams, enter/exit
```

### Data flow

```
localStorage 'starfield' ──useStoredJson──▶ useStarfield ──▶ StarControls (sliders)
                                                  │
                                                  └──▶ StarfieldEffects ──▶ <html style="--star-*"
                                                                              data-star-*>
                                                                                   │
                                                              app/starfield.css ◀──┘ (pure CSS reacts)
```

- **No new React context.** `useStarfield` reads through `lib/localStore.ts`
  with `useSyncExternalStore`, so the header control and the effects component
  stay in sync on their own, across tabs too, the same way `useLocalStorageChoice`
  works.
- **`StarfieldEffects`** is mounted once in `app/layout.tsx` inside
  `ThemeProvider`. It applies settings only when
  `FEATURES.starControls && theme === 'dark'`, and **removes every variable
  and attribute** otherwise. It's the only code that writes to `<html>` for
  this feature.
- **`StarControls`** renders in the header next to `ThemeMenu` only when
  `FEATURES.starControls && theme === 'dark'`. When the flag is off it returns
  `null` and nothing is imported into the page beyond the flag check.
- **Layout vs look:** `data/starfield.json` + `npm run stars` own *where*
  stars are and each one's own values. The generator writes
  `app/starfield-layers.css`: one `nth-child` rule per star (position,
  `--r`, `--t`, `--a`, `--h`, `--c`, `--p`) plus the per-width star limits.
  `app/starfield.css` owns *how* they look (tones, gradient, twinkle, size,
  brightness, rainbow and glow). Neither knows about settings or React
  state.
- **Generated CSS, not inline styles (changed during Phase 1):** inline
  `style` props would put ~10 KB of gradients in every page's HTML *and*
  again in its RSC payload. A generated stylesheet is downloaded once and
  cached. `npm run stars -- --check` fails if the file is stale.
- **No client JS for the layout:** `StarField` is a server component that
  renders a `.stars-bg` wrapper with one `<i>` per star (the largest
  `viewports` count × `count.max` in `data/starfield.json`, so the count
  lives in one place). Keeping the
  `.stars-bg` class means the Xanga boxing selector needs no change.
  Dark-only visibility stays in CSS. The nebula layer is unchanged.
- **CSS split:** star rules move from `globals.css` to `app/starfield.css`
  (imported at the same spot), so the feature's presentation lives in one
  file.

### DRY: shared pieces this creates or reuses

| Need | Reuse / extract |
|------|-----------------|
| Popover with outside-click + Escape + focus return | **Extract** `HeaderPopover` from `ThemeMenu`; both menus use it |
| Header icon button classes | **Extract** the repeated `w-9 h-9 … focus-visible:outline-accent` string to `buttonStyles.ts` (`headerIconButtonClass`), used by theme, stars and hamburger |
| localStorage JSON + normalize | **Extract** `useStoredString(key)` (raw value) with `useStoredJson(key, normalize)` and `useLocalStorageChoice` built on it; `V2MePageWrapper` moves onto `useStoredJson` (callers fall back with `?? default`) |
| Reduced motion | Reuse `usePrefersReducedMotion` |
| Header height for the disco ball anchor | Reuse `--site-header-h`, which the header already publishes |
| Slider rows | New `RangeSlider` primitive, mapped from `STAR_SETTINGS` (no per-slider JSX) |

## 6. Disco mode

- Sections 6a (ball), 6b (DJ stand) and 6c (one-click reset) below.

### 6a. Mirror ball

The ball is drawn in the ink illustration style (section 6d): inked facets
slide behind a still overlay (a hatched shadow crescent, the paper grain, a
glint) and a wobbly ink outline on a paper-white rim. Only the outline is
filtered, so the turning facets never re-filter the drawing.

- **Trigger:** `isDisco(settings)` (the sliders together at 80% or more of
  their range), exposed as
  `disco` by `useStarControls`. `StarfieldEffects` mounts
  `<DiscoBall show={disco} />` (dark theme only). A visually hidden
  `role="status"` region beside ✨ (always mounted, so the change is
  announced even with the popover closed) says "Disco mode on." (no emoji, which
  screen readers read aloud) when a slider change starts it, and the popover shows a "🪩 Disco mode" badge.
  A one-line note under the sliders says what 80% of their range, on average, does (a mirror ball and a
  DJ stand that plays music), so the music never comes as a surprise.
- **Ball:** an inline SVG sphere (`components/starfield/DiscoBall.tsx`): a
  strip of square facets behind a round mask, with a highlight/shadow
  gradient on top, hanging on a 1px string from the header's bottom edge.
  CSS in `app/disco.css`: `disco-drop` (slides down with a small
  bounce over 1.2s, on `translate`), `disco-sway` (±3°, on `rotate`, so the two
  never fight) and `disco-spin` (the facet strip slides one shading period
  per 6s loop, so the ball looks like it turns).
- **Beams:** a few faint colored rays from the ball's center (one
  `repeating-conic-gradient`, faded out with distance by a radial mask,
  `mix-blend-mode: screen`), turning once per 30s. The ball throws no
  specks across the background: that was tried and moved too much.
- **Placement:** on every page the ball hangs beside the page title (the
  first `<h1>` in `<main>`: the name on Home and About, "⟩ BLOG" and the
  like elsewhere, a post's title on detail pages), level with it, with some
  beams falling across the title behind its text. Vertically it never hangs
  below the title's line and keeps 24px above whatever follows the title
  (an intro paragraph, a filter bar), so short section titles raise it.
  `components/starfield/useDiscoPlacement.ts` starts 20px past the title's
  last letter and slides right to the first spot where the ball and its
  string touch nothing: every line of text, images, icons, buttons and
  inputs in the band from the header down to the ball's bottom, with 12px to
  spare. Text that types (the role typewriter) is marked
  `data-disco-clear="<longest role>"` and counts at its widest, so the ball
  doesn't shift as letters appear. It writes `--disco-left` /
  `--disco-string` on the stage (no React re-render) and re-places (at most
  once a frame) on resize, page reflow, entrance animations, web-font load
  and navigation.
- **Fallback:** when that spot is past the top-right corner (or a page has
  no title), the ball rests in the corner of the content column: 56px on a
  32px string, or below 640px a 36px ball right at the header's edge, so it
  ends above the role line and title.
- **Stage:** a 480px-tall `.disco` strip under the header, `position:
  absolute`, so the ball scrolls away with the page instead of sitting
  behind body text, with `overflow: clip` so the beams can't widen the page.
- **Layering:** stars (z 1) < ball and beams (z 5) < page content
  (z 10) < header (z 50). The ball hangs from under the header and sits
  behind text and cards, so it never hides content.
- **Exit:** when the sliders drop below the threshold, the ball plays `disco-rise`, then it unmounts on `animationend` (`lib/usePresence.ts`,
  which Phase 4's stand reuses). Under reduced motion it unmounts at once.
  Leaving the dark theme unmounts it with no exit animation.
- **Never in the way:** `aria-hidden`, no pointer events, never covers the
  header, hidden in print.
- **`html[data-disco]`** is deferred to Phase 4, its first CSS user (the
  stand's bottom padding). Phase 3's CSS keys off the ball's own classes.

### 6b. DJ stand (Phase 4)

When Disco mode is on, an SVG **DJ stand** slides up from the bottom of the
screen (pinned, centered) and slides away when Disco ends. It holds:

1. **Hide text:** a toggle in the Lights tray (item 4) that hides the page
   content so only the sky, the party lights, the disco ball and the header
   are left. (First a "Lights only" switch, then a "Show text" switch below
   the tray; folded into the tray so all the party controls sit together.)
2. **Embedded SoundCloud player:** plays a **Disco playlist**, separate from
   Xanga's Vibe Tunes, using the same random-pick + track picker + shuffle
   behavior as the Vibe Tunes applet.
3. **Turntable art:** records spin and a VU meter bounces while the music
   plays (CSS animations, switched on by the widget's PLAY/PAUSE events).
4. **Lights tray:** a bank of LED buttons (`LightButton` in `DjStand.tsx`),
   four to a row on desktop and two on phones, with free slots for more
   lights. In order: Max stars, Hide text, then the party lights. The party
   lights are toggles (`aria-pressed`) for extra effects, from `PARTY_LIGHTS` in `components/starfield/party.ts`:
   - **Spotlights:** two soft cones (warm and cool) from the top, crossing
     over 9s.
   - **Lasers:** two fans of thin green and pink beams from the bottom
     corners, sweeping over 7s.

     Spotlights and lasers scale to the window, so they look alike on every
     screen. Their beams run the length of the window's diagonal, never
     shorter than the light needs to reach the bottom. Their angles are
     shares of the diagonal's angle (`--tilt`, CSS `atan2`), so a phone gets
     narrower sweeps than a laptop.
   - **Dance floor:** big round pools of colored light (five at a time)
     that fade up, linger and fade out over 6–9s at random spots in the
     lower half of the screen, as if club lights were shining on the floor.
     Each pool picks a new random spot, size and color while it's dark.
   - **Spaceship:** a flying saucer in the ink illustration style (a steel
     hull, a glass dome with a little lime pilot peeking out, a ring of club
     lights that glow in turn, a colored beam) drifting on a 56s loop around
     the sky, bobbing as it goes.
   - **Aliens:** four characters dance along the stand's top edge, drawn
     in the site's ink illustration style (see "Illustration style" below).
     Each one is its own character, with moves that suit its body:
     - **The Noodle:** a lime bean on noodle legs, eyes on stalks, a huge
       grin. It bends side to side and kicks.
     - **The Cyclops:** an orange box with one big eye. It flexes its fists
       and bounces (squash and stretch).
     - **The Blob:** a round light-blue blob with three eyes, little fangs, a
       peach belly and four arms. It waves all four in turn and shimmies.
     - **The Horned one:** a magenta pear with small horns and a belly
       button. It sways and waves both hands with a little hop.

     Each character runs a routine of its moves, about 4s each. Every move
     starts and ends in the rest pose, and `StandCrew.tsx` switches moves at
     the end of a loop, restarting every part together, so a switch never
     jumps. The page's bottom padding grows to keep
     the crew clear of content. The payoff: now and then (first after
     6–14s, then every 25–55s) a sleepy blue space alien, with its pink
     brain showing under a glass skullcap, floats across the sky in a bubble
     helmet in a 24s pass, bobbing, blinking and looking around. Under
     reduced motion the crew stands still in the rest pose (the moves are
     only defined for `prefers-reduced-motion: no-preference`), and the space alien stays parked, down a diagonal from the upper
     left. `components/starfield/Aliens.tsx`, `app/aliens.css` (the space
     alien); the crew machinery (the dancer clock, limbs, eyes, mouths) is
     shared in `StandCrew.tsx`, and its row, moves and keyframes
     (`.dj-crew*`) in `app/stand-crew.css`, so another season's crew is only drawings and moves.

   Saucers and space aliens come in flocks sized to the screen
   (`useCrowdSize`): 1 on a phone, 2 on a laptop, 3 on a big desktop.
   Saucers spread evenly around their loop, and each alien keeps its own
   random schedule.

   They sit behind the page content (z 3, under the ball), use only
   `translate` / `rotate` / `opacity`, and nothing changes brightness more
   than about once a second (WCAG 2.3.1). Under reduced motion they hold
   still (saucers park along the top, aliens down a diagonal from the upper left; the floor pools stay lit where
   they are). Measured at 60fps with all five on. Adding one means a row in `PARTY_LIGHTS`, a component in
   `PartyLights.tsx` and its CSS in `app/party-lights.css`.
5. **Max stars:** the last button in the Lights tray; pushes every slider to
   max (`MAX_STARS`). It's an action, not a toggle: its LED stays lit and it's
   `aria-disabled` while every slider is at max.
6. **Party's over:** one-click reset (section 6c).
7. **Fold:** a button beside the track picker slims the stand to one
   bar: what's playing ("Now playing", "Paused" or "Not playing", then
   title and artist; two lines on phones), the button (now "Unfold") and
   Party's over, side by side on one line (centered together, with the
   hint, when shown, on its own line below), with the season's dancers still dancing
   on its top edge. Clicking the stand's background folds or unfolds it
   (open: anywhere but a control, the turntables included; folded: the
   bar or what's playing), a mouse shortcut beside the Fold / Unfold
   button; the controls keep their own clicks, so Party's over still ends
   the party. The player stays mounted but clipped out of sight and
   inert, so folding never stops the music. If autoplay was blocked, the
   hint says to unfold the stand and press play. This matters most on
   phones: the open stand is about 430px tall at 375 × 812, and the folded
   one is 72px. Not saved: each Disco session starts open.

#### Look and layout

- **Artwork:** in the ink illustration style (section 6d). Two inline SVG
  turntables: a steel platter with strobe dots, a vinyl record (22 fine
  grooves, inked track gaps, a printed "THOMASLBOHN.COM · DISCO MIX" label
  in light blue / orange, 33⅓), a fixed white glint that stays still while
  the record turns under it, a tonearm resting on the record and a pitch
  fader. Only the still parts (the platter's rim, the arm, the fader) are
  wobbled, so the spin never re-filters the drawing. A still hatched shadow
  crescent and a pale grain (`INK_IDS.paperLight`, for dark fills) lie over
  the spinning record. Every control on the stand (track picker, shuffle,
  Fold, the light buttons, Party's over) shares one `.dj-control` look: an
  ink edge on a paper-white rim and a flat face with a hard shadow band under
  the grain. The screws, LEDs, level meter and player screen have ink edges
  too. The frame SVG sits on its own layer (`will-change`), so its filter
  isn't redone while the records spin. The stand is a flat,
  cel-shaded plate (a hard-edged shadow band under the grain tile) with a
  hand-drawn ink edge on a paper-white rim (`StandFrame`, an SVG behind the
  controls), corner screws and a soft shadow behind it. The working
  controls are real HTML laid over slots in the art, not SVG shapes, so they
  stay accessible and keyboard friendly. The iframe sits in the mixer's
  "screen" slot.
- **Position:** `position: fixed; bottom: 0`, centered,
  `width: min(900px, 100vw − 32px)`, above the disco ball and below the
  header. While it's shown, `html[data-disco]` adds bottom padding equal to the
  stand's height (`--dj-stand-h`, published like `--site-header-h`) so no
  content is stuck behind it.
- **Phones:** the turntables and meter are hidden and the stand shrinks to a
  bar holding the player, track picker, shuffle, lights and controls.
- **Motion:** `dj-rise` / `dj-drop` on enter and exit (none under reduced
  motion), platters spin only while playing and not under reduced motion.

#### Hide text

- A toggle in the Lights tray (`aria-pressed`, label "Hide text").
- With no text to keep clear of, the disco ball stays on screen: its stage
  switches from scrolling with the page to fixed under the header
  (`html[data-text-hidden] .disco` in `app/disco.css`).
- When on, `StarfieldEffects` sets `html[data-text-hidden]` and makes the
  page content and footer `inert`. CSS fades out the content column
  (`[data-page-content]`, a new hook attribute on `PageShell`'s content
  wrapper), the footer and Back to top. The stars and nebula live in
  `PageShell` *outside* that wrapper, so they stay visible.
- The header stays visible and usable (✨ and the theme menu still work), and
  so does the stand, so there's always a way back.
- **Not persisted.** It (and the party lights) reset whenever Disco ends or
  the page reloads, so no visitor ever lands on a blank site.
  (`PartyState` in `components/starfield/party.ts`, held by
  `StarfieldEffects`.)

#### Music: reuse the Vibe Tunes wiring

Today the random-pick logic, embed URL builder and track type all live inside
`MusicPlayerApplet.tsx`. Phase 4 starts by extracting them so the applet and
the stand share one implementation:

```
data/music.json               { playlists: { vibe: {...tracks}, disco: {...tracks} } }
lib/playlists.ts              MusicTrack type, getPlaylist(id), randomTrackIndex(), soundCloudEmbedSrc()
lib/usePlaylist.ts            client pick after hydration, select(i), shuffle()  (from the applet's effect)
components/music/
  SoundCloudPlayer.tsx        iframe (allow="autoplay; encrypted-media"), autoPlay prop,
                              onPlayingChange via the Widget API; remounts per track
  TrackPicker.tsx             <select> + shuffle button (from the applet)
components/xanga/applets/MusicPlayerApplet.tsx   thin: usePlaylist('vibe') + TrackPicker + SoundCloudPlayer
components/starfield/DjStand.tsx                 art + usePlaylist('disco') + TrackPicker + SoundCloudPlayer + switch
```

- **One data owner:** `data/music.json` gains a `playlists` object (`vibe` =
  today's tracks, `disco` = new ones) instead of a second music file
  (AGENTS.md: don't invent parallel files). Update AGENTS.md and
  `data/README.md` to match.
- **Vibe Tunes behavior must not change:** same random pick per visit, same
  picker, shuffle, height and "open on SoundCloud" link. Only its imports
  change.
- **Disco playlist:** you pick the tracks. Tracks that don't need DRM
  (non-label uploads) are the most reliable for autoplay (see below).

#### Autoplay: what's possible

| Browser | Expected | Why |
|---------|----------|-----|
| Chrome / Edge / Firefox | Usually autoplays | Disco only starts after the visitor drags a slider, which counts as interacting with the page. Chrome lets a cross-origin iframe autoplay with sound when the page has been interacted with and the iframe has `allow="autoplay"`. |
| Safari (macOS + iOS) | Often blocked | Safari wants the tap to be on the player itself and doesn't reliably pass the permission through to a cross-origin iframe. |

**Research finding (2026-12-04):** in the app's built-in Chromium,
`auto_play=true` plus a real slider click loaded the widget (READY fired)
but never played. Even clicking the widget's own play button didn't play,
so that browser can't play this DRM-encrypted label track at all. The test
is **inconclusive**, and autoplay must be verified in real Chrome and Safari
during Phase 4.

**Design so it works either way:**

1. Mount the player with `auto_play=true` *and* call `widget.play()` on
   READY (SoundCloud Widget API).
2. If no PLAY event arrives within ~2s, the stand shows a pulsing
   **"▶ Drop the beat"** hint pointing at the player's own play button, which
   always works because it's a direct tap on the iframe.
3. Leaving Disco unmounts the player, so the music always stops with the party.

**Widget API:** load `https://w.soundcloud.com/player/api.js` only when the
stand mounts (never on normal page views). This needs `https://w.soundcloud.com`
added to `script-src` in the CSP in `app/layout.tsx` (`frame-src` already
allows it).

**Accessibility:** audio that starts on its own must be easy to stop (WCAG
1.4.2). The widget's pause button is always visible, and exiting Disco stops
it. Autoplay only happens after the visitor has deliberately pushed the
sliders to Disco's 80% threshold.

#### Gate

A second flag, `FEATURES.djStand`, which only applies when
`FEATURES.starControls` is on. You can keep the ball and lights but turn off
audio (or the whole stand) without touching the rest.

### 6c. "Put it all away": one-click reset

A single button returns the site to normal: default stars, no ball, no
stand, music off, content back.

**One action, everything else follows.** The button calls `useStarfield`'s
`reset()`, which writes `DEFAULT_STARS` (and clears the saved key). Nothing
else needs its own "off" code, because every effect is already derived from
the settings:

| Effect | Why it goes away |
|--------|------------------|
| Star look | Default settings mean no CSS variables differ and no `data-star-*` attributes are set |
| Mirror ball | `isDisco()` is false, so the ball plays `disco-rise` and unmounts |
| DJ stand + music | The stand unmounts with Disco, and unmounting the iframe stops the audio |
| Hide text, party lights | They belong to the Disco session and aren't saved, so they clear when Disco ends and content returns |
| Other tabs | The storage write notifies every tab (same `localStore` path), so they reset too |

There's no separate "stop music" or "show content" code path to keep in sync.
If a later phase adds another effect, it only needs to derive from the
settings to be covered by reset.

**Where it lives (`ResetStarsButton` in the header and on the stand, and
the Default preset in the popover):**

1. **Header, during Disco only:** a power-off icon button appears right next
   to ✨ ("End disco and reset stars"), so it's one click with no menu to
   open. Shown only while `isDisco` is on, so the header
   isn't crowded the rest of the time. Phones (below `sm`) have no room for
   it, so they use the stand's button.
2. **✨ popover:** the **Default** preset (section 4a), pressed when already
   at defaults. It replaced a separate "Reset to defaults" button.
3. **DJ stand:** "Party's over" in the stand's bottom-right corner, under the right
   turntable (below the Lights tray on phones).

**Behavior details**

- Focus: after reset from the header or stand, focus moves to the ✨ button
  (the stand and header button are about to disappear). From the popover,
  focus stays in the popover.
- Announced through the status region beside ✨: "Stars reset. Disco off."
  (or "Stars reset." outside Disco, and "Disco mode off." when a slider is
  lowered instead). Only the visitor's own changes are announced, never a
  saved Disco restored on page load.
- Under reduced motion the ball and stand disappear instantly instead of
  animating out.
- No confirmation dialog: the reset is cheap to redo (five sliders) and
  should be instant when it's needed.

### 6d. Illustration style

![The style guide: hand-drawn cartoon aliens on top of the DJ stand (the Noodle, the Cyclops, a three-eyed blob, a horned magenta alien and a sleepy space alien in a bubble), fading from white paper to the starfield, with notes on cel shading, thick hand-drawn outlines, cross-hatching and paper/marker texture](images/dancing-aliens-style-guide.jpg)

Source: the owner's style guide, [dancing-aliens-style-guide.pdf](images/dancing-aliens-style-guide.pdf). Both files live under `docs/` only, so they don't ship with the site.

The aliens are the first drawings in the site's ink style. If it works, other
illustrations will move to it, so its parts live in one module,
`components/illustration/ink.tsx`, and every drawing reuses them.

- **Ink outlines:** thick, dark (`INK.color`), with uneven weight and a slight
  wobble. The wobble is one shared SVG filter (`INK_WOBBLE`: `feTurbulence`
  plus `feDisplacementMap`), applied once per drawing, not per part.
  Silhouettes use `INK.outline`; mouths and lids use `INK.detail`.
  On a dark background, a drawing uses `INK_STICKER` instead: the same
  wobble plus a thin paper-white rim, so the dark ink still reads (the stand
  crew, the saucer and the space alien all do). See-through glass (the
  alien's bubble) stays outside the filter, with its rim drawn as a white
  stroke under the ink; glowing parts (the saucer's lights) do too, so their
  animation doesn't re-filter the drawing every frame.
- **Cel shading:** one flat shadow tone per color (`PALETTE`: base and
  shade). `InkShape` lays the base color over the shadow, offset toward the
  light, so a crescent of shadow shows on the far side.
- **Cross-hatching:** a shared cross-hatch pattern (two line sets, 4 units apart) fills the shadow crescent.
- **Paper/marker texture:** a shared grain pattern (sparse speckle and soft
  streaks) over every fill.
- **No motion lines:** the guide's little strokes beside moving parts were
  tried and dropped (Dec 2026): flashing on and off at each move's peak, they
  read as strobing and pulled the eye. The motion itself carries the dance.
- **Characters, not recolors:** each figure has its own body, face and moves.

Everything is inline SVG with no raster images. `<InkDefs />` is mounted
once for the whole site (`app/layout.tsx`), and every drawing references its
filters and patterns by id. Line weights come in three sizes: `outline`,
`medium` and `detail`. Filter regions
are kept tight. Measured at 375px on a Mac (no CPU throttling): 60fps with the crew dancing, stand open or folded. The wobble filter re-renders each drawing every frame while it moves, so each drawing gets one wobble, not one per part.

### 6e. Seasons

Disco mode's look is a **season**. `space` is the original (mirror ball,
lasers, spaceship, aliens) and stays the default; `winter` is the holiday
party (a big moon, a Christmas playlist, an elf, a snowman, a reindeer and a
chimney dancing on the stand, holiday lights twinkling along the header,
snow, Santa's sleigh dropping presents, Christmas trees flanking the text).

- **One table:** `DISCO_SEASONS` in `lib/discoSeasonModel.ts` (client-safe)
  holds each season's label, emoji, playlist id (`data/music.json`), Lights
  tray and the words in the star popover's note. Light ids are unique across
  seasons (`PartyLightId`), so `PartyLights` and the stand's `STAND_DANCERS`
  map ids straight to their art with no per-season branching.
- **Art:** `SEASON_ART` in `components/starfield/seasons.tsx`: the
  centerpiece hung from `DiscoBall`'s stage, which adds the beams
  (`MirrorBall`, `MoonArt`) and an optional `HeaderDecor` shown during Disco
  (Winter: `HolidayLights`).
- **Winter, phase 2** (`app/winter.css` unless noted):
  - **Moon** (`Moon.tsx`, look in `app/disco.css`): a full moon with
    craters and a sleepy, happy face on its lit side; its dark side is a
    crescent of mirror tiles that turn like the ball's (`SlidingFacets`,
    shared with `MirrorBall.tsx`), with two slowly swelling sparkles and
    silver-and-ice beams. No sway: with no string, a swinging moon reads as
    a wobble.
  - **Holiday lights** (`HolidayLights.tsx`): a wire swagged just under the
    header, red / green / gold / blue bulbs, drawn once with one wobble;
    each bulb's glow swells and fades on its own 2.4–3.6s clock (no
    chasing, no blinking). Drops in with Disco, goes back up when it ends.
    While it hangs, the page content steps down by the strip's overhang
    (`--holiday-lights-below`, a margin on `.page-shell`) and anchor jumps
    land below it (`scroll-padding-top`), so it never covers the first line.
    At z 39 (`--header-decor-z`), under the header, its popovers and sticky
    jump bars, so it never covers a control. The moon hangs below it (`--disco-string` 30px, 28px on phones).
  - **Aurora** party light: three soft blurred ribbons across the upper
    sky, rippling and drifting on 22–36s loops.
  - **Stand:** a scalloped snow cap along its top edge (the stand carries
    `data-season` too).
  - New paints in `PALETTE`: `red`, `green`, `gold`.
- **Winter, phase 3: the Holiday friends** party light (`WinterFriends.tsx`; the
  chimney's smoke in `app/winter.css`): four characters dance on the stand on the same
  frame, clock and keyframes as the aliens (`StandCrew.tsx`,
  `app/stand-crew.css`):
  - **The Elf:** a green tunic with a zigzag hem and a gold belt, pointy
    ears, red shoes, a long floppy hat with a gold bell. Hops and kicks.
  - **The Snowman:** three snowballs, coal buttons, a top hat with a red
    band, a carrot nose, a red scarf and twig arms. Sways and waves.
  - **The Reindeer:** brown, with branching antlers, a cream belly and
    muzzle and a shiny red nose. Bounces and shimmies.
  - **The Chimney:** red bricks under a snow-capped rim, a happy face and
    two puffs of smoke that drift up and thin out twice a beat. Hops with
    its arms up, then squashes and flexes.

  Moves are named by shape (`bounce`, `kick`, `bend`, `flex`, `wave`,
  `shimmy`, `sway`, `hop-wave`) and written once in `app/stand-crew.css`, so a
  crew picks its routine from them and needs no move CSS of its own. Under
  reduced motion the friends stand still in the rest pose and the smoke
  hangs where it is.

  Holiday friends has no sky art, so `PartyLights` skips lights with none. Parts of
  one paint share an `InkShape` and the tiniest parts are `InkFlat`, because each
  shape's textures redraw under the wobble while a character dances. New
  paints: `wood`, `coal`.
- **Winter, phase 4: Snow and Santa** (look in `app/snow.css` and
  `app/santa.css`):
  - **Snow** (`PartyLights.tsx`): three layers of soft flakes, small and
    slow at the back to big and quick at the front. Each layer is one tile
    of flakes repeated across the sky that falls exactly one tile per loop
    (so it never jumps) inside a layer swaying side to side: transforms
    only. Still under reduced motion.
  - **Santa** (`Santa.tsx`): soon after the light comes on, then every
    18–30s, Santa's sleigh crosses the sky left to right in 16s, pulled by
    two reindeer (Rudolph's nose glows outside the drawing's wobble),
    bobbing as it goes (its schedule is `useFlyby`, shared with the space
    alien). Each pass drops 3–6 presents: each picks a free pile column
    first, preferring the ones the DJ stand doesn't cover, and the
    crossing being linear, leaves the sack just as the sleigh passes over
    it. It waits unseen (its animation delay), fades in at the sack,
    tumbles down and lands upright.
  - **Presents pile up** along the bottom of the screen in columns one
    present wide, at most two high, behind the page. On a laptop they fill
    the side areas either side of the stand; on a phone the open stand
    covers the whole width, so they land behind it (fold the stand to see
    them). A full column gets no more, so the pile is capped and Santa
    stops dropping once it fills. Sizes follow the window (`useViewport`);
    heights are in `dvh`, so phone toolbars don't throw the drop off. The
    pile goes when the light goes off. Under reduced motion, Santa is
    parked in the sky (on screen at any width) over a small pile spread
    along the bottom.
- **Winter: snow that settles** (after phase 5; look in `app/snow.css`):
  while Snow is on, a drift rises slowly from the bottom of the sky (about
  2.5 minutes, up to 24–40px: in front of the presents and the trees'
  trunks, which sink in, behind the page and the stand), and a ledge of snow
  gathers along the header's lower edge over the holiday lights' wire, its
  lumps hanging down (about 2 minutes). Transforms only. The drift goes at
  once when Snow goes off; the ledge rises back under the header (with the
  holiday lights when Disco ends: the shared `header-decor-rise`). Both
  stand full and still under reduced motion. The ledge lives in the party
  lights' header layer (`HEADER_EFFECTS` in `PartyLights.tsx`,
  `.party-lights-header`), which sits with the header lights above the
  page and stays up while its pieces rise away. The stand's snow cap, the drift and the ledge share one look
  (`--snowbank`, `--snowbank-hanging`, `--snowbank-edge`).
- **Winter, phase 5: Trees** (`ChristmasTrees.tsx`, look in
  `app/trees.css`): a tall ink tree in each bottom corner, either side of
  the text column, behind the page and behind the presents (Santa's layer
  sits one above). Three scalloped tiers with gold tinsel and baubles, drawn
  once with one wobble; twelve bulbs along the tinsel and the star on top sit
  outside it, each bulb swelling and fading on its own 2.4–3.6s clock (no
  blinking), the star glowing slowly. Width follows the room beside the
  column (150–250px); where the room is narrower than the tree (laptops),
  the tree leans off the screen's edge so only a fifth of it crosses into
  the column. Only on screens 64rem and wider. A light marked `wideOnly`
  hides its button and its art below that width (both carry
  `data-wide-only`; one rule in `app/dj-stand.css`): with no room beside
  the text, the button would do nothing visible. Still under reduced motion
  (bulbs resting at the string lights' brightness).
- **Winter: Elves** (`Elves.tsx`, look in `app/elves.css`): a sixth Lights
  tray button. Freestanding ink elves parachute in one at a time (first in
  ~1–2.5s, then every ~5–9s), at most one on the left and one on the right,
  never starting together. Each floats down slowly (~7–10s) under a large
  striped canopy that sways and flutters, lands with a squash on the Snow
  drift's ink rim (a little into the pack so feet aren't above the edge; the
  floor if Snow is off), looks around, and walks along that same snow line
  off its side's edge. Landing x prefers clear ground beside the DJ stand.
  Layer sits above presents (`snow < trees < santa < elves`). Shown at every
  width. Under reduced motion, one parked elf per side, no chute.
- **Winter: bio hats** (`ProfilePhoto.tsx`, art in
  `components/illustration/WinterHats.tsx` + `WinterShirts.tsx`, look in
  `app/winter-hat.css`): while Winter Disco is on, a vertical picker of four
  ink tiles (None, Santa, Elf, Winter) sits beside the Home and About bio
  picture. Choosing a tile lays that hat on the photo and a matching shirt
  over the real shirt (Santa suit / elf tunic / ugly Christmas sweater). Hat
  fit is per hat in `WINTER_HAT_PLACEMENT`: the brim sits about ⅔ of the way
  down from the hairline toward the eyebrows; Santa/Elf size the colored
  cone to the head (fur brim overhangs in the drawing); Winter sizes the
  knit brim to the head. Floppy tips spill past the photo frame (glow filter
  stays on the image card so it doesn't clip them).   Matching shirts fill a shared silhouette (`WINTER_SHIRT_OUTLINE`: shoulder
  line + open-collar V from the photo; `nudgeYPx` / `vDepthPx`). Santa suit
  (red + fur), elf tunic (green + gold), and ugly sweater (blue knit matched
  to the winter hat). Full-card overlay; card clips sides/bottom. None clears
  both.
  Choice is saved in localStorage (`winter-bio-hat`), same pattern as
  `disco-season`. On phones the tiles run in a row above the photo. Under
  reduced motion hat and shirt appear without settle animations.
- **Frame rate** (static build, 6x CPU throttle, rAF frames per second,
  baseline taken after a first click on the stand; about ±3 between runs):

  | 1280px | nothing on | one light | all lights |
  |---|---|---|---|
  | Space | 60 | Aliens 48 | 43 |
  | Winter | 40 | Snow 40 (with settling snow 41), Santa 39, Trees 40, Holiday friends 36 | 33 |

  At 375px everything stays at 54 or above. Winter's lower base is the
  header lights and the moon together (hiding either one brings it back to
  55–58; the costs don't add up); drawing the bulb glows as HTML boxes and
  moving the moon's sparkles to their own layer didn't help. Open question
  for a profiling pass.
- **CSS hook:** `data-season` on the centerpiece's stage (`.disco`), set in
  the same render as the art so placement measures the right size; season
  rules are scoped `.disco[data-season='winter'] …`. Later phases that dress
  the stand or header add the same attribute there.
- **Which season:** `FEATURES.discoSeason`, chosen at build time (a PR and a
  deploy flip it). While `FEATURES.seasonPicker` is on, a Space / Winter
  picker in the star popover overrides it for that browser
  (localStorage `disco-season`), so either season can be tried on the live
  site. Changing season resets the party (lights off) and remounts the stand
  on the new season's playlist: it slides up again, unfolded, on a fresh
  random track. That's intended: a new season is a new party.
- **Launch and after (phase 6):** Release Notes groups PRs #254–#258 as the
  `disco-seasons` initiative, a release of its own with a Winter Disco
  screenshot (`content/releases/releases.yml`; add the launch PR there too).
  Launch is one line in `lib/features.ts`: `discoSeason: 'winter'`, with
  `seasonPicker` left on. After the holidays, a PR back to `'space'`.
- **Decisions (owner, Dec 2026):**
  - **Moon:** a face, and a bit of disco-ball sparkle (for example mirror
    facets or glints catching the light across its surface). No Santa
    crossing it: Santa has his own light.
  - **Presents** pile up at the bottom of the screen (a capped pile).
  - **Aurora** joins the winter Lights tray (slow ribbons, no flashing).
  - **Stars** keep their rainbow colors in winter.
  - **Launch:** the picker stays on (`seasonPicker: true`), so visitors can
    switch between Space and Winter; the deployed season is the default
    until they pick. Winter works like Space: turning the stars up unlocks
    the holiday music and toys. (Changed from "picker off" in Dec 2026.)
- **Build plan:** 1) groundwork with Space unchanged and a Winter stub
  (moon, no lights); 2) moon with a face and sparkle, header lights, winter
  playlist, stand dressing, Aurora light; 3) stand characters; 4) snow,
  Santa and falling presents that pile up; 5) Christmas trees; 6) reviews,
  release note, launch flip (`discoSeason: 'winter'`, picker kept).

## 7. Accessibility and safety

- **Flashing:** no element changes brightness more than 3 times per second
  (WCAG 2.3.1). Fastest twinkle is a 2s fade, the disco beams turn slowly
  and never strobe, and the rainbow is static (no hue animation).
- **Reduced motion** (`prefers-reduced-motion: reduce`): stars stay still
  at the midpoint of their twinkle, size, color and glow still apply,
  and the disco ball appears in place without dropping or spinning. Handled
  in CSS (`@media`), with `usePrefersReducedMotion` only for the
  drop/rise unmount timing.
- **Controls:** each slider is a labeled native `<input type="range">` with
  a visible value (`aria-valuetext` like "2×"). Keyboard: Tab into the
  popover, arrows adjust, Escape closes and returns focus to the ✨ button.
  The Default / Medium / High presets above them set every slider at once
  (section 4a); Default restores defaults (section 6c).
- **Button label:** "Star settings" (`aria-haspopup="dialog"`,
  `aria-expanded`). The popover is a small non-modal dialog, not a menu,
  because it holds sliders.
- **Contrast:** the content layer is unchanged. The ball's beams use `screen` blending
  at low alpha. The UX review checks every page with disco on.

## 8. Feature gate

```ts
// lib/features.ts
/** Site-wide feature switches. Static export: changing one needs a deploy. */
export const FEATURES = {
  /** ✨ star controls + Disco mode in the dark theme. Off = default random star field, no controls. */
  starControls: true,
  /** DJ stand (Disco playlist, Lights tray) in Disco mode. Needs starControls. */
  djStand: true,
} as const
```

- **Off** means: no button, `StarfieldEffects` renders nothing and writes
  nothing, and saved settings in visitors' browsers are ignored (not
  deleted, so turning it back on restores them).
- **Why a constant and not an env var:** the site is a static export to
  GitHub Pages, so any switch is read at build time anyway. A constant is
  visible in code review and needs no CI secret. Turning it off is a one-line
  PR to `sandbox` → promotion to `main` (a few minutes).
- `FEATURES` gives later toggles (Xanga extras, experiments) a home instead
  of more one-off constants.
- `discoSeason` (`'space'` | `'winter'`) picks the Disco season everyone
  gets; `seasonPicker` shows a picker in the star popover so any season can
  be tried on the live site (section 6e).

## 9. Build plan

Each phase is one PR to `sandbox` and leaves the site shippable.

### Phase 1: random star field + groundwork (one visible change: no more grid)

1. ✅ `data/starfield.json` + `npm run stars` → `app/starfield-layers.css`,
   `StarField` swapped into `PageShell`. Star CSS moved to `app/starfield.css`,
   written with variables and tone tokens at today's defaults (section 3).
   Stars now hold still under reduced motion.
2. ↪ Moved to Phase 2: `lib/features.ts` and `lib/starfieldModel.ts`. Phase 1
   has nothing to gate or configure yet, so adding them now would be unused
   code.
3. ✅ Extract `HeaderPopover`, `headerIconButtonClass` and `useStoredJson`, and
   move `ThemeMenu` and `V2MePageWrapper` onto them (refactor only, same
   behavior).

### Phase 2: star controls

4b. ✅ `lib/features.ts` (`starControls`) and `lib/starfieldModel.ts` (moved
    from Phase 1).
5. ✅ `lib/useStarfield.ts`, `components/ui/RangeSlider.tsx`.
6. ✅ `StarfieldEffects` mounted in `app/layout.tsx`. It writes variables and
   attributes only in dark, with the flag on and non-default settings, and
   removes them otherwise.
7. ✅ `StarControls` in the header beside `ThemeMenu`, rendered from
   `STAR_SETTINGS`, with "Reset to defaults" (`aria-disabled` at defaults,
   so focus stays put after a reset).
8. ✅ Brightness scales each star's alpha (`--star-gain`, 1× → 1.6×, in
   every generated gradient) plus a per-layer `drop-shadow` glow. The
   twinkle (layer opacity) keeps a fixed dim:lit ratio and only shifts up
   (0.5→0.9 at 1×, 0.56→1 at 2×), so stars still twinkle at max brightness.
   (The first version lifted the twinkle to 0.9→1, which flattened it.)
   Static rainbow (3b).
9. ✅ Flag on: `starControls: true`.

The reusable `ResetStarsButton` waits for Phase 3, when it gets its header
and DJ-stand call sites; Phase 2's single reset lives in `StarControls`.

### Phase 3: Disco mode

10. ✅ `DiscoBall` + `app/disco.css` (drop, sway, spin, beams, rise, reduced
    motion, print), `lib/usePresence.ts` for the exit.
11. ✅ Status announcement (hidden `role="status"` beside ✨) and the popover badge.
11b. ✅ `ResetStarsButton` in the header during Disco, which moves focus to
     ✨ (section 6c). It ships with Disco, so there's always a one-click way
     out from day one. (Its popover variant was later replaced by the
     Default preset.)

### Phase 3.5: star field polish (PR #203, after Disco)

11c. ✅ **Every star on its own twinkle cycle.** The four tiled layers
     pulsed in groups of about 30, so each star became its own `<i>` with a
     generated rule (section 3a). Brightness and twinkle moved to separate
     channels (alpha gain vs. per-star opacity, dim = lit × 0.2), so a bright
     sky still twinkles.
11d. ✅ **Soft glow.** A per-star `box-shadow` drew a hard dot inside a ring;
     the glow is now a second, fainter gradient filling a larger box, so
     stars blur outward like the old layer-wide `drop-shadow` did.
11e. ✅ **Coarser sliders.** Brightness steps 0.25×, speed and size 0.5×,
     color 20%.
11f. ✅ **Star count slider** (0.5×–2×), via generated per-level
     `data-star-count` rules (section 4).
11g. ✅ **Disco at 80%** of the sliders' combined range (`starIntensity`,
     `DISCO_THRESHOLD`) instead of every slider maxed.
11h. ✅ **Presets** Default / Medium / High (section 4a); Default replaced
     the popover's Reset button. High sits just under Disco, and maxing any
     one slider tips it over.

### Phase 4: DJ stand

12. ✅ Extracted the music pieces (`lib/playlists.ts`, `lib/usePlaylist.ts`,
    `components/music/SoundCloudPlayer.tsx`, `TrackPicker.tsx`) and moved
    `data/music.json` to `playlists.vibe`. Vibe Tunes runs on them unchanged
    (same random pick, picker, shuffle, sizes; no autoplay, no Widget API).
13. ✅ `playlists.disco`: Tiësto, "In The Dark (Dirty South Remix)" and
    Barcode Brothers, "Dooh Dooh", picked by Tom. Every official "Dooh
    Dooh" upload is Go+ (Widget API `policy: "SNIP"`), so visitors without
    Go+ got a 30-second preview; it's now a full-play fan upload of the
    original (2:24). The Tiësto track is ad-supported (`MONETIZE`), which
    streams with DRM: it plays in regular browsers but not in the Claude
    app's built-in browser. Check a new track's policy before adding it:
    avoid `SNIP`.
    `FEATURES.djStand`, and `https://w.soundcloud.com` in the CSP's
    `script-src`; the Widget API loads only when the stand mounts
    (`lib/soundCloudWidget.ts`).
14. ✅ `DjStand`: SVG turntables (spin while playing), mixer with picker,
    player and LED meter (bounces while playing), mounted by
    `StarfieldEffects` after the page (so it's last in the tab order). The
    stand publishes `--dj-stand-h` through `usePublishedHeight` (shared with
    the header's `--site-header-h`), and `html[data-disco]` pads the page
    and lifts Back to top. On phones the turntables and meter hide. A single
    track replays when it ends; with more, the stand shuffles on.
15. ✅ Hide text (first "Lights only", then "Show text"): `data-page-content` on `PageShell`'s column,
    `data-back-to-top` on Back to top, `html[data-text-hidden]` fades them and
    the footer, and they're `inert`. Not saved; it turns off when Disco ends.
15b. ✅ `ResetStarsButton` gets a `stand` variant ("Party's over"); both
     variants move focus to ✨ after the reset.
15c. ✅ Party lights panel (spaceship, lasers, spotlights), Max stars, and
     the turntable / stand art upgrade (records, tonearms, brushed metal,
     shadow). See 6b items 4–5 and Look and layout.
15d. ✅ Hide text moved into the Lights tray, which became a four-wide
     grid with room for more lights; "Party's over" moved to the bottom-right
     corner; rounder track picker and shuffle.
15e. ✅ Dance floor light (random pools of colored light), tray order Max
     stars, Hide text, Spotlights, Lasers, Dance floor, Spaceship; the ball
     stays on screen while text is hidden; light toggles use state updaters so quick clicks all stick.
15f. ✅ Aliens light: a dancing crew of four on the stand's top edge and a
     rare floating space alien (6b item 4).
15g. ✅ The crew's moves became real dances: the Floss, the Robot, the
     Sprinkler and the Running Man.
15h. ✅ Alien model upgrade (hands, feet, outlines, eye glints, cheeks);
     legs pivot at the hips inside one group so they never detach; eased
     moves with holds instead of steps (≤5° a frame); back to the original
     40 × 56 size and easy tempo.
15i. ✅ Smoother Robot (2.4s) and Sprinkler (3.6s): each glide gets an
     in-between frame, with sine easing into and out of it so speed carries
     through (Robot ≤2.3°, Sprinkler ≤1.1° a frame, no hitches); stand
     aliens 50% larger (60 × 84).
16. ◐ Autoplay with the "Drop the beat" hint (after 2.5s with no PLAY
    event). **Built-in Chromium (2026-12-04):** "Dooh Dooh" autoplayed
    after a track pick; the Tiësto track is DRM-encrypted and that browser
    can't play it at all, so the hint showed (expected, see above). **Still
    to verify:** real Chrome, Safari macOS and iOS Safari.

### Verification (each phase)

- `npm run build` (required gate) and `npm run lint`.
- Star field: no visible repeat at the four desktop sizes above with the
  twinkle frozen; same density, palette and twinkle range as before (side by
  side with the old rule); two builds produce identical HTML (seeded).
- Paint cost: Chrome Performance panel on the home page, dark theme, shows
  no ongoing repaints of the star layers (only opacity changes).
- In the browser: dark / light / Xanga (control only in dark), each slider
  min→max, Reset, reload keeps the settings, two tabs stay in sync, flag off
  shows today's site, phone width (header fits: theme + ✨ + hamburger),
  reduced motion, keyboard only.
- Phase 4: Vibe Tunes in Xanga unchanged (random pick, picker, shuffle);
  the stand never covers content; Hide text hides content but not the header
  or stand, and Tab can't reach hidden content; exiting Disco stops the
  music and restores content; autoplay or the fallback works in each browser
  listed in step 16.
- Reset (Phase 3+): one click from max settings + Hide text + party lights + music
  playing returns to defaults, stops audio, restores content, removes the
  header reset button, and resets a second open tab.
- Before each PR: `code-standards-reviewer` and `ux-design-reviewer`
  subagents (AGENTS.md hard gate). Report findings fixed or deferred in the PR body.

## 10. Risks and open questions

| Item | Notes / proposal |
|------|------------------|
| Brief default-star flash on load for visitors with custom settings | Same as theme today (applied after hydration). Optional: a tiny inline pre-paint script in `app/layout.tsx` (CSP already allows inline scripts) that reads `starfield` and sets the variables before first paint. Recommend: skip at first, add if noticeable. |
| Disco trigger is hidden | That's the fun. Optional hint: the ✨ icon glows a little as the sliders near the threshold. |
| ✨ icon | Use an inline SVG sparkle (matching `ThemeIcon` style), not an emoji, so it uses `currentColor` and matches the toggle. |
| Header width on phones | One more 36px button. Check at 320px. |
| Star field is new for everyone | Phase 1 changes the default sky (by design: the grid goes away). Size, palette and twinkle stay in today's range, so it reads as the same site. Pick the seed by eye. |
| Music autoplay on Safari | Expect to need the fallback (one tap on the player). Fine for a party mode. |
| Track availability | SoundCloud tracks can be removed or region-locked. The player shows SoundCloud's own error, and Shuffle moves on. Same risk Vibe Tunes has today. |
| Sound at work | Autoplay only after the sliders reach the 80% threshold, which is a deliberate act, and `FEATURES.djStand` turns audio off site-wide. |
| Release notes | New feature shows up via `npm run releases` at deploy (no hand edits). |
