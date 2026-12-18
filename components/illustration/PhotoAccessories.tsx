import type { ReactNode } from 'react'
import { INK, INK_WOBBLE, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath, starPath } from '@/components/illustration/ink'
import type { FaceArtId } from '@/lib/photoAccessoryModel'

/*
 * Drawings traced on the face for the bio picture (Winter Disco): the beards
 * and eyewear rows, and the face parts of hats (elf ears, earmuffs), in the
 * site's ink style (components/illustration/ink.tsx). One wobble filter per
 * drawing. Spec: docs/specs/disco-seasons.md; fitting them to a photo:
 * .cursor/skills/photo-face-fit/SKILL.md.
 *
 * Most viewBoxes are centered on their anchor (the eye line's middle, the
 * upper lip, the jaw), which FACE_ART_PLACEMENT places on the reference face.
 * Card-space drawings (CARD_VIEWBOX) are traced on the whole card instead.
 * Lens tints and glints are see-through glass: they sit outside the wobble
 * filter, under the inked frames.
 */

/** A rounded rectangle as a path, centered on (cx, cy). */
const roundRectPath = (cx: number, cy: number, w: number, h: number, r: number) => {
  const x = cx - w / 2
  const y = cy - h / 2
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

/** Flat pale lens tint plus a white glint (upper left, where the light is). */
function Lens({ d, glint }: { d: string; glint: string }) {
  return (
    <>
      <path d={d} fill={PALETTE.sky.base} fillOpacity={0.28} />
      <path d={glint} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" strokeOpacity={0.85} />
    </>
  )
}

const GLASSES_LENS = { left: roundRectPath(25, 18, 32, 24, 8), right: roundRectPath(75, 18, 32, 24, 8) }

/** Round-cornered red frames over both eyes. */
const glasses = {
  viewBox: '0 0 100 36',
  Glass: () => (
    <>
      <Lens d={GLASSES_LENS.left} glint="M14 13 Q16 9 21 9" />
      <Lens d={GLASSES_LENS.right} glint="M64 13 Q66 9 71 9" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M9 13 L1 11 M91 13 L99 11" color={PALETTE.red.base} width={2.4} />
      <InkStroke d="M41 15 Q50 9 59 15" color={PALETTE.red.base} width={2.2} />
      <InkStroke d={GLASSES_LENS.left} color={PALETTE.red.base} width={3.2} />
      <InkStroke d={GLASSES_LENS.right} color={PALETTE.red.base} width={3.2} />
    </>
  ),
}

const GOGGLE_LENS =
  'M22 15 Q60 7 98 15 Q106 26 98 37 Q82 42 70 39 Q60 31 50 39 Q38 42 22 37 Q14 26 22 15 Z'
const GOGGLE_FRAME =
  'M17 10 Q60 0 103 10 Q114 26 103 42 Q82 49 70 44 Q60 37 50 44 Q38 49 17 42 Q6 26 17 10 Z'

/** Ski goggles: red strap round the head, dark frame, mirrored orange lens. */
const goggles = {
  viewBox: '0 0 120 50',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M0 19 L14 17 L14 35 L0 33 Z M106 17 L120 19 L120 33 L106 35 Z" paint={PALETTE.red} light={[-1, -1]} weight={INK.medium} />
      <InkShape d={GOGGLE_FRAME} paint={PALETTE.coal} light={[-1.5, -1.5]} />
      <InkShape d={GOGGLE_LENS} paint={PALETTE.orange} light={[-2.5, -2.5]} weight={INK.medium}>
        <path d="M30 32 L52 14 M40 34 L60 17" stroke={PALETTE.gold.base} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </InkShape>
      <InkLine d="M28 20 Q36 15 46 14" width={INK.medium} />
    </>
  ),
}

/** Monocle on the left eye (viewer's side): gold rim, lens, a chain swinging down the cheek. */
const monocle = {
  viewBox: '0 0 40 40',
  Glass: () => <Lens d={ellipsePath(20, 20, 13, 13)} glint="M12 15 Q14 10 19 9" />,
  Ink: () => (
    <>
      <InkStroke d="M9 29 C1 50 -6 82 -3 114" color={PALETTE.gold.base} width={1.2} />
      <InkStroke d={ellipsePath(20, 20, 13, 13)} color={PALETTE.gold.base} width={2.6} />
    </>
  ),
}

