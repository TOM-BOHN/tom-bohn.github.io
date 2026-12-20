import { Glow, INK, InkFlat, InkLine, InkShape, InkStroke, PALETTE, Sparkle, ellipsePath, roundRectPath, starPath } from '@/components/illustration/ink'
import { DressMove } from '@/components/illustration/DressMove'
import { FramePair, Lens, LensPair, lensPair, snowflakePath, type FaceDrawing } from './shared'
import type { AccessoryIdIn } from '@/lib/photoAccessoryModel'

/* The Eyewear row, centered on the eye line (FACE_ART_PLACEMENT); the eye patch is traced in card space. */

/** A glint that turns up on each lens in turn (x, y of the left lens's; the right is 50 over). */
function LensGlints({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return (
    <>
      {[x, x + 50].map((cx, side) => (
        <DressMove key={cx} move="glint" pivot={[cx, y]} delay={side * 1.6} small>
          <Sparkle cx={cx} cy={y} r={r} />
        </DressMove>
      ))}
    </>
  )
}

const GLASSES_LENS = lensPair((cx) => roundRectPath(cx, 18, 32, 24, 8))
const GLASSES_GLINT = (dx: number) => `M${14 + dx} 13 Q${16 + dx} 9 ${21 + dx} 9`

/** Round-cornered frames over both eyes, with their temples and bridge (`temple` darker where wanted). */
function GlassesFrames({ color, temple = color }: { color: string; temple?: string }) {
  return (
    <>
      <InkStroke d="M9 13 L1 11 M91 13 L99 11" color={temple} width={2.4} />
      <InkStroke d="M41 15 Q50 9 59 15" color={temple} width={2.2} />
      <FramePair lens={GLASSES_LENS} color={color} width={3.2} />
    </>
  )
}

/** Round-cornered red frames over both eyes. */
const glasses = {
  viewBox: '0 0 100 36',
  Glass: () => <LensPair lens={GLASSES_LENS} glint={GLASSES_GLINT} />,
  Ink: () => <GlassesFrames color={PALETTE.red.base} />,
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
  Moving: () => <LensGlints x={36} y={21} r={3} />,
}

/** Monocle on the left eye (viewer's side): gold rim, lens, a chain swinging down the cheek. */
const monocle = {
  viewBox: '0 0 40 40',
  Glass: () => <Lens d={ellipsePath(20, 20, 13, 13)} glint="M12 15 Q14 10 19 9" />,
  Ink: () => (
    <>
      <InkStroke d={ellipsePath(20, 20, 13, 13)} color={PALETTE.gold.base} width={2.6} />
    </>
  ),
  // The chain swings from the rim (drawn over it: it meets the rim's outside edge).
  Moving: () => (
    <DressMove move="swing" pivot={[9, 29]} period={6}>
      <InkStroke d="M9 29 C1 50 -6 82 -3 114" color={PALETTE.gold.base} width={1.2} />
    </DressMove>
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
  Moving: () => <LensGlints x={28} y={25} r={2.4} />,
}

const SNOWFLAKE_LENS = lensPair((cx) => ellipsePath(cx, 21, 14, 13))

/** Snowflake glasses: round icy-blue frames, a snowflake turning on each outer corner. */
const snowflakeGlasses = {
  viewBox: '0 0 100 40',
  Glass: () => (
    <>
      <LensPair lens={SNOWFLAKE_LENS} glint={(dx) => `M${15 + dx} 16 Q${17 + dx} 12 ${22 + dx} 11`} />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M11 18 L1 15 M89 18 L99 15" color={PALETTE.sky.shade} width={2.4} />
      <InkStroke d="M39 19 Q50 13 61 19" color={PALETTE.sky.shade} width={2.2} />
      <FramePair lens={SNOWFLAKE_LENS} color={PALETTE.sky.base} width={3.4} />
    </>
  ),
  // A snowflake on each outer corner, turning slowly.
  Moving: () => (
    <>
      {[10, 90].map((x, side) => (
        <DressMove key={x} move="spin" pivot={[x, 7]} delay={side * 5} period={12}>
          <InkStroke d={snowflakePath(x, 7, 7)} color={PALETTE.white.base} width={1.6} />
        </DressMove>
      ))}
    </>
  ),
}

const LIGHT_LENS = lensPair((cx) => roundRectPath(cx, 20, 30, 22, 9))
const BULB_PAINTS = [PALETTE.red, PALETTE.gold, PALETTE.blue, PALETTE.green, PALETTE.magenta]

/** Seconds for the light to run once round a lens. */
const BULB_CHASE_S = 1.8

/**
 * The bulbs on the light glasses: on each lens three on top, two below and one
 * on the outer side, each socket on the frame (x, y) and turned to point out.
 * `delay` sets the chase: the light runs clockwise round each lens.
 */
const LIGHT_BULBS = [25, 75].flatMap((cx, side) =>
  [
    [cx - 9, 9, 0],
    [cx, 9, 0],
    [cx + 9, 9, 0],
    [cx - 7, 31, 180],
    [cx + 7, 31, 180],
    [side ? cx + 15 : cx - 15, 20, side ? 90 : -90],
  ].map(([x, y, turn], i) => {
    const around = (Math.atan2(y - 20, x - cx) / (2 * Math.PI) + 1) % 1
    return { key: `${cx}-${i}`, x, y, transform: `rotate(${turn} ${x} ${y})`, paint: BULB_PAINTS[(i + side * 2) % BULB_PAINTS.length], delay: around * BULB_CHASE_S }
  }),
)

/** Christmas-light glasses: a green wire frame strung with colored bulbs, like the header's lights. */
const lightGlasses = {
  viewBox: '0 0 100 40',
  Glass: () => (
    <>
      <LensPair lens={LIGHT_LENS} glint={(dx) => `M${15 + dx} 15 Q${17 + dx} 11 ${22 + dx} 11`} />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M10 17 L1 14 M90 17 L99 14" color={PALETTE.green.shade} width={2.2} />
      <InkStroke d="M40 18 Q50 12 60 18" color={PALETTE.green.shade} width={2} />
      <FramePair lens={LIGHT_LENS} color={PALETTE.green.shade} width={2.6} />
      {LIGHT_BULBS.map(({ key, x, y, transform, paint }) => (
        <g key={key} transform={transform}>
          <InkShape d={ellipsePath(x, y - 4.2, 2.4, 3.4)} paint={paint} light={[-0.5, -0.6]} weight={INK.detail} />
          <InkFlat d={`M${x - 1.4} ${y - 1.4} H${x + 1.4} V${y} H${x - 1.4} Z`} paint={PALETTE.coal} />
        </g>
      ))}
    </>
  ),
  // Each bulb's light: a soft bloom and a bright core, chasing round the lens.
  Moving: () => (
    <>
      {LIGHT_BULBS.map(({ key, x, y, transform, paint, delay }) => (
        <g key={key} transform={transform}>
          <DressMove move="twinkle" delay={delay} period={BULB_CHASE_S}>
            <Glow cx={x} cy={y - 4.4} rx={4.6} ry={5.4} color={paint.base} opacity={0.35} />
          </DressMove>
        </g>
      ))}
    </>
  ),
}

const CANDY_LENS = lensPair((cx) => ellipsePath(cx, 20, 13, 13))

/** A peppermint's six red swirls round (cx, cy), out to radius r. */
const peppermintSwirl = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const at = (deg: number, rr: number) => {
      const a = (deg * Math.PI) / 180
      return `${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`
    }
    const a = i * 60
    return `M${cx} ${cy} Q${at(a - 30, r * 0.6)} ${at(a, r)} A${r} ${r} 0 0 1 ${at(a + 28, r)} Q${at(a - 2, r * 0.6)} ${cx} ${cy} Z`
  }).join(' ')

