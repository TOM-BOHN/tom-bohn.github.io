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
   snow (or the floor), look around, and walk off a screen edge. Decorative,
   in the party-lights layer in front of trees and presents. Look: app/elves.css. */

/** First wave soon after the light comes on, then every so often (s). */
const FIRST_WAVE_S: Range = [1, 3]
const NEXT_WAVE_S: Range = [12, 20]
/** Elves per wave, and how many may be on screen at once. */
const WAVE: Range = [1, 2]
const CAP = 5
/** Drawing width (px): a share of the screen, within bounds. */
const ELF_SHARE = 0.045
const ELF_PX: Range = [44, 56]
/** Phase lengths (s). */
const DROP_S: Range = [2.2, 3.2]
const LOOK_S: Range = [1.1, 1.8]
const WALK_S: Range = [2.4, 3.6]
/** Under reduced motion: two elves already on the ground. */
const PARKED = [0.22, 0.78] as const
const EDGE_PAD = 36
const SERVER_WIDTH = 1280

type Exit = 'left' | 'right'
type Phase = 'drop' | 'land' | 'look' | 'walk'

interface Elf {
  id: number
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

/** A simple round parachute canopy with three cords, sitting above the elf. */
function ChuteArt() {
  const cloth = PALETTE.red
  return (
    <svg viewBox="0 0 60 36" className="party-elf-chute-art" aria-hidden="true">
      <g filter={INK_STICKER}>
        <InkShape d="M6 22 Q30 2 54 22 L48 24 Q30 10 12 24 Z" paint={cloth} light={[-1.5, -1]} />
        <InkLine d="M18 22 L30 34 M30 8 L30 34 M42 22 L30 34" width={INK.detail} />
        <InkFlat d={ellipsePath(30, 6, 3, 2.2)} paint={PALETTE.gold} />
      </g>
    </svg>
  )
}

/** Landing x and exit edge, preferring clear ground beside the DJ stand. */
function pickLanding(width: number, size: number): Pick<Elf, 'x' | 'exit' | 'walkTo'> {
  const stand = standSpan()
  const leftEdge = EDGE_PAD + size / 2
  const rightEdge = width - EDGE_PAD - size / 2
  const zones: Array<readonly [number, number]> = []
  if (stand) {
    if (stand.left - leftEdge > size) zones.push([leftEdge, stand.left - size / 2])
    if (rightEdge - stand.right > size) zones.push([stand.right + size / 2, rightEdge])
  }
  if (zones.length === 0) zones.push([leftEdge, rightEdge])
  const [a, b] = pick(zones)
  const x = between([a, b])
  const exit: Exit = x < width / 2 ? 'left' : 'right'
  const walkTo = exit === 'left' ? -(x + size) : width - x + size
  return { x, exit, walkTo }
}

const spawnElf = (id: number): Elf => {
  const width = window.innerWidth || SERVER_WIDTH
  const size = clampTo(ELF_PX, width * ELF_SHARE)
  return {
    id,
    size,
    landBottom: snowLandBottomPx(),
    drop: between(DROP_S),
    look: between(LOOK_S),
    walk: between(WALK_S),
    sway: pick([-1, 1]) * between([10, 22]),
    ...pickLanding(width, size),
  }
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
    <div className="party-elf" data-phase={phase} data-exit={elf.exit} style={elfStyle(elf)} onAnimationEnd={onAnimationEnd}>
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

/** Under reduced motion: two elves already standing in the snow/floor. */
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

/** Elves parachuting in now and then, landing, looking around, and walking off. */
export function Elves() {
  const reducedMotion = usePrefersReducedMotion()
  const [elves, setElves] = useState<Elf[]>([])
  const nextId = useRef(0)
  const remove = (id: number) => setElves((list) => list.filter((elf) => elf.id !== id))

  useEffect(() => {
    if (reducedMotion) return
    let timer = 0
    let cancelled = false
    const wave = (delay: Range) => {
      timer = window.setTimeout(() => {
        if (cancelled) return
        setElves((list) => {
          const room = CAP - list.length
          if (room <= 0) return list
          const n = Math.min(room, Math.round(between(WAVE)))
          const spawned = Array.from({ length: n }, () => spawnElf(nextId.current++))
          return [...list, ...spawned]
        })
        wave(NEXT_WAVE_S)
      }, between(delay) * 1000)
    }
    wave(FIRST_WAVE_S)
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