const MUSTACHE_PATH =
  'M50 10 C42 6 28 6 18 11 C13 13 8 12 6 8 C4 4 7 1 10 2 C8 3 7 6 9 8 C12 13 18 16 26 18 C34 21 44 21 50 17 ' +
  'C56 21 66 21 74 18 C82 16 88 13 91 8 C93 6 92 3 90 2 C93 1 96 4 94 8 C92 12 87 13 82 11 C72 6 58 6 50 10 Z'

/** Handlebar mustache: thick in the middle, waxed tips curling up. */
const mustache = {
  viewBox: '0 0 100 24',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d={MUSTACHE_PATH} paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M30 12 Q38 11 44 14 M70 12 Q62 11 56 14" width={INK.detail} />
    </>
  ),
}

/**
 * A full beard's outline, in its 100-wide box (the mustache's top at y 4):
 * a U whose arms are the sideburns in front of each ear (up to y -20)
 * and whose curve sweeps down the cheeks and scoops under the nose. `bottom` runs from the left jaw (8, `jawY`) to the right (92, `jawY`).
 */
const fullBeardPath = (jawY: number, bottom: string) =>
  `M10 -20 C6 -12 2 -2 1 8 C1 ${jawY - 12} 3 ${jawY - 5} 8 ${jawY} ${bottom} ` +
  `C97 ${jawY - 5} 99 ${jawY - 12} 99 8 C98 -2 94 -12 90 -20 Q85.5 -25 81 -20 ` +
  'C80 -4 70 5 50 5 C30 5 20 -4 19 -20 Q14.5 -25 10 -20 Z'

/** The full beards' boxes: the sideburns rise 26 units above the mustache. */
const fullBeardBox = (height: number) => `0 -26 100 ${height + 26}`

/** Santa's beard outline: down the jaw to a scalloped point. */
const FULL_BEARD_PATH = fullBeardPath(
  32,
  'C4 40 8 46 16 46 C14 54 22 58 28 56 C28 64 38 68 44 64 C48 72 56 72 58 64 C64 68 74 64 72 56 C80 58 88 52 84 46 C92 46 96 40 92 32',
)

/** The full beards' puffy mustache over the lip. */
const PUFF_MUSTACHE_PATH =
  'M50 8 C44 3 32 3 24 11 C18 18 22 24 30 22 C38 20 46 18 50 14 C54 18 62 20 70 22 C78 24 82 18 76 11 C68 3 56 3 50 8 Z'

/** Santa's beard: a fluffy white cloud down the jaw with a puffy mustache over the lip. */
const santaBeard = {
  viewBox: fullBeardBox(70),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={FULL_BEARD_PATH}
        paint={PALETTE.white}
        light={[-2, -2]}
      />
      <InkLine d="M18 28 q4 4 1 9 M34 36 q4 5 0 10 M50 40 q4 5 0 11 M66 36 q-4 5 0 10 M82 28 q-4 4 -1 9" width={INK.detail} />
      <InkShape
        d={PUFF_MUSTACHE_PATH}
        paint={PALETTE.white}
        light={[-1.5, -1.5]}
        weight={INK.medium}
      />
    </>
  ),
}

/** Viking beard: a squared-off ginger beard with two braids hanging below, banded in gold. */
const viking = {
  viewBox: fullBeardBox(80),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M33 50 L43 52 L42 74 Q38 80 34 74 Z" paint={PALETTE.orange} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M57 52 L67 50 L66 74 Q62 80 58 74 Z" paint={PALETTE.orange} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M34 58 L42 60 M34 70 L42 72 M58 60 L66 58 M58 72 L66 70" width={INK.detail} />
      <InkFlat d="M33 63 H43 V67 H33 Z M57 63 H67 V67 H57 Z" paint={PALETTE.gold} />
      <InkShape
        d={fullBeardPath(32, 'C10 44 20 52 30 54 C38 56 44 55 50 54 C56 55 62 56 70 54 C80 52 90 44 92 32')}
        paint={PALETTE.orange}
        light={[-2, -2]}
      />
      <InkLine d="M18 28 q4 4 1 9 M34 36 q4 5 0 10 M66 36 q-4 5 0 10 M82 28 q-4 4 -1 9" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.orange} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
}

