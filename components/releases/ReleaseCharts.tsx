'use client'

import { useId, useMemo, useState } from 'react'
import { RELEASE_TIER_LABEL, type Release, type ReleaseGrowth, type ReleaseTier } from '@/lib/releaseModel'
import { formatContentDate, formatDateRange } from '@/lib/dates'

/*
  Hand-rolled SVG charts for the Release Notes page, colored with the
  validated --chart-1 / --chart-2 tokens (see app/globals.css). Text uses the
  site's text tokens, never a series color. Each chart has a hover layer and
  a table view.
*/

const DAY = 24 * 3600 * 1000

function TableToggle({ open, onToggle, controls }: { open: boolean; onToggle: () => void; controls: string }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="text-xs font-semibold text-link hover:text-link-hover"
    >
      {open ? 'Hide table' : 'Show as table'}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Growth: small multiples, one step line per measure, sharing one crosshair.
// ---------------------------------------------------------------------------

const MEASURES: { key: keyof ReleaseGrowth; label: string }[] = [
  { key: 'routes', label: 'Pages' },
  { key: 'projects', label: 'Project pages' },
  { key: 'posts', label: 'Blog posts' },
  { key: 'badges', label: 'Badges' },
]

const GW = 200
const GH = 56
const GPAD = { top: 6, bottom: 4, left: 2, right: 2 }

function GrowthPanel({
  points,
  measure,
  hover,
  onHover,
}: {
  points: { x: number; release: Release }[]
  measure: (typeof MEASURES)[number]
  hover: number | null
  onHover: (index: number | null) => void
}) {
  const values = points.map((p) => p.release.growth[measure.key])
  const max = Math.max(...values, 1)
  const y = (v: number) => GPAD.top + (1 - v / max) * (GH - GPAD.top - GPAD.bottom)
  // Step-after: the count holds until the next release changes it.
  const d = points
    .map((p, i) => (i === 0 ? `M${p.x},${y(values[i])}` : `H${p.x}V${y(values[i])}`))
    .concat(`H${GW - GPAD.right}`)
    .join('')
  const shown = hover ?? points.length - 1
  const first = values[0]
  const last = values[values.length - 1]
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs uppercase tracking-wider text-text-secondary">{measure.label}</span>
        <span className="font-mono text-sm font-bold tabular-nums text-text-primary">
          {values[shown]}
          {hover === null && first !== last && <span className="ml-1 font-normal text-text-secondary">from {first}</span>}
        </span>
      </div>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="mt-1 block h-14 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
        <line x1={0} x2={GW} y1={GH - GPAD.bottom} y2={GH - GPAD.bottom} className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {hover !== null && (
          <line x1={points[hover].x} x2={points[hover].x} y1={0} y2={GH} className="stroke-text-secondary" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        )}
        {/* Hit targets: one column per release, wider than the line. */}
        {points.map((p, i) => {
          const left = i === 0 ? 0 : (points[i - 1].x + p.x) / 2
          const right = i === points.length - 1 ? GW : (p.x + points[i + 1].x) / 2
          return (
            <rect
              key={p.release.id}
              x={left}
              y={0}
              width={Math.max(right - left, 1)}
              height={GH}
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

export function GrowthChart({ releases }: { releases: Release[] }) {
  const tableId = useId()
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const points = useMemo(() => {
    const ordered = [...releases].reverse()
    const t0 = Date.parse(ordered[0].to)
    const t1 = Date.parse(ordered[ordered.length - 1].to)
    const span = Math.max(t1 - t0, DAY)
    return ordered.map((release) => ({
      release,
      x: GPAD.left + ((Date.parse(release.to) - t0) / span) * (GW - GPAD.left - GPAD.right),
    }))
  }, [releases])
  if (points.length < 2) return null
  const hovered = hover !== null ? points[hover].release : null

  return (
    <figure className="min-w-0 rounded-lg border border-border bg-bg-secondary/70 p-3 sm:p-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-widest text-text-secondary">How the site grew</span>
        <TableToggle open={table} onToggle={() => setTable((v) => !v)} controls={tableId} />
      </figcaption>
      <p className="mt-1 min-h-[1.25rem] text-xs text-text-secondary" aria-live="polite">
        {hovered ? (
          <>
            After <span className="text-text-primary">{hovered.title}</span> ({formatContentDate(hovered.to, 'short')})
          </>
        ) : (
          <>Count at each release, {formatContentDate(points[0].release.to, 'short')} to now. Hover to compare.</>
        )}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4" onPointerLeave={() => setHover(null)}>
        {MEASURES.map((measure) => (
          <GrowthPanel key={measure.key} points={points} measure={measure} hover={hover} onHover={setHover} />
        ))}
      </div>
      <div id={tableId} hidden={!table} className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Site size after each release</caption>
          <thead className="text-text-secondary">
            <tr>
              <th scope="col" className="py-1 pr-3 font-semibold">Release</th>
              {MEASURES.map((m) => (
                <th key={m.key} scope="col" className="py-1 pr-3 text-right font-semibold">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-text-primary">
            {points.map(({ release }) => (
              <tr key={release.id} className="border-t border-border/60">
                <th scope="row" className="py-1 pr-3 font-normal">
                  {release.title} <span className="text-text-secondary">· {formatContentDate(release.to, 'short')}</span>
                </th>
                {MEASURES.map((m) => (
                  <td key={m.key} className="py-1 pr-3 text-right tabular-nums">
                    {release.growth[m.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

// ---------------------------------------------------------------------------
// Investment × impact: one dot per initiative.
// ---------------------------------------------------------------------------

const SW = 320
const SH = 220
const SPAD = { top: 12, right: 12, bottom: 26, left: 26 }

type Group = 'major' | 'improvement' | 'minor'
const groupOf = (tier: ReleaseTier): Group =>
  tier === 'milestone' || tier === 'major' ? 'major' : tier === 'improvement' ? 'improvement' : 'minor'
const GROUP_LABEL: Record<Group, string> = {
  major: 'Milestone or major',
  improvement: 'Improvement',
  minor: 'Polish or upkeep',
}
const GROUP_DOT: Record<Group, string> = {
  major: 'fill-chart-1 stroke-bg-secondary',
  improvement: 'fill-chart-2 stroke-bg-secondary',
  minor: 'fill-bg-secondary stroke-text-secondary',
}

interface Dot {
  id: string
  title: string
  release: Release
  tier: ReleaseTier
  group: Group
  prs: number
  cx: number
  cy: number
}

/** A relative score in words; the numbers themselves are never shown. */
const level = (v: number) => (v >= 0.75 ? 'high' : v >= 0.45 ? 'medium' : 'low')

export function InvestmentImpactChart({ releases }: { releases: Release[] }) {
  const tableId = useId()
  const [hover, setHover] = useState<string | null>(null)
  const [table, setTable] = useState(false)
  const dots = useMemo<Dot[]>(() => {
    const out: Dot[] = []
    for (const release of releases)
      for (const it of release.initiatives)
        out.push({
          id: `${release.id}:${it.id}`,
          title: it.title,
          release,
          tier: it.tier,
          group: groupOf(it.tier),
          prs: it.prs.length,
          cx: SPAD.left + it.investment * (SW - SPAD.left - SPAD.right),
          cy: SPAD.top + (1 - it.impact) * (SH - SPAD.top - SPAD.bottom),
        })
    // Draw minor dots first so the important ones sit on top.
    const order: Group[] = ['minor', 'improvement', 'major']
    return out.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group))
  }, [releases])
  const hovered = dots.find((d) => d.id === hover) ?? null
  // Direct labels for up to three of the biggest-impact initiatives, skipping
  // any that would sit on top of a label already placed.
  const labeled = useMemo(() => {
    const placed: Dot[] = []
    for (const d of [...dots].filter((d) => d.group === 'major').sort((a, b) => a.cy - b.cy)) {
      if (placed.length === 3) break
      if (placed.every((p) => Math.abs(p.cy - d.cy) >= 12)) placed.push(d)
    }
    return new Set(placed.map((d) => d.id))
  }, [dots])
  const midX = SPAD.left + 0.5 * (SW - SPAD.left - SPAD.right)
  const midY = SPAD.top + 0.5 * (SH - SPAD.top - SPAD.bottom)

  return (
    <figure className="min-w-0 rounded-lg border border-border bg-bg-secondary/70 p-3 sm:p-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-widest text-text-secondary">Work in vs. visible change</span>
        <TableToggle open={table} onToggle={() => setTable((v) => !v)} controls={tableId} />
      </figcaption>
      <p className="mt-1 min-h-[2.5rem] text-xs text-text-secondary" aria-live="polite">
        {hovered ? (
          <>
            <span className="text-text-primary">{hovered.title}</span> · {RELEASE_TIER_LABEL[hovered.tier]} ·{' '}
            {hovered.prs} PR{hovered.prs === 1 ? '' : 's'} · in {hovered.release.title}
          </>
        ) : (
          <>Each dot is one piece of work: further right took more effort, higher changed more for visitors.</>
        )}
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary" aria-label="Legend">
        {(['major', 'improvement', 'minor'] as Group[]).map((g) => (
          <li key={g} className="flex items-center gap-1.5">
            <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden="true">
              <circle cx={5} cy={5} r={4} className={GROUP_DOT[g]} strokeWidth={g === 'minor' ? 1.5 : 0} />
            </svg>
            {GROUP_LABEL[g]}
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 ${SW} ${SH}`} className="mt-2 block h-auto w-full" role="img" aria-label="Scatter of each piece of work by effort and visible change; see the table view for the data.">
        {/* Quadrant guides and axes. */}
        <line x1={midX} x2={midX} y1={SPAD.top} y2={SH - SPAD.bottom} className="stroke-border" strokeDasharray="3 4" />
        <line x1={SPAD.left} x2={SW - SPAD.right} y1={midY} y2={midY} className="stroke-border" strokeDasharray="3 4" />
        <line x1={SPAD.left} x2={SW - SPAD.right} y1={SH - SPAD.bottom} y2={SH - SPAD.bottom} className="stroke-text-secondary" />
        <line x1={SPAD.left} x2={SPAD.left} y1={SPAD.top} y2={SH - SPAD.bottom} className="stroke-text-secondary" />
        <text x={SW - SPAD.right} y={SH - 8} textAnchor="end" className="fill-text-secondary text-[9px]">More effort →</text>
        <text x={10} y={SPAD.top} textAnchor="end" transform={`rotate(-90 10 ${SPAD.top})`} className="fill-text-secondary text-[9px]">
          More visible →
        </text>
        <text x={SW - SPAD.right - 2} y={SH - SPAD.bottom - 6} textAnchor="end" className="fill-text-secondary text-[8px] italic">
          big build, little visible change
        </text>
        <text x={SPAD.left + 4} y={SPAD.top + 8} className="fill-text-secondary text-[8px] italic">
          small change, big visible effect
        </text>
        {dots.map((d) => (
          <g key={d.id}>
            <circle
              cx={d.cx}
              cy={d.cy}
              r={hover === d.id ? 6 : 4.5}
              className={GROUP_DOT[d.group]}
              strokeWidth={d.group === 'minor' ? 1.5 : 2}
            />
          </g>
        ))}
        {/* Labels after every dot, so no dot paints over a label. */}
        {dots
          .filter((d) => labeled.has(d.id))
          .map((d) => (
            <text
              key={`label-${d.id}`}
              x={d.cx > SW * 0.6 ? d.cx - 8 : d.cx + 8}
              y={d.cy + 3}
              textAnchor={d.cx > SW * 0.6 ? 'end' : 'start'}
              // A halo in the card color keeps the label readable over dots.
              className="pointer-events-none fill-text-primary stroke-bg-secondary text-[8px]"
              strokeWidth={3}
              paintOrder="stroke"
            >
              {d.title.length > 28 ? `${d.title.slice(0, 27)}…` : d.title}
            </text>
          ))}
        {/* Hit targets larger than the dots. */}
        {dots.map((d) => (
          <circle
            key={`hit-${d.id}`}
            cx={d.cx}
            cy={d.cy}
            r={10}
            fill="transparent"
            onPointerEnter={() => setHover(d.id)}
            onPointerLeave={() => setHover(null)}
          />
        ))}
      </svg>
      <div id={tableId} hidden={!table} className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Each piece of work with its tier, effort and visible change</caption>
          <thead className="text-text-secondary">
            <tr>
              <th scope="col" className="py-1 pr-3 font-semibold">Work</th>
              <th scope="col" className="py-1 pr-3 font-semibold">Tier</th>
              <th scope="col" className="py-1 pr-3 font-semibold">Effort</th>
              <th scope="col" className="py-1 pr-3 font-semibold">Visible change</th>
            </tr>
          </thead>
          <tbody className="text-text-primary">
            {[...dots]
              .sort((a, b) => a.cy - b.cy)
              .map((d) => {
                const it = d.release.initiatives.find((i) => `${d.release.id}:${i.id}` === d.id)!
                return (
                  <tr key={d.id} className="border-t border-border/60">
                    <th scope="row" className="py-1 pr-3 font-normal">
                      {d.title} <span className="text-text-secondary">· {formatDateRange(d.release.from, d.release.to)}</span>
                    </th>
                    <td className="py-1 pr-3">{RELEASE_TIER_LABEL[d.tier]}</td>
                    <td className="py-1 pr-3">{level(it.investment)}</td>
                    <td className="py-1 pr-3">{it.impact === 0 ? 'none' : level(it.impact)}</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
