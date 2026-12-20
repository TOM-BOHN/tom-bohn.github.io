import { Glow, INK, InkFlat, InkLine, InkShape, InkStroke, PALETTE, Sparkle, ellipsePath } from '@/components/illustration/ink'
import { DressMove } from '@/components/illustration/DressMove'
import { snowflakePath, type FaceDrawing } from './shared'
import type { AccessoryIdIn } from '@/lib/photoAccessoryModel'

/* The Beards row, centered under the nose (FACE_ART_PLACEMENT); chops and chin-strap are traced in card space. */

const MUSTACHE_PATH =
  'M50 10 C42 6 28 6 18 11 C13 13 8 12 6 8 C4 4 7 1 10 2 C8 3 7 6 9 8 C12 13 18 16 26 18 C34 21 44 21 50 17 ' +
  'C56 21 66 21 74 18 C82 16 88 13 91 8 C93 6 92 3 90 2 C93 1 96 4 94 8 C92 12 87 13 82 11 C72 6 58 6 50 10 Z'

/** Handlebar mustache: thick in the middle, waxed tips curling up; it twitches now and then. */
const mustache = {
  viewBox: '0 0 100 24',
  move: { move: 'bob', period: 4.2 } as const,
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

/** A rounded full beard down to the chin: the snowy and tinsel beards. */
const ROUND_BEARD_PATH = fullBeardPath(36, 'C10 48 18 58 28 64 C36 70 44 72 50 72 C56 72 64 70 72 64 C82 58 90 48 92 36')

/** A falling drop hanging from (x, y), r wide: a point on top, round below. */
const dropPath = (x: number, y: number, r: number) =>
  `M${x} ${y} C${x + r * 0.7} ${y + r * 1.2} ${x + r} ${y + r * 1.8} ${x + r} ${y + r * 2.3} A${r} ${r} 0 0 1 ${x - r} ${y + r * 2.3} C${x - r} ${y + r * 1.8} ${x - r * 0.7} ${y + r * 1.2} ${x} ${y} Z`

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
  // Glints on three icicles (below the frost streaks, where the ice is still wide enough to hold them), and a drop that forms and falls from a fourth.
  Moving: () => (
    <>
      {[[50, 56, 0], [31.5, 50, 1.1], [68.5, 50, 2.2]].map(([x, y, delay]) => (
        <DressMove key={x} move="glint" pivot={[x, y]} delay={delay} small>
          <Sparkle cx={x} cy={y} r={2.9} />
        </DressMove>
      ))}
      <DressMove move="drip" pivot={[41, 66]} small>
        <InkFlat d={dropPath(41, 66, 2)} paint={PALETTE.sky} />
      </DressMove>
    </>
  ),
}

/** Rudolph's nose: a shiny red ball over his own nose, its glow blinking (slower than three times a second, WCAG 2.3.1). */
const rudolphNose = {
  viewBox: '0 0 40 40',
  Glass: () => null,
  Ink: () => <InkShape d={ellipsePath(20, 20, 13, 12)} paint={PALETTE.red} light={[-1.5, -1.5]} weight={INK.medium} />,
  Moving: () => (
    <DressMove move="twinkle" period={1.4}>
      <Glow cx={20} cy={20} rx={19} ry={18} color={PALETTE.red.base} opacity={0.35} />
    </DressMove>
  ),
}

/** A tinsel strand at x, waving gently from top to bottom. */
const tinselStrand = (x: number, top: number, bottom: number) => {
  const steps = Math.round((bottom - top) / 4)
  return `M${x} ${top} ` + Array.from({ length: steps }, (_, i) => `q${i % 2 ? -1.6 : 1.6} 2 0 4`).join(' ')
}

/** The tinsel beard's silver strands: [x, top, bottom], following the beard's outline (cheeks high, chin low). */
const TINSEL_STRANDS = [
  [8, -8, 36],
  [15, -12, 48],
  [22, 0, 56],
  [31, 18, 62],
  [41, 20, 68],
  [50, 16, 70],
  [59, 20, 68],
  [69, 18, 62],
  [78, 0, 56],
  [85, -12, 48],
  [92, -8, 36],
]

/** Where the tinsel beard catches the light: on its body, each on its own clock. */
const TINSEL_GLINTS = [[18, 32], [30, 46], [44, 58], [58, 56], [72, 46], [84, 32]]

/** Tinsel beard: shimmering silver strands, a few gold and blue among them. */
const tinselBeard = {
  viewBox: fullBeardBox(80),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={ROUND_BEARD_PATH}
        paint={PALETTE.steel}
        light={[-2, -2]}
      />
      {/* Strands hanging from the cheeks to the hem; a gold and a blue strand on each side. */}
      <path d={TINSEL_STRANDS.map(([x, top, bottom]) => tinselStrand(x, top, bottom)).join(' ')} fill="none" stroke={PALETTE.white.base} strokeWidth={1.2} />
      <path d={`${tinselStrand(26, 8, 58)} ${tinselStrand(66, 20, 62)}`} fill="none" stroke={PALETTE.gold.base} strokeWidth={1.5} />
      <path d={`${tinselStrand(36, 22, 64)} ${tinselStrand(78, 6, 52)}`} fill="none" stroke={PALETTE.blue.base} strokeWidth={1.5} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.steel} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
  Moving: () => (
    <>
      {TINSEL_GLINTS.map(([x, y], i) => (
        <DressMove key={x} move="twinkle" pivot={[x, y]} delay={i * 0.7} period={2.2 + (i % 3) * 0.5} small>
          <Sparkle cx={x} cy={y} r={3} />
        </DressMove>
      ))}
    </>
  ),
}