/** Goatee: a trim brown mustache joined down the mouth's corners to a chin patch. */
const goatee = {
  viewBox: '0 0 60 50',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M12 15 C10 24 15 31 23 34 M48 15 C50 24 45 31 37 34" color={PALETTE.wood.base} width={2.6} />
      <InkShape d="M22 32 C26 30 34 30 38 32 C40 40 36 48 30 49 C24 48 20 40 22 32 Z" paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M9 15 C17 8 25 9 30 11 C35 9 43 8 51 15 C46 18 40 17 30 16 C20 17 14 18 9 15 Z" paint={PALETTE.wood} light={[-0.8, -0.8]} weight={INK.medium} />
    </>
  ),
}

/** Star sunglasses: magenta party-star frames round dark lenses. */
const starShades = {
  viewBox: '0 0 100 40',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M41 20 Q50 14 59 20" color={PALETTE.magenta.base} width={2.4} />
      {[25, 75].map((cx) => (
        <InkShape key={cx} d={starPath(cx, 21, 19, 10)} paint={PALETTE.magenta} light={[-1.5, -1.5]}>
          <path d={ellipsePath(cx - 1, 22, 9, 8)} fill={PALETTE.coal.shade} stroke={INK.color} strokeWidth={INK.detail} />
          <path d={`M${cx - 6} 20 Q${cx - 5} 17 ${cx - 2} 16`} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" />
        </InkShape>
      ))}
    </>
  ),
}

/** Jack Frost's beard: icy blue, falling to icicle points, with a frosted white mustache. */
const icicleBeard = {
  viewBox: fullBeardBox(70),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={fullBeardPath(32, 'L12 44 L17 39 L21 53 L26 44 L31 60 L36 48 L41 66 L46 52 L50 72 L54 52 L59 66 L64 48 L69 60 L74 44 L79 53 L83 39 L88 44 L92 32')}
        paint={PALETTE.sky}
        light={[-2, -2]}
      />
      {/* Frost: thin white streaks down toward the icicles. */}
      <path d="M16 26 L19 36 M30 34 L32 46 M50 38 L50 54 M70 34 L68 46 M84 26 L81 36" fill="none" stroke={PALETTE.white.base} strokeWidth={1.6} strokeLinecap="round" />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.white} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
}

/** Snowy lumberjack beard: a bushy brown beard dusted with snow, snow resting on the mustache. */
const snowyBeard = {
  viewBox: fullBeardBox(80),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={fullBeardPath(36, 'C10 48 18 58 28 64 C36 70 44 72 50 72 C56 72 64 70 72 64 C82 58 90 48 92 36')}
        paint={PALETTE.wood}
        light={[-2, -2]}
      />
      <InkLine d="M16 30 q3 6 1 12 M28 40 q3 7 0 14 M42 48 q2 7 0 13 M58 48 q-2 7 0 13 M72 40 q-3 7 0 14 M84 30 q-3 6 -1 12" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.wood} light={[-1.5, -1.5]} weight={INK.medium} />
      {/* Snow piled on the mustache, and flakes caught in the beard. */}
      <InkShape
        d="M22 13 C26 4 40 0 50 6 C60 0 74 4 78 13 C74 11 70 13 66 11 C62 14 56 12 50 13 C44 12 38 14 34 11 C30 13 26 11 22 13 Z"
        paint={PALETTE.white}
        light={[-0.5, -0.5]}
        weight={INK.medium}
      />
      <path
        d={[[16, 26], [30, 44], [50, 56], [70, 44], [84, 26], [40, 64], [60, 64]].map(([x, y]) => snowflakePath(x, y, 3.8)).join(' ')}
        fill="none"
        stroke={PALETTE.white.base}
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </>
  ),
}

