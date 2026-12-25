import { useId, type ReactNode, type SVGProps } from 'react'
import { DressMove, type DressMoveProps } from '@/components/illustration/DressMove'

/*
 * The site's hand-drawn illustration style ("ink"), shared by every inline
 * SVG drawn in it (Disco mode's aliens first). In words: thick, slightly
 * wobbly ink outlines; cel shading (one flat shadow tone per color) with
 * cross-hatching in the shadow; and a paper/marker grain across the fills.
 * No motion lines: they read as strobing. Spec: docs/specs/star-controls.md,
 * "Illustration style".
 *
 * <InkDefs /> is mounted once for the whole site (app/layout.tsx): the
 * filters and patterns are referenced by id from each drawing, never
 * redefined.
 */

/**
 * Ink colors and line weights. Weights are in the drawing's own user units,
 * so give a drawing a viewBox close to its display size.
 */
export const INK = {
  color: '#1a1424',
  /** Inside an open mouth. */
  cavity: '#3a1020',
  /** Silhouettes. */
  outline: 2.2,
  /** Small shapes and features: horns, fists, smiles, lids. */
  medium: 1.7,
  /** Fine inner lines: eye rims, fingers. */
  detail: 1.3,
  /** Pure white highlights: glints, sparkles, a bulb's hot core. */
  glint: '#ffffff',
} as const

/** A cel-shaded color: the flat base and its one shadow tone. */
export interface Paint {
  base: string
  shade: string
}

/** The illustration palette: bright marker colors, each with its shadow tone. */
export const PALETTE = {
  lime: { base: '#a8e03a', shade: '#6b9e1c' },
  sky: { base: '#8fd3f4', shade: '#4f9fcc' },
  orange: { base: '#ff8a24', shade: '#cf5f0c' },
  magenta: { base: '#d93ba6', shade: '#99237a' },
  blue: { base: '#4b8df0', shade: '#2c5fb8' },
  peach: { base: '#ffb48a', shade: '#e08a5f' },
  pink: { base: '#ffa6c1', shade: '#e2728f' },
  steel: { base: '#c6cfdb', shade: '#7f8b9d' },
  bone: { base: '#f4ecdc', shade: '#cdbf9f' },
  white: { base: '#fffdf7', shade: '#ddd6c6' },
  red: { base: '#ef4a43', shade: '#a8261f' },
  green: { base: '#3fb760', shade: '#22793a' },
  gold: { base: '#ffd23f', shade: '#c99a12' },
  wood: { base: '#a8703f', shade: '#6f4422' },
  /** Dark brown hair, matched to the profile photo (beards that blend into stubble). */
  walnut: { base: '#6b4527', shade: '#45291a' },
  coal: { base: '#433d52', shade: '#24202e' },
} as const satisfies Record<string, Paint>

/** The shared filter and pattern ids (in <InkDefs />), for drawings that fill with the hatch or grain directly. */
export const INK_IDS = {
  wobble: 'ink-wobble',
  sticker: 'ink-sticker',
  grain: 'ink-grain',
  paper: 'ink-paper',
  /** The grain in pale speckles, for dark fills (vinyl, gunmetal) where dark speckles vanish. */
  grainLight: 'ink-grain-light',
  paperLight: 'ink-paper-light',
  hatch: 'ink-hatch',
} as const
const IDS = INK_IDS

/** An SVG paint or filter reference to an element id. */
export const svgUrl = (id: string) => `url(#${id})`
const url = svgUrl

/** The hand-drawn wobble: apply to a whole drawing (one group), not to each part. */
export const INK_WOBBLE = url(IDS.wobble)

/**
 * The wobble plus a thin paper-white rim around the whole drawing, like a
 * sticker: for drawings on a dark background, where the dark ink outline
 * would vanish. Same single filter pass per drawing.
 */
export const INK_STICKER = url(IDS.sticker)

/**
 * The shared filters and patterns, in a zero-size SVG (not display: none,
 * which some browsers treat as "no defs"). Mounted once, site-wide, by
 * app/layout.tsx; they cost nothing until a drawing references them. The
 * wobble's region is 10% of the drawing's box on each side: enough for
 * drawings 40 units and up (it displaces about a unit, plus half a stroke).
 */
