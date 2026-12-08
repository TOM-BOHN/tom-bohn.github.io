'use client'

import { useEffect, useId, useRef, useState, type AnimationEvent, type CSSProperties } from 'react'
import { INK, INK_STICKER, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { Eye, Mouth } from './StandCrew'
import { snowLandBottomPx, standSpan } from './groundStage'
import { between, clampTo, pick, type Range } from './random'
import { useViewport } from './useViewport'

/* Winter's Elves party light (docs/specs/star-controls.md, section 6e): now
   and then freestanding elves parachute from the top of the sky, land on the
   snow (or the floor), look around, and walk off a screen edge. At most one
   elf per side, staggered so they never drop together. Look: app/elves.css. */

/** First elf soon after the light comes on, then one at a time (s). */
const FIRST_DROP_S: Range = [1.2, 2.5]
const NEXT_DROP_S: Range = [5, 9]
/** At most one elf on the left and one on the right. */
const SIDES = ['left', 'right'] as const
/** Drawing width (px): a share of the screen, within bounds. */
const ELF_SHARE = 0.045
const ELF_PX: Range = [44, 56]
/** Slow float down; look / walk after landing. */
const DROP_S: Range = [7, 10]
const LOOK_S: Range = [1.1, 1.8]
const WALK_S: Range = [2.4, 3.6]
/** Under reduced motion: one parked elf per side. */
const PARKED = [0.22, 0.78] as const
const EDGE_PAD = 36
const SERVER_WIDTH = 1280

type Side = (typeof SIDES)[number]
type Exit = 'left' | 'right'
type Phase = 'drop' | 'land' | 'look' | 'walk'

interface Elf {
  id: number
  side: Side
  x: number
  landBottom: number
  size: number
  exit: Exit
  drop: number
  look: number
  walk: number
  walkTo: number
  sway: number
}

/** A freestanding elf (not the StandCrew dancer): green tunic, flopped hat, curly red shoes. */
function ElfArt() {
  const tunic = PALETTE.green
  const skin = PALETTE.peach
  return (
    <>
      <g className="party-elf-leg party-elf-leg-left">
        <InkStroke d="M26 64 L24 76" color={PALETTE.red.base} width={3.4} />
        <InkShape d={ellipsePath(22, 78, 4.6, 2.5)} paint={PALETTE.red} light={[-0.8, -0.8]} />
      </g>
      <g className="party-elf-leg party-elf-leg-right">
        <InkStroke d="M34 64 L36 76" color={PALETTE.red.base} width={3.4} />
        <InkShape d={ellipsePath(38, 78, 4.6, 2.5)} paint={PALETTE.red} light={[-0.8, -0.8]} />
      </g>
      <g className="party-elf-arm party-elf-arm-left">
        <InkStroke d="M21 48 Q13 50 10 44" color={tunic.base} width={3.4} />
        <InkFlat d={ellipsePath(10, 44, 2.4, 2.4)} paint={skin} />
      </g>
      <g className="party-elf-arm party-elf-arm-right">
        <InkStroke d="M39 48 Q47 50 50 44" color={tunic.base} width={3.4} />
        <InkFlat d={ellipsePath(50, 44, 2.4, 2.4)} paint={skin} />
      </g>
      <InkShape d={`M15 33 L22 30 L21 37 Z M45 33 L38 30 L39 37 Z ${ellipsePath(30, 35, 9, 9)}`} paint={skin} light={[-2, -2]} />
      <Eye cx={26.5} cy={34} r={2.4} />
      <Eye cx={33.5} cy={34} r={2.4} />
      <Mouth d="M26 39 Q30 44 34 39 Z" tongue={[30, 42, 1.6]} />
      <InkShape d="M22 44 L38 44 L43 66 L39 63 L35 67 L30 63 L25 67 L21 63 L17 66 Z M20 29 Q26 8 47 10 Q34 16 40 29 Z" paint={tunic} light={[-1.5, -1]}>
        <rect x="16" y="53" width="28" height="4" fill={PALETTE.gold.base} />
      </InkShape>
      <InkShape d="M19 29 Q30 25 41 29 L41 32 Q30 28 19 32 Z" paint={PALETTE.white} light={[-0.5, -0.5]} weight={INK.medium} />
      <InkFlat d={ellipsePath(48, 11, 3.2, 3.2)} paint={PALETTE.gold} />
    </>
  )
}

/**
 * A wide striped canopy with gore seams and suspension lines. One ink filter
 * on the still drawing; CSS flutters the canopy wrapper (app/elves.css).
 */
function ChuteArt() {
  return (
    <svg viewBox="0 0 120 72" className="party-elf-chute-art" aria-hidden="true">
      <g className="party-elf-chute-canopy">
        <g filter={INK_STICKER}>
          {/* Dome: alternating red / white / green gores, with soft outer tips. */}
          <InkShape d="M6 40 Q4 26 16 20 L18 44 Z" paint={PALETTE.red} light={[-1, -1]} weight={INK.medium} />
          <InkShape d="M16 20 Q24 8 34 10 L32 44 L18 44 Z" paint={PALETTE.white} light={[-1, -0.8]} />
          <InkShape d="M34 10 Q46 3 56 8 L54 44 L32 44 Z" paint={PALETTE.green} light={[-1.2, -1]} />
          <InkShape d="M56 8 Q64 2 72 8 L74 44 L54 44 Z" paint={PALETTE.red} light={[-1.2, -1]} />
          <InkShape d="M72 8 Q84 3 96 10 L98 44 L74 44 Z" paint={PALETTE.white} light={[-1, -0.8]} />
          <InkShape d="M96 10 Q106 8 114 40 L98 44 Z" paint={PALETTE.green} light={[-1.2, -1]} />
          <InkShape d="M8 42 Q22 52 34 45 Q48 54 60 46 Q72 54 86 45 Q100 52 112 42 L112 46 Q98 58 86 50 Q72 58 60 50 Q48 58 34 50 Q20 56 8 46 Z" paint={PALETTE.red} light={[-0.6, -0.4]} weight={INK.medium} />
          <InkLine d="M34 12 L33 44 M56 9 L55 44 M72 9 L73 44 M96 12 L97 44" width={INK.detail} />
          <InkFlat d={ellipsePath(64, 7, 4, 2.6)} paint={PALETTE.gold} />
          <InkLine d="M32 46 L60 68 M54 46 L60 68 M74 46 L60 68 M98 46 L60 68" width={INK.detail} />
          <InkShape d={ellipsePath(60, 68, 3.2, 2.2)} paint={PALETTE.gold} light={[-0.5, -0.5]} weight={INK.medium} />
        </g>
      </g>
    </svg>
  )
}

/** Landing x on `side`, preferring clear ground beside the DJ stand. */
function pickLanding(width: number, size: number, side: Side): Pick<Elf, 'x' | 'exit' | 'walkTo' | 'side'> {
  const stand = standSpan()
  const leftEdge = EDGE_PAD + size / 2
  const rightEdge = width - EDGE_PAD - size / 2
  const mid = width / 2
  let lo = side === 'left' ? leftEdge : Math.max(mid + size / 2, leftEdge)
  let hi = side === 'left' ? Math.min(mid - size / 2, rightEdge) : rightEdge
  if (stand) {
    if (side === 'left') hi = Math.min(hi, stand.left - size / 2)
    else lo = Math.max(lo, stand.right + size / 2)
  }
  if (hi - lo < size) {
    lo = side === 'left' ? leftEdge : Math.max(mid, leftEdge)
    hi = side === 'left' ? Math.min(mid, rightEdge) : rightEdge
  }
  const x = between([lo, Math.max(lo + 1, hi)])
  const exit: Exit = side
  const walkTo = exit === 'left' ? -(x + size) : width - x + size
  return { side, x, exit, walkTo }
}

const spawnElf = (id: number, side: Side): Elf => {
  const width = window.innerWidth || SERVER_WIDTH
  const size = clampTo(ELF_PX, width * ELF_SHARE)
  return {
    id,
    size,
    landBottom: snowLandBottomPx(),
    drop: between(DROP_S),
    look: between(LOOK_S),
    walk: between(WALK_S),
    sway: pick([-1, 1]) * between([18, 36]),
    ...pickLanding(width, size, side),
  }
}

const freeSides = (elves: readonly Elf[]) => {
  const taken = new Set(elves.map((elf) => elf.side))
  return SIDES.filter((side) => !taken.has(side))
}

const elfStyle = (elf: Elf) =>
  ({
    '--elf-x': `${elf.x}px`,
    '--land-y': `${elf.landBottom}px`,
    '--elf-size': `${elf.size}px`,
    '--drop-s': `${elf.drop}s`,
    '--look-s': `${elf.look}s`,
    '--walk-s': `${elf.walk}s`,
    '--walk-to': `${elf.walkTo}px`,
    '--sway': `${elf.sway}px`,
  }) as CSSProperties

/** One elf's drop → land → look → walk → gone cycle (CSS phases in app/elves.css). */
function ElfActor({ elf, onDone }: { elf: Elf; onDone: (id: number) => void }) {
  const [phase, setPhase] = useState<Phase>('drop')

  const onAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    const name = event.animationName
    if (phase === 'drop' && name === 'elf-drop') setPhase('land')
    else if (phase === 'land' && name === 'elf-land') setPhase('look')
    else if (phase === 'look' && name === 'elf-look') setPhase('walk')
    else if (phase === 'walk' && name === 'elf-walk') onDone(elf.id)
  }

  return (
    <div className="party-elf" data-phase={phase} data-exit={elf.exit} data-side={elf.side} style={elfStyle(elf)} onAnimationEnd={onAnimationEnd}>
      <div className="party-elf-chute">
        <ChuteArt />
      </div>
      <svg viewBox="0 0 60 84" className="party-elf-figure" aria-hidden="true">
        <g filter={INK_STICKER}>
          <ElfArt />
        </g>
      </svg>
    </div>
  )
}

