'use client'

import { useId, useState, type AnimationEvent, type ComponentType, type CSSProperties } from 'react'
import { INK, INK_STICKER, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath, svgUrl, type Paint } from '@/components/illustration/ink'

/* The DJ stand's dancing crew, shared by every season (the Aliens, the
   winter friends): the parts characters are built from (limbs that turn on
   their joints, googly eyes, open mouths) and the dancer that runs a
   character's routine. Classes are .dj-crew* (the row .dj-crew, a character
   .dj-crew-member, its parts .dj-crew-dancer/-arm/-leg/-stalks); layout and
   the shared moves are in app/stand-crew.css. */

/** How long each character dances one move before the next, in seconds. */
const MOVE_S = 4
/** Loops of a move that fill about MOVE_S. */
const loopsOf = (beat: number) => Math.max(1, Math.round(MOVE_S / beat))

/** A limb path's points, control points included ("M25 45 Q15 40 10 47" → [[25, 45], [15, 40], [10, 47]]). */
const pointsOf = (path: string) => {
  const n = path.trim().split(/[\sMLQC]+/).filter(Boolean).map(Number)
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as const)
}

/** A three-fingered hand at (x, y), its fingers fanning out along `angle` (radians). */
function Hand({ x, y, angle, paint }: { x: number; y: number; angle: number; paint: Paint }) {
  const fingers = [-0.7, 0, 0.7].map((spread) => {
    const a = angle + spread
    return `M${x} ${y} l${(3.4 * Math.cos(a)).toFixed(2)} ${(3.4 * Math.sin(a)).toFixed(2)}`
  })
  return (
    <>
      {fingers.map((d) => (
        <InkStroke key={d} d={d} color={paint.base} width={1.7} />
      ))}
      <InkFlat d={ellipsePath(x, y, 2.4, 2.4)} paint={paint} />
    </>
  )
}

/** How far a foot points out past its ankle, away from the body. */
const TOE_OUT = 1.5

/** A fist at (x, y): a round knuckle ball with two knuckle lines. */
function Fist({ x, y, paint }: { x: number; y: number; paint: Paint }) {
  return (
    <>
      <InkShape d={ellipsePath(x, y, 4.4, 4)} paint={paint} light={[-1, -1]} weight={INK.medium} />
      <InkLine d={`M${x - 2} ${y - 1.2} q1 1 2 0 q1 -1 2 0`} />
    </>
  )
}

/**
 * An arm or leg that turns on its first point (the joint, set as the
 * transform origin) and ends in a hand, a fist or a foot.
 */
export function Limb({
  d,
  paint,
  end,
  width = 3.4,
  className,
}: {
  d: string
  paint: Paint
  end: 'hand' | 'fist' | 'foot'
  width?: number
  className: string
}) {
  const points = pointsOf(d)
  const [jx, jy] = points[0]
  const [px, py] = points[points.length - 2]
  const [x, y] = points[points.length - 1]
  return (
    <g className={className} style={{ transformOrigin: `${jx}px ${jy}px` }}>
      <InkStroke d={d} color={paint.base} width={width} />
      {end === 'hand' && <Hand x={x} y={y} angle={Math.atan2(y - py, x - px)} paint={paint} />}
      {end === 'fist' && <Fist x={x} y={y} paint={paint} />}
      {end === 'foot' && <InkShape d={ellipsePath(x + Math.sign(x - jx || x - px) * TOE_OUT, y + 2, 4.6, 2.5)} paint={paint} light={[-0.8, -0.8]} />}
    </g>
  )
}

/** A googly eye: white with an ink rim, a pupil looking toward `look` and a catchlight. */
export function Eye({ cx, cy, r, look = [0.4, 0.4] }: { cx: number; cy: number; r: number; look?: readonly [number, number] }) {
  return (
    <>
      <InkFlat d={ellipsePath(cx, cy, r, r)} paint={PALETTE.white} />
      <circle cx={cx + look[0] * r} cy={cy + look[1] * r} r={r * 0.46} fill={INK.color} />
      <circle cx={cx + look[0] * r + r * 0.2} cy={cy + look[1] * r - r * 0.2} r={r * 0.14} fill={PALETTE.white.base} />
    </>
  )
}

/** An open mouth: dark inside, a tongue, an ink rim. */
export function Mouth({ d, tongue }: { d: string; tongue: readonly [number, number, number] }) {
  const [cx, cy, r] = tongue
  const clip = useId()
  return (
    <>
      <clipPath id={clip}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={INK.cavity} />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.6} fill={PALETTE.pink.base} clipPath={svgUrl(clip)} />
      <path d={d} fill="none" stroke={INK.color} strokeWidth={INK.detail} strokeLinejoin="round" />
    </>
  )
}

/**
 * One character in a stand crew: its drawing (a 60 × 84 viewBox, feet on
 * y 76–80) and its routine. Each character dances its own routine (moves
 * that suit its body); every move starts and ends in the rest pose, so it
 * can switch at the end of any loop without a jump. `beat`: one loop, in
 * seconds (--beat). Moves are CSS rules on [data-move] (app/stand-crew.css,
 * app/winter.css).
 */
export interface CrewMember {
  id: string
  Art: ComponentType
  routine: readonly { id: string; beat: number }[]
}

/** Stagger between neighbors popping up on the stand. */
const RISE_STAGGER_S = 0.13

/**
 * One crew member: its drawing (wobbled as a whole by the ink filter) in a
 * dancer group that is the routine's clock. Under reduced motion no move is
 * defined (app/stand-crew.css), so it stands in the rest pose and never switches.
 */
function Dancer({ crew, index }: { crew: CrewMember; index: number }) {
  const [step, setStep] = useState({ move: index % crew.routine.length, loop: 0 })
  const move = crew.routine[step.move]

  // The dancer group's own loop is the clock (its children's events bubble up too).
  const onIteration = (event: AnimationEvent<SVGGElement>) => {
    if (event.target !== event.currentTarget) return
    setStep(({ move: m, loop }) =>
      loop + 1 < loopsOf(crew.routine[m].beat) ? { move: m, loop: loop + 1 } : { move: (m + 1) % crew.routine.length, loop: 0 },
    )
  }

  const style = { '--beat': `${move.beat}s`, animationDelay: `${-index * RISE_STAGGER_S}s` } as CSSProperties
  return (
    <svg viewBox="0 0 60 84" className="dj-crew-member" data-crew={crew.id} data-move={move.id} style={style}>
      {/* A soft shadow on the stand, so the crew stands on something. */}
      <ellipse cx="30" cy="80.5" rx="14" ry="2.4" fill={INK.color} fillOpacity="0.45" />
      {/* Keyed by move: a switch restarts every part's animation together, in phase. */}
      <g key={move.id} className="dj-crew-dancer" onAnimationIteration={onIteration}>
        {/* A paper-white rim, so the ink outline reads on the dark page. */}
        <g filter={INK_STICKER}>
          <crew.Art />
        </g>
      </g>
    </svg>
  )
}

/** A season's characters dancing along the DJ stand's top edge (the Aliens, the winter friends). */
export function StandCrew({ crew }: { crew: readonly CrewMember[] }) {
  return (
    <div className="dj-crew" aria-hidden="true">
      {crew.map((member, i) => (
        <Dancer key={member.id} crew={member} index={i} />
      ))}
    </div>
  )
}