/** Peppermint glasses: each lens a peppermint candy (its swirl turns slowly), in red-and-white frames. */
const peppermintGlasses = {
  viewBox: '0 0 100 40',
  // The candy under the frames: white, with the swirl turning under a still shine (outside the wobble, like glass).
  Glass: () => (
    <>
      {[CANDY_LENS.left, CANDY_LENS.right].map((d, side) => (
        <g key={side}>
          <path d={d} fill={PALETTE.white.base} />
          <DressMove move="spin" pivot={[25 + side * 50, 20]} delay={side * 4}>
            <path d={peppermintSwirl(25 + side * 50, 20, 13)} fill={PALETTE.red.base} />
          </DressMove>
        </g>
      ))}
      <path d="M16 15 Q18 10 23 9 M66 15 Q68 10 73 9" fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" strokeOpacity={0.9} />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M12 17 L1 14 M88 17 L99 14" color={PALETTE.white.base} width={2.4} />
      <InkStroke d="M38 18 Q50 12 62 18" color={PALETTE.red.base} width={2.2} />
      <FramePair lens={CANDY_LENS} color={PALETTE.red.base} width={2.6} />
    </>
  ),
}

const ORNAMENT_LENS = lensPair((cx) => ellipsePath(cx, 21, 12, 12))
const ORNAMENT_TINTS = [PALETTE.red, PALETTE.green]