/** Under reduced motion: one parked elf per side. */
function ParkedElves() {
  const width = useViewport(() => window.innerWidth, SERVER_WIDTH)
  const size = clampTo(ELF_PX, width * ELF_SHARE)
  const landBottom = useViewport(() => snowLandBottomPx(), 0)
  const key = useId()
  return PARKED.map((share, i) => (
    <div
      key={`${key}-${i}`}
      className="party-elf"
      data-phase="parked"
      data-exit={share < 0.5 ? 'right' : 'left'}
      data-side={share < 0.5 ? 'left' : 'right'}
      style={
        {
          '--elf-x': `${share * width}px`,
          '--land-y': `${landBottom}px`,
          '--elf-size': `${size}px`,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 60 84" className="party-elf-figure" aria-hidden="true">
        <g filter={INK_STICKER}>
          <ElfArt />
        </g>
      </svg>
    </div>
  ))
}

/** Elves parachuting in one at a time, at most one per side. */
export function Elves() {
  const reducedMotion = usePrefersReducedMotion()
  const [elves, setElves] = useState<Elf[]>([])
  const nextId = useRef(0)
  const remove = (id: number) => setElves((list) => list.filter((elf) => elf.id !== id))

  useEffect(() => {
    if (reducedMotion) return
    let timer = 0
    let cancelled = false
    const schedule = (delay: Range) => {
      timer = window.setTimeout(() => {
        if (cancelled) return
        setElves((list) => {
          const open = freeSides(list)
          if (open.length === 0) return list
          return [...list, spawnElf(nextId.current++, pick(open))]
        })
        schedule(NEXT_DROP_S)
      }, between(delay) * 1000)
    }
    schedule(FIRST_DROP_S)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [reducedMotion])

  return (
    <div className="party-sky party-elves" aria-hidden="true">
      {reducedMotion ? <ParkedElves /> : elves.map((elf) => <ElfActor key={elf.id} elf={elf} onDone={remove} />)}
    </div>
  )
}
