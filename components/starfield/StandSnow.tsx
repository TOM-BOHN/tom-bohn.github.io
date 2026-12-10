'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { INK, INK_IDS, INK_WOBBLE, InkShape, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'

/** Winter stand snow paint (matches chimney caps / friends). */
const STAND_SNOW = PALETTE.white
/** Pack runs nearly rim-to-rim under the corner drapes (was 34 — too narrow
 *  once the base got taller, leaving a short white block in the middle). */
const CAP_INSET = 8

/**
 * One corner of Winter's stand snow: piles over the rounded rim, wraps the
 * 16px radius, and drapes textured mounds down the outer face (no icicles;
 * mirrored for the right end). Coords: (0,0) = stand's top-left corner.
 * Look: app/winter.css.
 */
function StandSnowDrape() {
  return (
    <>
      {/* Base wrap first — rises behind corner clumps so they sit on snow. */}
      <InkShape
        d="M-6 40 C-12 34 -10 26 -8 18 C-12 10 -10 0 -4 -8 C-2 -18 10 -22 22 -18 C32 -22 42 -16 50 -8 C54 -2 52 6 44 8 C34 4 24 8 16 12 C6 18 2 28 0 34 C-2 40 0 44 -6 40 Z"
        paint={STAND_SNOW}
        light={[-1.6, -1.4]}
        weight={INK.medium}
      />
      <InkShape d={ellipsePath(10, -2, 9, 7)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(24, -4, 8, 6.5)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(36, 0, 7, 5.5)} paint={STAND_SNOW} light={[-1, -0.8]} weight={INK.detail} />
      <InkShape d={ellipsePath(-4, 12, 7, 8)} paint={STAND_SNOW} light={[-1, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(-1, 26, 6, 7)} paint={STAND_SNOW} light={[-1, -1]} weight={INK.detail} />
    </>
  )
}

/** Irregular bubbly mounds across the rim — textured snow only, no icicles. */
function standSnowCap(width: number) {
  const start = CAP_INSET
  const end = Math.max(start + 40, width - CAP_INSET)
  const mounds: { cx: number; cy: number; rx: number; ry: number }[] = []
  let x = start
  let i = 0
  // Scalloped pack top (not a hard rect) so the base reads as snow, not a slab.
  let pack = `M${start} 10 L${start} -14`
  while (x < end) {
    const rx = 7 + ((i * 5) % 6)
    const ry = 5.5 + ((i * 3) % 4)
    // Same x rhythm; cy sits in the raised pack so ≥50% overlaps base snow.
    mounds.push({ cx: x, cy: 0 - ((i * 2) % 4), rx, ry })
    if (i % 2 === 0) mounds.push({ cx: x + 8, cy: 2 - (i % 3), rx: 5 + (i % 3), ry: 4 + (i % 2) })
    const next = Math.min(end, x + 16 + ((i * 7) % 12))
    const peak = -16 - ((i * 3) % 5)
    pack += ` Q${(x + next) / 2} ${peak} ${next} ${-13 - (i % 3)}`
    x = next
    i += 1
  }
  pack += ` L${end} 10 Z`
  return { pack, mounds }
}

/**
 * Winter snow on the stand: one ink drawing — textured mid-span mounds sized
 * to the stand width, plus edge-aware corner wraps (app/winter.css).
 */
export function StandSnow() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [width, setWidth] = useState(900)
  useEffect(() => {
    const host = svgRef.current?.parentElement
    if (!host) return
    const sync = () => setWidth(host.getBoundingClientRect().width)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(host)
    return () => ro.disconnect()
  }, [])
  const { pack, mounds } = useMemo(() => standSnowCap(width), [width])
  return (
    <svg ref={svgRef} className="dj-stand-snow" aria-hidden="true" focusable="false">
      {/* Pack outside wobble: displacement was washing the paper grain into a slab. */}
      <InkShape d={pack} paint={STAND_SNOW} light={[-1.4, -1.2]} weight={INK.detail} />
      <path d={pack} fill={svgUrl(INK_IDS.paper)} pointerEvents="none" />
      <g filter={INK_WOBBLE}>
        {mounds.map(({ cx, cy, rx, ry }) => (
          <InkShape key={`m-${cx.toFixed(1)}-${ry}`} d={ellipsePath(cx, cy, rx, ry)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
        ))}
        <g className="dj-stand-snow-drape">
          <StandSnowDrape />
        </g>
        <g className="dj-stand-snow-drape dj-stand-snow-drape-right">
          <StandSnowDrape />
        </g>
      </g>
    </svg>
  )
}