/** Six spokes with a branch near each tip: a snowflake at (cx, cy). */
const snowflakePath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3
    const [dx, dy] = [Math.cos(a), Math.sin(a)]
    const [bx, by] = [cx + dx * r * 0.6, cy + dy * r * 0.6]
    const branch = (turn: number) => `M${bx} ${by} L${bx + Math.cos(a + turn) * r * 0.35} ${by + Math.sin(a + turn) * r * 0.35}`
    return `M${cx} ${cy} L${cx + dx * r} ${cy + dy * r} ${branch(0.7)} ${branch(-0.7)}`
  }).join(' ')

const SNOWFLAKE_LENS = { left: ellipsePath(25, 21, 14, 13), right: ellipsePath(75, 21, 14, 13) }

/** Snowflake glasses: round icy-blue frames, a snowflake on each outer corner. */
const snowflakeGlasses = {
  viewBox: '0 0 100 40',
  Glass: () => (
    <>
      <Lens d={SNOWFLAKE_LENS.left} glint="M15 16 Q17 12 22 11" />
      <Lens d={SNOWFLAKE_LENS.right} glint="M65 16 Q67 12 72 11" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M11 18 L1 15 M89 18 L99 15" color={PALETTE.sky.shade} width={2.4} />
      <InkStroke d="M39 19 Q50 13 61 19" color={PALETTE.sky.shade} width={2.2} />
      <InkStroke d={SNOWFLAKE_LENS.left} color={PALETTE.sky.base} width={3.4} />
      <InkStroke d={SNOWFLAKE_LENS.right} color={PALETTE.sky.base} width={3.4} />
      <InkStroke d={`${snowflakePath(10, 7, 7)} ${snowflakePath(90, 7, 7)}`} color={PALETTE.white.base} width={1.6} />
    </>
  ),
}

const LIGHT_LENS = { left: roundRectPath(25, 20, 30, 22, 9), right: roundRectPath(75, 20, 30, 22, 9) }
const BULB_PAINTS = [PALETTE.red, PALETTE.gold, PALETTE.blue, PALETTE.green, PALETTE.magenta]

/** Christmas-light glasses: a green wire frame strung with colored bulbs, like the header's lights. */
const lightGlasses = {
  viewBox: '0 0 100 40',
  Glass: () => (
    <>
      <Lens d={LIGHT_LENS.left} glint="M15 15 Q17 11 22 11" />
      <Lens d={LIGHT_LENS.right} glint="M65 15 Q67 11 72 11" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M10 17 L1 14 M90 17 L99 14" color={PALETTE.green.shade} width={2.2} />
      <InkStroke d="M40 18 Q50 12 60 18" color={PALETTE.green.shade} width={2} />
      <InkStroke d={LIGHT_LENS.left} color={PALETTE.green.shade} width={2.6} />
      <InkStroke d={LIGHT_LENS.right} color={PALETTE.green.shade} width={2.6} />
      {[25, 75].flatMap((cx, side) =>
        // Bulbs hang off the frame, pointing out: three on top, two below, one on the outer side.
        [
          [cx - 9, 9, 0],
          [cx, 9, 0],
          [cx + 9, 9, 0],
          [cx - 7, 31, 180],
          [cx + 7, 31, 180],
          [side ? cx + 15 : cx - 15, 20, side ? 90 : -90],
        ].map(([x, y, turn], i) => (
          <g key={`${cx}-${i}`} transform={`rotate(${turn} ${x} ${y})`}>
            <InkShape d={ellipsePath(x, y - 4.2, 2.4, 3.4)} paint={BULB_PAINTS[(i + side * 2) % BULB_PAINTS.length]} light={[-0.5, -0.6]} weight={INK.detail} />
            <InkFlat d={`M${x - 1.4} ${y - 1.4} H${x + 1.4} V${y} H${x - 1.4} Z`} paint={PALETTE.coal} />
          </g>
        )),
      )}
    </>
  ),
}

/**
 * Drawings in card space: the viewBox is the whole photo card (100 wide, 120
 * tall, so units are % across and 1.2 × % down), traced against the photo's
 * jaw, ears and eyes. They fill the card (FULL_CARD_PLACEMENT); `tileViewBox`
 * crops a picker tile to the drawing.
 */
const CARD_VIEWBOX = '0 0 100 120'