/** Ornament glasses: each lens a glass bauble (red, green) with a gold cap and hook. */
const ornamentGlasses = {
  viewBox: '0 0 100 40',
  Glass: () => (
    <>
      {[ORNAMENT_LENS.left, ORNAMENT_LENS.right].map((d, i) => (
        <path key={i} d={d} fill={ORNAMENT_TINTS[i].base} fillOpacity={0.4} />
      ))}
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M13 18 L1 15 M87 18 L99 15" color={PALETTE.gold.base} width={1.8} />
      <InkStroke d="M37 20 Q50 14 63 20" color={PALETTE.gold.base} width={2} />
      <InkStroke d={ORNAMENT_LENS.left} color={ORNAMENT_TINTS[0].shade} width={2.6} />
      <InkStroke d={ORNAMENT_LENS.right} color={ORNAMENT_TINTS[1].shade} width={2.6} />
      {[25, 75].map((cx) => (
        <g key={cx}>
          <InkLine d={ellipsePath(cx, 3.2, 1.8, 1.8)} />
          <InkFlat d={`M${cx - 4} 5 H${cx + 4} V9.6 H${cx - 4} Z`} paint={PALETTE.gold} />
        </g>
      ))}
    </>
  ),
  Moving: () => <LensGlints x={20} y={16} r={2.8} />,
}

/** Frost ferns growing in from a lens's bottom-left and top-right corners (lens centered at cx, 18). */
const frostFerns = (cx: number) => {
  const fern = (x: number, y: number, dx: number, dy: number) =>
    `M${x} ${y} Q${x + dx * 5} ${y + dy * 2} ${x + dx * 9} ${y + dy * 6} ` +
    `M${x + dx * 3} ${y + dy * 0.8} l${dx * 1} ${dy * 3} M${x + dx * 5.5} ${y + dy * 2.2} l${dx * -1.6} ${dy * 2.4} M${x + dx * 7} ${y + dy * 3.6} l${dx * 2.4} ${dy * 0.4}`
  return `${fern(cx - 15, 28, 1, -1)} ${fern(cx + 15, 8, -1, 1)}`
}

/** Frosted glasses: icy frames, lenses misted white, with frost ferns that creep in and clear. */
const frostedGlasses = {
  viewBox: '0 0 100 36',
  Glass: () => (
    <>
      <LensPair lens={GLASSES_LENS} glint={GLASSES_GLINT} />
      <path d={`${GLASSES_LENS.left} ${GLASSES_LENS.right}`} fill={PALETTE.white.base} fillOpacity={0.3} />
    </>
  ),
  Ink: () => <GlassesFrames color={PALETTE.sky.base} temple={PALETTE.sky.shade} />,
  Moving: () => (
    <DressMove move="twinkle" period={5}>
      <path d={`${frostFerns(25)} ${frostFerns(75)}`} fill="none" stroke={PALETTE.white.base} strokeWidth={1.2} strokeLinecap="round" />
    </DressMove>
  ),
}

const DISGUISE_LENS = lensPair((cx) => roundRectPath(cx, 20, 30, 22, 10))

/** Disguise glasses: black frames with bushy brows, a big pink nose and a mustache built in. */
const disguise = {
  viewBox: '0 0 100 80',
  Glass: () => (
    <>
      <LensPair lens={DISGUISE_LENS} glint={(dx) => `M${15 + dx} 15 Q${17 + dx} 11 ${22 + dx} 11`} />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M10 15 L2 13 M90 15 L98 13" color={PALETTE.coal.base} width={2.4} />
      <FramePair lens={DISGUISE_LENS} color={PALETTE.coal.base} width={3.2} />
      <InkShape d="M43 16 C41 32 35 44 37 53 C39 62 61 62 63 53 C65 44 59 32 57 16 Z" paint={PALETTE.pink} light={[-2, -2]} />
      <InkShape d="M30 62 C38 54 46 56 50 58 C54 56 62 54 70 62 C64 70 56 68 50 66 C44 68 36 70 30 62 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
    </>
  ),
  // The bushy brows, raised now and then (the classic waggle).
  Moving: () => (
    <DressMove move="bob" period={3.4}>
      <InkShape d="M8 9 C12 0 34 -2 44 5 C36 7 22 6 10 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M92 9 C88 0 66 -2 56 5 C64 7 78 6 90 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
    </DressMove>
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
      <FramePair lens={GLASSES_LENS} color={PALETTE.white.base} width={4} />
    </>
  ),
}

/** A heart, point down, centered on (cx, cy), about 2s wide. */
const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy} ${cx - s * 0.9} ${cy - s} ${cx} ${cy - s * 0.4} ` +
  `C${cx + s * 0.9} ${cy - s} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.9} Z`

/** Heart sunglasses: red heart frames round dark lenses, beating now and then. */
const heartShades = {
  viewBox: '0 0 100 40',
  move: { move: 'beat', pivot: [50, 20] } as const,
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
  tileViewBox: '28 30 54 36',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M23 40 C36 40 47 43 54 47 M67.5 53 C71 55 74 57 77 59" color={PALETTE.coal.base} width={1.4} />
      <InkShape d={ellipsePath(60.5, 50, 8.5, 6.8)} paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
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
  Moving: () => <LensGlints x={31} y={21} r={2.4} />,
}

export const EYEWEAR_ART: Record<AccessoryIdIn<'eyewear'>, FaceDrawing> = {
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
  'peppermint-glasses': peppermintGlasses,
  'ornament-glasses': ornamentGlasses,
  'frosted-glasses': frostedGlasses,
}