export function InkDefs() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', overflow: 'hidden' }}>
      <defs>
        <filter id={IDS.wobble} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={IDS.sticker} x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="drawn" />
          <feMorphology in="drawn" operator="dilate" radius="1.2" result="grown" />
          <feFlood floodColor={PALETTE.white.base} floodOpacity="0.85" />
          <feComposite in2="grown" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="rim" />
            <feMergeNode in="drawn" />
          </feMerge>
        </filter>
        {/* Sparse dark speckles and soft streaks, like marker on paper. */}
        <filter id={IDS.grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.25" numOctaves="2" seed="11" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.14  1.3 0 0 0 -0.62" />
        </filter>
        <pattern id={IDS.paper} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" filter={url(IDS.grain)} />
        </pattern>
        <filter id={IDS.grainLight} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.25" numOctaves="2" seed="11" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.94  1 0 0 0 -0.55" />
        </filter>
        <pattern id={IDS.paperLight} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" filter={url(IDS.grainLight)} />
        </pattern>
        {/* Cross-hatching: two sets of lines, 4 units apart. */}
        <pattern id={IDS.hatch} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <path d="M0.5 0 V4 M0 3.5 H4" stroke={INK.color} strokeWidth="1" strokeOpacity="0.6" />
        </pattern>
      </defs>
    </svg>
  )
}

/** A closed ellipse as a path, for InkShape. */
export const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`

/** A rounded rectangle as a path, centered on (cx, cy). */
export const roundRectPath = (cx: number, cy: number, w: number, h: number, r: number) => {
  const x = cx - w / 2
  const y = cy - h / 2
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

/** A star with `points` tips, outer radius `R`, inner radius `r`, one tip straight up. */
export const starPath = (cx: number, cy: number, R: number, r: number, points = 5) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 === 0 ? R : r
    const angle = (Math.PI * i) / points - Math.PI / 2
    return `${i === 0 ? 'M' : 'L'}${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`
  }).join(' ') + ' Z'

/**
 * A filled shape in the style: the shadow tone underneath with hatching,
 * the base color offset toward the light (up and left) so a crescent of
 * hatched shadow shows on the far side, any detail inside, the paper grain
 * on top, and an ink outline.
 */
export function InkShape({
  d,
  paint,
  light = [-3, -3],
  weight = INK.outline,
  children,
}: {
  d: string
  paint: Paint
  /** How far the lit part sits from the shape (sets the shadow crescent's width). */
  light?: readonly [number, number]
  weight?: number
  children?: ReactNode
}) {
  const clip = useId()
  return (
    <>
      <clipPath id={clip}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={paint.shade} />
      <g clipPath={url(clip)}>
        <path d={d} fill={url(IDS.hatch)} />
        <path d={d} fill={paint.base} transform={`translate(${light[0]} ${light[1]})`} />
        {children}
        <path d={d} fill={url(IDS.paper)} />
      </g>
      <path d={d} fill="none" stroke={INK.color} strokeWidth={weight} strokeLinejoin="round" />
    </>
  )
}

/**
 * A still shadow crescent laid over a moving or unfiltered surface (the
 * mirror ball's facets, a spinning platter, the moon): the shade at partial
 * opacity, then the same path cross-hatched. `d` is two offset shapes,
 * filled even-odd.
 */
export function InkStillShade({ d, color, opacity }: { d: string; color: string; opacity: number }) {
  return (
    <>
      <path d={d} fillRule="evenodd" fill={color} fillOpacity={opacity} />
      <path d={d} fillRule="evenodd" fill={url(IDS.hatch)} />
    </>
  )
}

/** A colored stroke (an arm, a stalk) with an ink edge on both sides. */
export function InkStroke({ d, color, width }: { d: string; color: string; width: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK.color} strokeWidth={width + 2 * INK.detail} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/**
 * A part too small to show hatching (a bell, a button nose, a bulb): a flat
 * fill with a thin ink rim. Only the paint's base is used, so a lone color
 * can pass as `{ base }`; other path props (a class, a style) pass through.
 */
export function InkFlat({ d, paint, ...rest }: { d: string; paint: Pick<Paint, 'base'> } & Omit<SVGProps<SVGPathElement>, 'd' | 'fill'>) {
  return <path d={d} fill={paint.base} stroke={INK.color} strokeWidth={INK.detail} strokeLinejoin="round" {...rest} />
}

/** A plain ink line (a mouth, a lid, a knuckle). */
export function InkLine({ d, width = INK.detail }: { d: string; width?: number }) {
  return <path d={d} fill="none" stroke={INK.color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

/** A four-point sparkle at (cx, cy): the glint on glass, ice or an ornament. */
export const sparklePath = (cx: number, cy: number, r: number) => {
  const k = r * 0.22
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`
}