/** Mutton chops: bushy dark-brown sideburns tapering up into the hair down the cheeks to the jaw, joined by a mustache, chin bare. */
const muttonChops = {
  viewBox: CARD_VIEWBOX,
  tileViewBox: '18 48 62 36',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M23.5 48 Q25.5 45.5 27 48.5 C28.5 60 32 68 37.5 73 C35.5 77.5 32 81 28.5 81 C23 74 22 62 23.5 48 Z" paint={PALETTE.walnut} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M74.5 48 Q72.5 45.5 71 48.5 C69.5 60 66 68 60.5 73 C62.5 77.5 66 81 69.5 81 C75 74 76 62 74.5 48 Z" paint={PALETTE.walnut} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M35.5 73.5 C40 69 45 69 48.5 70.5 C52 69 57 69 61.5 73.5 C57 76.5 52 75 48.5 74 C45 75 40 76.5 35.5 73.5 Z" paint={PALETTE.walnut} light={[-0.6, -0.6]} weight={INK.medium} />
      <InkLine d="M24.5 58 q1.5 4 0.5 8 M26 70 q2 3 1.5 6 M73.5 58 q-1.5 4 -0.5 8 M72 70 q-2 3 -1.5 6" width={INK.detail * 0.7} />
    </>
  ),
}

/** Fu Manchu: a thin mustache whose ends hang straight down past the chin. */
const fuManchu = {
  viewBox: '0 0 60 80',
  Glass: () => null,
  Ink: () => (
    <InkShape
      d="M30 6 C24 3 16 4 10 10 C7 14 6 30 7 50 C7 62 6 72 8 78 C10 80 12 78 11 72 C11 60 12 40 14 16 C18 12 24 12 30 13 C36 12 42 12 46 16 C48 40 49 60 49 72 C48 78 50 80 52 78 C54 72 53 62 53 50 C54 30 53 14 50 10 C44 4 36 3 30 6 Z"
      paint={PALETTE.wood}
      light={[-1, -1]}
      weight={INK.medium}
    />
  ),
}

/** Wizard beard: a long grey beard tapering to a point down onto the shirt. */
const wizard = {
  viewBox: fullBeardBox(90),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={fullBeardPath(32, 'C12 46 24 58 34 70 C40 78 46 84 50 90 C54 84 58 78 64 70 C76 58 88 46 92 32')}
        paint={PALETTE.steel}
        light={[-2, -2]}
      />
      <InkLine d="M24 30 Q32 48 42 66 M76 30 Q68 48 58 66 M50 34 Q53 56 50 78" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.steel} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
}

/** Chin-strap (Lincoln): a thin dark line along the jaw from sideburn to sideburn, no mustache. */
const chinStrap = {
  viewBox: CARD_VIEWBOX,
  tileViewBox: '18 56 62 44',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d="M23.5 55 Q25 52.5 26.5 55 C26.5 75 33 88.5 48.5 92.5 C64 88.5 70.5 75 71 55 Q72.5 52.5 74 55 C74 77 66.5 92.5 48.5 96.5 C30.5 92.5 23.5 77 23.5 55 Z"
        paint={PALETTE.walnut}
        light={[-0.5, -0.5]}
        weight={INK.detail}
      />
          </>
  ),
}

/** Pirate beard: black and scraggly, with red and gold beads on its spikes. */
const pirate = {
  viewBox: fullBeardBox(80),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={fullBeardPath(34, 'L12 50 L18 44 L22 60 L28 52 L34 68 L40 58 L46 74 L52 60 L58 72 L64 56 L70 64 L74 50 L80 56 L84 44 L88 48 L92 34')}
        paint={PALETTE.coal}
        light={[-2, -2]}
      />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.coal} light={[-1.5, -1.5]} weight={INK.medium} />
      <InkFlat d={ellipsePath(22, 61, 3, 3)} paint={PALETTE.red} />
      <InkFlat d={ellipsePath(46, 75, 3, 3)} paint={PALETTE.gold} />
      <InkFlat d={ellipsePath(58, 73, 3, 3)} paint={PALETTE.red} />
      <InkFlat d={ellipsePath(70, 65, 3, 3)} paint={PALETTE.gold} />
    </>
  ),
}

const DISGUISE_LENS = { left: roundRectPath(25, 20, 30, 22, 10), right: roundRectPath(75, 20, 30, 22, 10) }