/** The snowman's coal smile: five big lumps along a curve under the carrot. */
const COAL_SMILE = [[20, 31], [34, 38.5], [50, 41.5], [66, 38.5], [80, 31]]

/** A lump of coal at (x, y), about r across: a rounded, uneven pebble (the same shape each time). */
const coalLump = (x: number, y: number, r: number) => {
  const points = [1, 0.82, 0.95, 0.78, 1, 0.86].map((k, i) => {
    const a = (i * Math.PI) / 3 + 0.3
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.9]
  })
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const start = mid(points[5], points[0])
  return `M${start[0]} ${start[1]} ` + points.map((p, i) => { const m = mid(p, points[(i + 1) % 6]); return `Q${p[0]} ${p[1]} ${m[0]} ${m[1]}` }).join(' ') + ' Z'
}

/** Snowman face: a big carrot nose over his own, and a smile of coal lumps that do the wave. */
const snowmanFace = {
  viewBox: '0 0 100 50',
  tileViewBox: '10 -2 88 52',
  Glass: () => null,
  Ink: () => (
    <InkShape d="M38 4 Q49 -3 56 9 L93 25 Q96 28.5 91 29 L47 24 Q34 19 38 4 Z" paint={PALETTE.orange} light={[-1.5, -1.5]} weight={INK.medium}>
      <path d="M60 13 l-1.4 4 M70 17.5 l-1.2 3.5 M80 21.5 l-1 3" fill="none" stroke={INK.color} strokeWidth={INK.detail} strokeLinecap="round" />
    </InkShape>
  ),
  Moving: () => (
    <>
      {COAL_SMILE.map(([x, y], i) => (
        <DressMove key={x} move="bob" delay={i * 0.22}>
          <InkShape d={coalLump(x, y, 6.6)} paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
        </DressMove>
      ))}
    </>
  ),
}

/** Where snowflakes are caught in the snowy beard. */
const SNOWY_FLAKES = [[16, 26], [30, 44], [50, 56], [70, 44], [84, 26], [40, 64], [60, 64]]

/** Snowy lumberjack beard: a bushy brown beard dusted with snow, snow resting on the mustache. */
const snowyBeard = {
  viewBox: fullBeardBox(80),
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={ROUND_BEARD_PATH}
        paint={PALETTE.wood}
        light={[-2, -2]}
      />
      <InkLine d="M16 30 q3 6 1 12 M28 40 q3 7 0 14 M42 48 q2 7 0 13 M58 48 q-2 7 0 13 M72 40 q-3 7 0 14 M84 30 q-3 6 -1 12" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.wood} light={[-1.5, -1.5]} weight={INK.medium} />
      {/* Snow piled on the mustache (the flakes caught in the beard move: SNOWY_FLAKES). */}
      <InkShape
        d="M22 13 C26 4 40 0 50 6 C60 0 74 4 78 13 C74 11 70 13 66 11 C62 14 56 12 50 13 C44 12 38 14 34 11 C30 13 26 11 22 13 Z"
        paint={PALETTE.white}
        light={[-0.5, -0.5]}
        weight={INK.medium}
      />
    </>
  ),
  // Flakes caught in the beard: each settles, slips down and melts, then another lands.
  Moving: () => (
    <>
      {SNOWY_FLAKES.map(([x, y], i) => (
        <DressMove key={`${x}-${y}`} move="drip" pivot={[x, y]} delay={i * 0.65} period={4.6}>
          <path d={snowflakePath(x, y, 3.8)} fill="none" stroke={PALETTE.white.base} strokeWidth={1.2} strokeLinecap="round" />
        </DressMove>
      ))}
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

/*
 * Drawings in card space (100 wide, 120 tall: % across, 1.2 × % down),
 * traced against the photo's jaw, ears and eyes; `tileViewBox` crops a picker
 * tile to the drawing.
 */

/** Mutton chops: bushy dark-brown sideburns tapering up into the hair down the cheeks to the jaw, joined by a mustache, chin bare. */
const muttonChops = {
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

/** Chin-strap (Lincoln): a thin dark line along the jaw from sideburn to sideburn, no mustache. */
const chinStrap = {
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

export const BEARD_ART: Record<AccessoryIdIn<'beard'>, FaceDrawing> = {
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
  'rudolph-nose': rudolphNose,
  'tinsel-beard': tinselBeard,
  'snowman-face': snowmanFace,
}