/** A white four-point sparkle: no ink rim, it's light. */
export function Sparkle({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <path d={sparklePath(cx, cy, r)} fill={PALETTE.white.base} />
}

/** A lit bulb's or nose's light: a soft bloom in its color, and a bright white core up and left, where the light is. */
export function Glow({ cx, cy, rx, ry, color, opacity }: { cx: number; cy: number; rx: number; ry: number; color: string; opacity: number }) {
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} fillOpacity={opacity} />
      <ellipse cx={cx - rx * 0.13} cy={cy - ry * 0.15} rx={rx * 0.18} ry={ry * 0.22} fill={PALETTE.white.base} />
    </>
  )
}

/** A small string-light bulb: its socket at (x, y), the glass hanging below it, or standing above it (`up`). */
interface BulbProps {
  x: number
  y: number
  paint: Paint
  up?: boolean
  /** Size against the full bulb (glass 4.8 by 6.8); the ink line keeps its weight. */
  scale?: number
}

/** The bulb itself; its light is BulbGlow, in the drawing's moving layer. */
export function Bulb({ x, y, paint, up = false, scale = 1 }: BulbProps) {
  const hang = up ? -scale : scale
  const half = 1.4 * scale
  return (
    <>
      <InkShape d={ellipsePath(x, y + 4.2 * hang, 2.4 * scale, 3.4 * scale)} paint={paint} light={[-0.5, -0.6]} weight={INK.detail} />
      <InkFlat d={`M${x - half} ${y + 1.4 * hang} H${x + half} V${y} H${x - half} Z`} paint={PALETTE.coal} />
    </>
  )
}

/** A Bulb's light, twinkling: `delay` and `period` (seconds) set its place in a chase along the string. */
export function BulbGlow({ x, y, paint, up = false, scale = 1, delay, period }: BulbProps & { delay: number; period: number }) {
  return (
    <DressMove move="twinkle" delay={delay} period={period}>
      <Glow cx={x} cy={y + 4.4 * (up ? -scale : scale)} rx={4.6 * scale} ry={5.4 * scale} color={paint.base} opacity={0.35} />
    </DressMove>
  )
}

/**
 * A drawing's layers: everything still under the one wobble filter, then the
 * parts that move (components/illustration/DressMove.tsx) on top, outside it,
 * so their motion never re-filters the drawing. `move` moves the whole
 * drawing instead (a mustache's twitch, heart glasses beating): for a move
 * that is brief and then rests, since the filter re-runs while it plays.
 */
export function InkLayers({ children, moving, move }: { children: ReactNode; moving?: ReactNode; move?: DressMoveProps }) {
  const inked = <g filter={INK_WOBBLE}>{children}</g>
  return (
    <>
      {move ? <DressMove {...move}>{inked}</DressMove> : inked}
      {moving}
    </>
  )
}

/**
 * A drawing's SVG shell: decorative (hidden from assistive tech, never focused) with the
 * ink wobble on everything inside. `overflow="visible"` lets parts poke past the viewBox.
 */
export function InkSvg({
  viewBox,
  overflow,
  className = '',
  children,
  moving,
}: {
  viewBox: string
  overflow?: 'visible'
  className?: string
  children: ReactNode
  /** Parts that move: drawn on top, outside the wobble (InkLayers). */
  moving?: ReactNode
}) {
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true" focusable="false" overflow={overflow}>
      <InkLayers moving={moving}>{children}</InkLayers>
    </svg>
  )
}
