'use client'

import { useMemo, useState } from 'react'
import { RELEASE_TIER_LABEL, type Release } from '@/lib/releaseModel'
import { formatDateRange } from '@/lib/dates'
import { plural } from '@/lib/format'
import { CELL, ChartFigure, HEAD_CELL, ROW, ROW_HEAD } from './ChartFigure'
import {
  DOT_GROUPS,
  MID_X,
  MID_Y,
  SCATTER_H as H,
  SCATTER_PAD as PAD,
  SCATTER_W as W,
  initiativeDots,
  labeledDots,
  level,
  type DotGroup,
} from './chartData'

const GROUP_LABEL: Record<DotGroup, string> = {
  major: 'Milestone or major',
  improvement: 'Improvement',
  minor: 'Polish or upkeep',
}
const GROUP_DOT: Record<DotGroup, string> = {
  major: 'fill-chart-1 stroke-bg-secondary',
  improvement: 'fill-chart-2 stroke-bg-secondary',
  minor: 'fill-bg-secondary stroke-text-secondary',
}
/** Hollow minor dots get a thin ring; filled dots a thicker halo in the card color. */
const dotStroke = (group: DotGroup) => (group === 'minor' ? 1.5 : 2)

/** Dot radius, and while hovered; hit targets are larger than either. */
const DOT_R = 4.5
const DOT_R_HOVER = 6
const HIT_R = 10
/** Labels right of this share of the width flip to the dot's left. */
const LABEL_FLIP = 0.6
/** Label offset from its dot. */
const LABEL_DX = 8
const LABEL_DY = 3
/** Longest label before it's cut with an ellipsis. */
const LABEL_MAX = 28
/** The y-axis title's x (it's rotated to run up the axis). */
const Y_TITLE_X = 10

const shorten = (title: string) => (title.length > LABEL_MAX ? `${title.slice(0, LABEL_MAX - 1)}…` : title)

/** Work in vs. visible change: one dot per initiative. */
export function InvestmentImpactChart({ releases }: { releases: Release[] }) {
  const [hover, setHover] = useState<string | null>(null)
  const dots = useMemo(() => initiativeDots(releases), [releases])
  const labeled = useMemo(() => labeledDots(dots), [dots])
  const hovered = dots.find((d) => d.id === hover) ?? null

  return (
    <ChartFigure
      title="Work in vs. visible change"
      captionClassName="min-h-[2.5rem]"
      caption={
        hovered ? (
          <>
            <span className="text-text-primary">{hovered.title}</span> · {RELEASE_TIER_LABEL[hovered.tier]} ·{' '}
            {plural(hovered.prs, 'PR')} · in {hovered.release.title}
          </>
        ) : (
          <>Each dot is one piece of work: further right took more effort, higher changed more for visitors.</>
        )
      }
      table={{
        caption: 'Each piece of work with its tier, effort and visible change',
        head: (
          <>
            <th scope="col" className={HEAD_CELL}>Work</th>
            <th scope="col" className={HEAD_CELL}>Tier</th>
            <th scope="col" className={HEAD_CELL}>Effort</th>
            <th scope="col" className={HEAD_CELL}>Visible change</th>
          </>
        ),
        rows: [...dots]
          .sort((a, b) => a.cy - b.cy)
          .map((d) => (
            <tr key={d.id} className={ROW}>
              <th scope="row" className={ROW_HEAD}>
                {d.title} <span className="text-text-secondary">· {formatDateRange(d.release.from, d.release.to)}</span>
              </th>
              <td className={CELL}>{RELEASE_TIER_LABEL[d.tier]}</td>
              <td className={CELL}>{level(d.investment)}</td>
              <td className={CELL}>{d.impact === 0 ? 'none' : level(d.impact)}</td>
            </tr>
          )),
      }}
    >
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary" aria-label="Legend">
        {[...DOT_GROUPS].reverse().map((g) => (
          <li key={g} className="flex items-center gap-1.5">
            <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden="true">
              <circle cx={5} cy={5} r={4} className={GROUP_DOT[g]} strokeWidth={g === 'minor' ? 1.5 : 0} />
            </svg>
            {GROUP_LABEL[g]}
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block h-auto w-full" role="img" aria-label="Scatter of each piece of work by effort and visible change; see the table view for the data.">
        {/* Quadrant guides and axes. */}
        <line x1={MID_X} x2={MID_X} y1={PAD.top} y2={H - PAD.bottom} className="stroke-border" strokeDasharray="3 4" />
        <line x1={PAD.left} x2={W - PAD.right} y1={MID_Y} y2={MID_Y} className="stroke-border" strokeDasharray="3 4" />
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} className="stroke-text-secondary" />
        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={H - PAD.bottom} className="stroke-text-secondary" />
        <text x={W - PAD.right} y={H - 8} textAnchor="end" className="fill-text-secondary text-[9px]">More effort →</text>
        <text x={Y_TITLE_X} y={PAD.top} textAnchor="end" transform={`rotate(-90 ${Y_TITLE_X} ${PAD.top})`} className="fill-text-secondary text-[9px]">
          More visible →
        </text>
        <text x={W - PAD.right - 2} y={H - PAD.bottom - 6} textAnchor="end" className="fill-text-secondary text-[8px] italic">
          big build, little visible change
        </text>
        <text x={PAD.left + 4} y={PAD.top + 8} className="fill-text-secondary text-[8px] italic">
          small change, big visible effect
        </text>
        {/* What dots share sits on their group: this markup grows with every release. */}
        {DOT_GROUPS.map((group) => (
          <g key={group} className={GROUP_DOT[group]} strokeWidth={dotStroke(group)}>
            {dots
              .filter((d) => d.group === group)
              .map((d) => (
                <circle key={d.id} cx={d.cx} cy={d.cy} r={hover === d.id ? DOT_R_HOVER : DOT_R} />
              ))}
          </g>
        ))}
        {/* Labels after every dot, so no dot paints over a label. */}
        {dots
          .filter((d) => labeled.has(d.id))
          .map((d) => {
            const flip = d.cx > W * LABEL_FLIP
            return (
              <text
                key={`label-${d.id}`}
                x={flip ? d.cx - LABEL_DX : d.cx + LABEL_DX}
                y={d.cy + LABEL_DY}
                textAnchor={flip ? 'end' : 'start'}
                // A halo in the card color keeps the label readable over dots.
                className="pointer-events-none fill-text-primary stroke-bg-secondary text-[8px]"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {shorten(d.title)}
              </text>
            )
          })}
        {/* Hit targets larger than the dots. */}
        <g fill="transparent">
          {dots.map((d) => (
            <circle
              key={d.id}
              cx={d.cx}
              cy={d.cy}
              r={HIT_R}
              onPointerEnter={() => setHover(d.id)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </g>
      </svg>
    </ChartFigure>
  )
}
