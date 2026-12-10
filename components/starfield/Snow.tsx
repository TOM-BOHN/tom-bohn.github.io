'use client'

import { useEffect, useMemo, useRef, type CSSProperties, type Ref } from 'react'
import { INK, INK_IDS, InkShape, PALETTE, svgUrl } from '@/components/illustration/ink'

/**
 * Snow: three layers of flakes, small and slow at the back to big and quick
 * at the front. Each layer is one tile of flakes repeated across the sky,
 * falling exactly one tile per loop (so it never jumps) and swaying on its
 * own; only transforms move, so it costs next to nothing. `tile` and `size`
 * in px, `fall` in s.
 */
const SNOW_LAYERS = [
  { size: 2, tile: 170, flakes: 9, fall: 16, sway: 7, opacity: 0.55 },
  { size: 3, tile: 250, flakes: 8, fall: 11, sway: 5, opacity: 0.75 },
  { size: 5, tile: 360, flakes: 6, fall: 7.5, sway: 4, opacity: 0.9 },
]
/** Spreads a tile's flakes evenly but irregularly (the golden ratio), the same on every visit. */
const GOLDEN = 0.618034

/** A layer's tile of flakes, as soft white dots (background images). */
const snowTile = ({ size, tile, flakes }: (typeof SNOW_LAYERS)[number]) =>
  Array.from({ length: flakes }, (_, i) => {
    const x = Math.round(((i * GOLDEN + 0.13) % 1) * tile)
    const y = Math.round(((i + 0.5) / flakes) * tile)
    return `radial-gradient(circle ${size}px at ${x}px ${y}px, #fff 45%, transparent)`
  }).join(', ')

/**
 * When a presence host gets `data-leaving`, freeze `prop` at its live animated
 * value and transition to `hidden`. Cancelling a long rise animation and
 * starting a sink from keyframes restarts at the resting "full" style — this
 * keeps the leave continuous from wherever the bank had gotten (app/snow.css).
 */
function useLeaveFromCurrent<T extends HTMLElement>(
  hostSelector: string,
  prop: 'translate' | 'scale',
  hidden: string,
  durationVar: string,
) {
  const ref = useRef<T | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const host = el.closest(hostSelector)
    if (!host) return

    let left = false
    const leave = () => {
      if (left || !host.hasAttribute('data-leaving')) return
      left = true
      // commitStyles writes the live animated value into the style attribute
      // so cancelling the rise does not snap to the resting "full" cascade.
      for (const anim of el.getAnimations()) {
        try {
          anim.commitStyles()
        } catch {
          /* not every animation type supports commitStyles */
        }
        anim.cancel()
      }
      const live = getComputedStyle(el)[prop]
      el.style.transition = 'none'
      if (!el.style[prop] || el.style[prop] === 'none') {
        el.style[prop] = live === 'none' ? (prop === 'translate' ? '0px' : '1') : live
      }
      void el.offsetWidth
      requestAnimationFrame(() => {
        el.style.transition = `${prop} var(${durationVar}) ease-in`
        el.style[prop] = hidden
      })
    }

    const observer = new MutationObserver(leave)
    observer.observe(host, { attributes: true, attributeFilter: ['data-leaving'] })
    if (host.hasAttribute('data-leaving')) leave()
    return () => observer.disconnect()
  }, [hostSelector, prop, hidden, durationVar])
  return ref
}

/** Ink snow paint — same paper white as the DJ-stand bank (StandSnow.tsx). */
const SKY_SNOW = PALETTE.white
/** Ground-bank drawing width in SVG units (stretched to the viewport). */
const DRIFT_W = 1400
const DRIFT_H = 56

/**
 * Fallen ground snow: one continuous pack with a shallow irregular top edge.
 * No mound ellipses — reads as a sheet of snow on the ground, not boulders.
 */
function inkGroundSnow(width: number, height: number) {
  const rim = height * 0.48
  let pack = `M0 ${height} L0 ${rim}`
  let x = 0
  let i = 0
  while (x < width) {
    const span = 34 + ((i * 47 + 13) % 52)
    const next = Math.min(width, x + span)
    const midX = (x + next) / 2
    const h = ((i * 37 + 11) * 17) % 100
    // Soft wander only — rare low rises / tucks, never boulder peaks.
    const peak =
      h < 11 ? rim - 2.8 - (h % 4) * 0.35 :
      h > 89 ? rim + 2.2 :
      rim + ((h % 13) - 6) * 0.22
    const endY = rim + (((i * 53) % 11) - 5) * 0.2
    pack += ` Q${midX} ${peak} ${next} ${endY}`
    x = next
    i += 1
  }
  pack += ` L${width} ${height} Z`
  return pack
}

/**
 * Ground snow: paper-grain sheet with an irregular fallen edge
 * (app/snow.css positions/animates the wrapper). Header/lights frost is
 * intentionally omitted — falling flakes + ground drift only.
 */
function GroundSnowDrift({ driftRef }: { driftRef: Ref<HTMLSpanElement | null> }) {
  const pack = useMemo(() => inkGroundSnow(DRIFT_W, DRIFT_H), [])
  return (
    <span ref={driftRef} className="party-snow-drift">
      {/* xMidYMax slice: keep ink grain unstretched, pin the bank to the ground. */}
      <svg className="party-snow-drift-art" viewBox={`0 0 ${DRIFT_W} ${DRIFT_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <InkShape d={pack} paint={SKY_SNOW} light={[-1.4, -1.2]} weight={INK.detail} />
        <path d={pack} fill={svgUrl(INK_IDS.paper)} pointerEvents="none" />
      </svg>
    </span>
  )
}

/** Winter's snowfall + ground drift (app/snow.css); no header/lights frost. */
export function Snow() {
  const driftRef = useLeaveFromCurrent<HTMLSpanElement>('.party-light-snow', 'translate', '0 100%', '--party-light-leave-s')
  return (
    <div className="party-sky party-snow">
      <GroundSnowDrift driftRef={driftRef} />
      {SNOW_LAYERS.map((layer) => (
        <span
          key={layer.tile}
          className="party-snow-layer"
          style={{ '--snow-sway': `${layer.sway}s`, opacity: layer.opacity } as CSSProperties}
        >
          <i style={{ '--tile': `${layer.tile}px`, '--snow-fall': `${layer.fall}s`, backgroundImage: snowTile(layer) } as CSSProperties} />
        </span>
      ))}
    </div>
  )
}
