'use client'

import { useMemo, useState } from 'react'
import { RELEASE_GROWTH_LABEL, type ReleaseGrowth, type Release } from '@/lib/releaseModel'
import { formatContentDate } from '@/lib/dates'
import { CELL, ChartFigure, HEAD_CELL, ROW, ROW_HEAD } from './ChartFigure'
import { GROWTH_H as H, GROWTH_PAD as PAD, GROWTH_W as W, growthPoints, type GrowthPoint } from './chartData'

const MEASURES = Object.keys(RELEASE_GROWTH_LABEL) as (keyof ReleaseGrowth)[]

/** One measure's step line; every panel shares the crosshair. */
function GrowthPanel({
  points,
  measure,
  hover,
  onHover,
}: {
  points: GrowthPoint[]
  measure: keyof ReleaseGrowth
  hover: number | null
  onHover: (index: number | null) => void
}) {
  const values = points.map((p) => p.release.growth[measure])
  const max = Math.max(...values, 1)
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom)
  // Step-after: the count holds until the next release changes it.
  const d = points
    .map((p, i) => (i === 0 ? `M${p.x},${y(values[i])}` : `H${p.x}V${y(values[i])}`))
    .concat(`H${W - PAD.right}`)
    .join('')
  const shown = hover ?? points.length - 1
  const first = values[0]
  const last = values[values.length - 1]
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs uppercase tracking-wider text-text-secondary">{RELEASE_GROWTH_LABEL[measure]}</span>
        <span className="font-mono text-sm font-bold tabular-nums text-text-primary">
          {values[shown]}
          {hover === null && first !== last && <span className="ml-1 font-normal text-text-secondary">from {first}</span>}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block h-14 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
        <line x1={0} x2={W} y1={H - PAD.bottom} y2={H - PAD.bottom} className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {hover !== null && (
          <line x1={points[hover].x} x2={points[hover].x} y1={0} y2={H} className="stroke-text-secondary" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        )}
        {/* Hit targets: one column per release, wider than the line. */}
        {points.map((p, i) => {
          const left = i === 0 ? 0 : (points[i - 1].x + p.x) / 2
          const right = i === points.length - 1 ? W : (p.x + points[i + 1].x) / 2
          return (
            <rect
              key={p.release.id}
              x={left}
              y={0}
              width={Math.max(right - left, 1)}
              height={H}
              fill="transparent"
              onPointerEnter={() => onHover(i)}
              onPointerLeave={() => onHover(null)}
            />
          )
        })}
      </svg>
    </div>
  )
}

/** How the site grew: small multiples, one step line per measure. */
export function GrowthChart({ releases }: { releases: Release[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const points = useMemo(() => growthPoints(releases), [releases])
  if (points.length < 2) return null
  const hovered = hover !== null ? points[hover].release : null

  return (
    <ChartFigure
      title="How the site grew"
      captionClassName="min-h-[1.25rem]"
      caption={
        hovered ? (
          <>
            After <span className="text-text-primary">{hovered.title}</span> ({formatContentDate(hovered.to, 'short')})
          </>
        ) : (
          <>Count at each release, {formatContentDate(points[0].release.to, 'short')} to now. Hover to compare.</>
        )
      }
      table={{
        caption: 'Site size after each release',
        head: (
          <>
            <th scope="col" className={HEAD_CELL}>Release</th>
            {MEASURES.map((m) => (
              <th key={m} scope="col" className={`${HEAD_CELL} text-right`}>
                {RELEASE_GROWTH_LABEL[m]}
              </th>
            ))}
          </>
        ),
        rows: points.map(({ release }) => (
          <tr key={release.id} className={ROW}>
            <th scope="row" className={ROW_HEAD}>
              {release.title} <span className="text-text-secondary">· {formatContentDate(release.to, 'short')}</span>
            </th>
            {MEASURES.map((m) => (
              <td key={m} className={`${CELL} text-right tabular-nums`}>
                {release.growth[m]}
              </td>
            ))}
          </tr>
        )),
      }}
    >
      <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4" onPointerLeave={() => setHover(null)}>
        {MEASURES.map((measure) => (
          <GrowthPanel key={measure} points={points} measure={measure} hover={hover} onHover={setHover} />
        ))}
      </div>
    </ChartFigure>
  )
}
