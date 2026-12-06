'use client'

import { useEffect, useState, type AnimationEvent, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { INK, INK_STICKER, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import { flockStyle, type FlyerProps } from './party'
import { Eye, Limb, Mouth, StandCrew, type CrewMember } from './StandCrew'
import { between, type Range } from './random'

/* The Aliens party light, drawn in the site's ink style
   (components/illustration/ink.tsx): four characters dancing on the DJ
   stand's top edge (StandAliens) — the Noodle, the Cyclops, the Blob and the
   Horned one — and now and then a sleepy space alien in a bubble helmet
   floating across the sky (SpaceAlien, in the party-lights layer).
   Decorative and hidden from assistive tech. Moves: app/aliens.css. */

/** The Noodle: a lime bean on noodle legs, eyes on stalks, a huge grin. Bends and kicks. */
function Noodle() {
  const p = PALETTE.lime
  return (
    <>
      <Limb d="M27 66 Q22 72 21 76" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M33 66 Q37 72 38 76" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M25 45 Q15 40 10 47" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M37 44 Q47 37 52 43" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      <g className="dj-alien-stalks" style={{ transformOrigin: '31px 33px' }}>
        <InkStroke d="M28 33 Q24 25 23 18" color={p.base} width={2.4} />
        <InkStroke d="M34 33 Q38 24 40 17" color={p.base} width={2.4} />
        <Eye cx={23} cy={15} r={4.6} />
        <Eye cx={40} cy={14} r={4.6} look={[-0.4, 0.4]} />
      </g>
      <InkShape d="M22 62 C17 50 21 33 30 31 C39 29 42 40 39 53 C37 62 35 70 29 70 C25 70 23 67 22 62 Z" paint={p} />
      <Mouth d="M24.5 40.5 Q32 54 39 39.5 Q32 43.5 24.5 40.5 Z" tongue={[32, 47.6, 3]} />
    </>
  )
}

/** The Cyclops: an orange box with one big eye, flexing. Flexes and bounces. */
function Cyclops() {
  const p = PALETTE.orange
  return (
    <>
      <Limb d="M25 67 L24 76" paint={p} end="foot" width={4} className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M35 67 L36 76" paint={p} end="foot" width={4} className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M17 50 L9 48 L8 39" paint={p} end="fist" width={4} className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M43 50 L51 48 L52 39" paint={p} end="fist" width={4} className="dj-alien-arm dj-alien-arm-right" />
      {/* The box's top face (lit) and side face (in shadow), then its front. */}
      <InkShape d="M18 34 L23 30 L47 30 L42 34 Z" paint={{ base: p.base, shade: p.base }} light={[0, 0]} />
      <InkShape d="M42 34 L47 30 L49.5 63 L45 68 Z" paint={{ base: p.shade, shade: p.shade }} light={[0, 0]} />
      <InkShape d="M18 34 L42 34 L45 68 L15 68 Z" paint={p} light={[-2.4, -1]} />
      <Eye cx={30} cy={47} r={8.5} look={[0.18, 0.12]} />
      <InkLine d="M23 59 Q30 64.5 37 59" width={INK.medium} />
    </>
  )
}

/** The Blob: a round light-blue blob with three eyes, fangs, a peach belly and four arms. Waves and shimmies. */
function Blob() {
  const p = PALETTE.sky
  return (
    <>
      <Limb d="M24 66 L23 75.5" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M36 66 L37 75.5" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M15 40 Q7 36 5 28" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M15 52 Q7 55 5 61" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-left-low" />
      <Limb d="M45 40 Q53 36 55 28" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      <Limb d="M45 52 Q53 55 55 61" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-right-low" />
      <InkShape d="M30 22 C41 22 47 32 47 44 C47 58 41 69 30 69 C19 69 13 58 13 45 C13 32 19 22 30 22 Z" paint={p}>
        <ellipse cx="33" cy="61" rx="7" ry="5.5" fill={PALETTE.peach.base} stroke={INK.color} strokeWidth={INK.detail} />
      </InkShape>
      <Eye cx={27} cy={37} r={6.8} look={[0.25, 0.15]} />
      <Eye cx={32} cy={26.5} r={2.6} />
      <Eye cx={39.5} cy={40} r={3} />
      <InkLine d="M19 50 Q31 58 42 49" width={INK.medium} />
      <path d="M22.4 52 l2 4.5 l2 -3.8 Z M34.6 52.5 l2 3.8 l2 -4.5 Z" fill={PALETTE.white.base} stroke={INK.color} strokeWidth="0.9" strokeLinejoin="round" />
    </>
  )
}

/** The Horned one: a magenta pear with little horns and a belly button. Sways and waves. */
function Horned() {
  const p = PALETTE.magenta
  const horn = PALETTE.bone
  return (
    <>
      <Limb d="M25 70 L24 75" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M35 70 L36 75" paint={p} end="foot" className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M16 49 Q8 47 5 40" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M44 49 Q52 47 55 40" paint={p} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      <InkShape d="M22 29 L17.5 17 L27.5 25.5 Z" paint={horn} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M38 29 L42.5 17 L32.5 25.5 Z" paint={horn} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M30 24 C39 24 43 32 43 42 C49 50 49 66 40 71 L20 71 C11 66 11 50 17 42 C17 32 21 24 30 24 Z" paint={p} />
      <Eye cx={25.5} cy={35} r={3} />
      <Eye cx={34.5} cy={35} r={3} />
      <Mouth d="M24 42.5 Q30 50 36 42.5 Z" tongue={[30, 46, 2]} />
      <InkLine d="M28.2 59 q1.75 2 3.5 0" />
    </>
  )
}

/** The Space season's stand crew, each with two moves (app/aliens.css). */
const CREW: readonly CrewMember[] = [
  { id: 'noodle', Art: Noodle, routine: [{ id: 'bend', beat: 1.4 }, { id: 'kick', beat: 1.2 }] },
  { id: 'cyclops', Art: Cyclops, routine: [{ id: 'flex', beat: 1.2 }, { id: 'bounce', beat: 1 }] },
  { id: 'blob', Art: Blob, routine: [{ id: 'wave', beat: 1.6 }, { id: 'shimmy', beat: 1 }] },
  { id: 'horned', Art: Horned, routine: [{ id: 'sway', beat: 1.6 }, { id: 'hop-wave', beat: 1.2 }] },
]

/** The four aliens dancing along the DJ stand's top edge. */
export const StandAliens = () => <StandCrew crew={CREW} />

/** Seconds before the first fly-by, and between later ones: rare, so it's a surprise. */
const FIRST_VISIT_S: Range = [6, 14]
const NEXT_VISIT_S: Range = [25, 55]
/** Where a fly-by starts, in vh from the top, and how far up or down it drifts on the way across. */
const FLIGHT_Y_VH: Range = [12, 52]
const FLIGHT_DRIFT_VH: Range = [-10, 10]
/** Off-screen start and end points, in vw. */
const OFF_LEFT = '-20vw'
const OFF_RIGHT = '110vw'

/** One fly-by: in from one side, out the other, drifting up or down a little. */
const randomFlight = () => {
  const fromLeft = Math.random() < 0.5
  const y = between(FLIGHT_Y_VH)
  return {
    '--alien-from-x': fromLeft ? OFF_LEFT : OFF_RIGHT,
    '--alien-to-x': fromLeft ? OFF_RIGHT : OFF_LEFT,
    '--alien-from-y': `${y}vh`,
    '--alien-to-y': `${y + between(FLIGHT_DRIFT_VH)}vh`,
  } as CSSProperties
}

/** The space alien: a sleepy blue head with its pink brain showing, in a glass bubble helmet. */
function SpaceAlienArt() {
  const p = PALETTE.blue
  return (
    <svg viewBox="0 0 120 150" className="party-alien-art">
      {/* The bubble's glass: a flat pale tint behind the alien. */}
      <circle cx="60" cy="72" r="47" fill={PALETTE.sky.base} fillOpacity="0.14" />
      <g filter={INK_STICKER}>
        <InkShape d="M36 118 C38 100 82 100 84 118 Z" paint={p} />
        <InkShape d={ellipsePath(60, 74, 28, 24)} paint={p} light={[-3, -2.5]} />
        {/* The brain, under a glass skullcap. */}
        <InkShape d={ellipsePath(60, 56, 17, 10)} paint={PALETTE.pink} light={[-1.2, -1.2]} weight={INK.medium}>
          <InkLine d="M46 56 q3.5 -4 7 0 q3.5 4 7 0 q3.5 -4 7 0" />
          <InkLine d="M50 51 q2.5 2.5 5 0 q2.5 -2.5 5 0 q2.5 2.5 5 0" />
        </InkShape>
        <InkLine d="M35 64 Q60 24 85 64" width={INK.detail} />
        <g className="party-alien-lid">
          <ellipse cx="49" cy="77" rx="6.5" ry="5" fill={PALETTE.white.base} stroke={INK.color} strokeWidth={INK.detail} />
          <ellipse cx="71" cy="77" rx="6.5" ry="5" fill={PALETTE.white.base} stroke={INK.color} strokeWidth={INK.detail} />
          <g className="party-alien-eye">
            <circle cx="49" cy="79" r="2.6" fill={INK.color} />
            <circle cx="71" cy="79" r="2.6" fill={INK.color} />
          </g>
          {/* Heavy, half-shut lids: the sleepy look. */}
          <path d="M42.5 77 a6.5 5 0 0 1 13 0 Z M64.5 77 a6.5 5 0 0 1 13 0 Z" fill={p.base} />
          <InkLine d="M42 77 H56 M64 77 H78" width={INK.medium} />
        </g>
        <InkLine d="M52 89 Q61 92 69 87" width={INK.medium} />
        {/* The helmet's collar. */}
        <InkShape d={ellipsePath(60, 117, 30, 6)} paint={PALETTE.steel} light={[-2, -1.5]} />
      </g>
      {/* The bubble's rim: ink on a paper-white edge (the sticker look, without
          filtering the see-through glass), and a white glint. */}
      <circle cx="60" cy="72" r="47" fill="none" stroke={PALETTE.white.base} strokeOpacity="0.85" strokeWidth={INK.outline + 2.4} />
      <circle cx="60" cy="72" r="47" fill="none" stroke={INK.color} strokeWidth={INK.outline} />
      <path d="M28 52 Q36 34 56 28" stroke={PALETTE.white.base} strokeOpacity="0.75" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Now and then (first after 6–14s, then every 25–55s) a space alien floats
 * across the sky, bobbing as it goes; each alien in a flock keeps its own
 * random schedule. Under reduced motion each stays parked, down a diagonal
 * from the upper left.
 */
export function SpaceAlien(flyer: FlyerProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [flight, setFlight] = useState<CSSProperties | null>(null)
  const [visits, setVisits] = useState(0)

  useEffect(() => {
    if (reducedMotion) return
    const wait = between(visits === 0 ? FIRST_VISIT_S : NEXT_VISIT_S)
    const timer = setTimeout(() => setFlight(randomFlight()), wait * 1000)
    return () => clearTimeout(timer)
  }, [visits, reducedMotion])

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== 'party-alien-drift') return
    setFlight(null)
    setVisits((n) => n + 1)
  }

  if (!reducedMotion && !flight) return null
  return (
    <div className="party-alien" style={{ ...flockStyle(flyer), ...flight }} onAnimationEnd={onAnimationEnd}>
      <SpaceAlienArt />
    </div>
  )
}