/** Disguise glasses: black frames with bushy brows, a big pink nose and a mustache built in. */
const disguise = {
  viewBox: '0 0 100 80',
  Glass: () => (
    <>
      <Lens d={DISGUISE_LENS.left} glint="M15 15 Q17 11 22 11" />
      <Lens d={DISGUISE_LENS.right} glint="M65 15 Q67 11 72 11" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M10 15 L2 13 M90 15 L98 13" color={PALETTE.coal.base} width={2.4} />
      <InkStroke d={DISGUISE_LENS.left} color={PALETTE.coal.base} width={3.2} />
      <InkStroke d={DISGUISE_LENS.right} color={PALETTE.coal.base} width={3.2} />
      <InkShape d="M8 9 C12 0 34 -2 44 5 C36 7 22 6 10 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M92 9 C88 0 66 -2 56 5 C64 7 78 6 90 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M43 16 C41 32 35 44 37 53 C39 62 61 62 63 53 C65 44 59 32 57 16 Z" paint={PALETTE.pink} light={[-2, -2]} />
      <InkShape d="M30 62 C38 54 46 56 50 58 C54 56 62 54 70 62 C64 70 56 68 50 66 C44 68 36 70 30 62 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
    </>
  ),
}

/** 3D glasses: white cardboard frames, one red lens and one blue. */
const glasses3d = {
  viewBox: '0 0 100 36',
  Glass: () => (
    <>
      <path d={GLASSES_LENS.left} fill={PALETTE.red.base} fillOpacity={0.5} />
      <path d={GLASSES_LENS.right} fill={PALETTE.blue.base} fillOpacity={0.5} />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M9 13 L1 11 M91 13 L99 11" color={PALETTE.white.base} width={2.6} />
      <InkStroke d="M41 15 Q50 10 59 15" color={PALETTE.white.base} width={3} />
      <InkStroke d={GLASSES_LENS.left} color={PALETTE.white.base} width={4} />
      <InkStroke d={GLASSES_LENS.right} color={PALETTE.white.base} width={4} />
    </>
  ),
}

/** A heart, point down, centered on (cx, cy), about 2s wide. */
const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy} ${cx - s * 0.9} ${cy - s} ${cx} ${cy - s * 0.4} ` +
  `C${cx + s * 0.9} ${cy - s} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.9} Z`

/** Heart sunglasses: red heart frames round dark lenses. */
const heartShades = {
  viewBox: '0 0 100 40',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M40 18 Q50 13 60 18" color={PALETTE.red.base} width={2.4} />
      {[25, 75].map((cx) => (
        <InkShape key={cx} d={heartPath(cx, 20, 17)} paint={PALETTE.red} light={[-1.5, -1.5]}>
          <path d={heartPath(cx, 20.5, 11)} fill={PALETTE.coal.shade} stroke={INK.color} strokeWidth={INK.detail} />
          <path d={`M${cx - 8} 17 Q${cx - 7} 14 ${cx - 4} 13`} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" />
        </InkShape>
      ))}
    </>
  ),
}

/** Pirate eye patch over the right eye (viewer's side), its strap across the brow. */
const eyePatch = {
  viewBox: CARD_VIEWBOX,
  tileViewBox: '28 30 54 36',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M23 40 C36 40 47 43 54 47 M67.5 53 C71 55 74 57 77 59" color={PALETTE.coal.base} width={1.4} />
      <InkShape d={ellipsePath(60.5, 50, 8.5, 6.8)} paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
    </>
  ),
}

/** Earmuffs (a hat): fluffy red muffs over the ears on a steel band over the head. */
const earmuffs = {
  viewBox: CARD_VIEWBOX,
  tileViewBox: '8 0 84 76',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M20.5 54 C18 22 30 4 48.5 4 C67 4 79 22 77 54" color={PALETTE.steel.base} width={2.6} />
      <InkShape d={ellipsePath(20.5, 60, 7, 8.5)} paint={PALETTE.red} light={[-1.2, -1.2]} />
      <InkShape d={ellipsePath(77, 60, 7, 8.5)} paint={PALETTE.red} light={[-1.2, -1.2]} />
      <InkLine d="M17 55 q2 -2 4 0 M18 63 q2 2 4 0 M74 55 q2 -2 4 0 M75 63 q2 2 4 0" width={INK.detail * 0.8} />
    </>
  ),
}

/** Aviators: thin gold wire frames, mirrored steel teardrop lenses. */
const AVIATOR_LENS = {
  left: 'M12 8 Q25 5 38 8 Q41 18 34 27 Q25 32 16 27 Q9 18 12 8 Z',
  right: 'M62 8 Q75 5 88 8 Q91 18 84 27 Q75 32 66 27 Q59 18 62 8 Z',
}

const aviators = {
  viewBox: '0 0 100 36',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M12 9 L1 8 M88 9 L99 8" color={PALETTE.gold.base} width={1.4} />
      <InkStroke d="M38 9 Q50 6 62 9 M39 13 Q50 11 61 13" color={PALETTE.gold.base} width={1.3} />
      <InkShape d={AVIATOR_LENS.left} paint={PALETTE.steel} light={[-2, -2]} weight={INK.medium}>
        <path d="M17 12 L27 22 M22 10 L32 20" stroke={INK.glint} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      </InkShape>
      <InkShape d={AVIATOR_LENS.right} paint={PALETTE.steel} light={[-2, -2]} weight={INK.medium}>
        <path d="M67 12 L77 22 M72 10 L82 20" stroke={INK.glint} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      </InkShape>
    </>
  ),
}

/** Elf ears (with the elf hat): pointed peach ears over his own, tips out and up. */
const elfEars = {
  viewBox: CARD_VIEWBOX,
  tileViewBox: '6 37 88 40',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M25 66.8 C20 64.8 17.5 58.8 17 53.8 C15.5 49.8 12 44.8 8 39.8 C15 41.8 21 45.8 25.5 50.8 Z" paint={PALETTE.peach} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M72.5 66.8 C77.5 64.8 80 58.8 80.5 53.8 C82 49.8 85.5 44.8 89.5 39.8 C82.5 41.8 76.5 45.8 72 50.8 Z" paint={PALETTE.peach} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkLine d="M22.5 62.8 C20 58.8 19 53.8 15 47.8 M75 62.8 C77.5 58.8 78.5 53.8 82.5 47.8" width={INK.detail} />
    </>
  ),
}

const FACE_ART: Record<
  FaceArtId,
  { viewBox: string; tileViewBox?: string; Glass: () => ReactNode; Ink: () => ReactNode }
> = {
  'santa-beard': santaBeard,
  mustache,
  viking,
  goatee,
  'mutton-chops': muttonChops,
  'fu-manchu': fuManchu,
  wizard,
  'chin-strap': chinStrap,
  pirate,
  'icicle-beard': icicleBeard,
  'snowy-beard': snowyBeard,
  glasses,
  goggles,
  monocle,
  'star-shades': starShades,
  disguise,
  '3d-glasses': glasses3d,
  'heart-shades': heartShades,
  'eye-patch': eyePatch,
  aviators,
  'snowflake-glasses': snowflakeGlasses,
  'light-glasses': lightGlasses,
  'elf-ears': elfEars,
  earmuffs,
}

/**
 * A face drawing as an ink SVG: on the photo (`overflow` visible, so the
 * monocle's chain can hang past its box) or in a picker tile (clipped).
 * `stretch` fills its box exactly and `transform` moves the drawing inside
 * it (card-space drawings fitted to the photo's face).
 */
export function FaceArt({
  id,
  className = '',
  tile = false,
  stretch = false,
  transform,
}: {
  id: FaceArtId
  className?: string
  tile?: boolean
  stretch?: boolean
  transform?: string
}) {
  const { viewBox, tileViewBox, Glass, Ink } = FACE_ART[id]
  return (
    <svg
      viewBox={tile ? (tileViewBox ?? viewBox) : viewBox}
      preserveAspectRatio={stretch ? 'none' : undefined}
      className={className}
      aria-hidden="true"
      focusable="false"
      overflow={tile ? 'hidden' : 'visible'}
    >
      <g transform={transform}>
        <Glass />
        <g filter={INK_WOBBLE}>
          <Ink />
        </g>
      </g>
    </svg>
  )
}
