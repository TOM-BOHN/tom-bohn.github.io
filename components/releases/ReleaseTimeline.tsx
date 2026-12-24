'use client'

import { useState } from 'react'
import {
  RELEASE_KIND_LABEL,
  RELEASE_TIER_LABEL,
  areaLabels,
  isHeadline,
  prCount,
  type Release,
  type ReleaseEra,
  type ReleaseInitiative,
  type ReleaseTier,
  tierRank,
} from '@/lib/releaseModel'
import { formatDateRange } from '@/lib/dates'
import { useOnDemand } from '@/lib/onDemand'
import { SITE } from '@/lib/site'
import { plural } from '@/lib/format'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'
import { JUMP_BAR_SCROLL_MT as SCROLL_MT } from '@/components/ui/scrollOffsets'
import { TimelineAxis, TimelineYear } from '@/components/ui/Timeline'
import { groupBy } from '@/lib/collections'
import { TagChip } from '@/components/ui/TagChip'
import { BeforeAfter } from './BeforeAfter'
import { CardSection } from './CardSection'
import { prTitles } from './prTitles'
import { listLinkClass } from '@/components/ui/buttonStyles'
import { eyebrowClass } from '@/components/ui/textStyles'
import { dashedFrameClass, panelFrameClass } from '@/components/ui/cardStyles'
import { ScrollReveal } from '@/components/ScrollReveal'

/** A release, with the initiatives that pass the current filter. */
export interface VisibleRelease {
  release: Release
  initiatives: ReleaseInitiative[]
}

export const releaseAnchor = (id: string) => `release-${id}`

/** Content starts right of the axis gutter. */
const GUTTER = 'pl-10 sm:pl-12'
/** Node centers sit on the axis line at left: 0.5rem + 1px. */
const AXIS_CENTER = 9

/**
 * How each tier looks: its text color, its dot on the axis (filled for a
 * milestone, ringed otherwise), an initiative's bullet in a card, and the
 * card's border.
 */
const TIER_STYLE: Record<ReleaseTier, { text: string; node: string; glyph: string; border: string }> = {
  milestone: { text: 'text-accent-orange-text', node: 'bg-accent-orange text-on-accent-orange', glyph: '★', border: 'border-accent-orange/70' },
  major: { text: 'text-accent-orange-text', node: 'border-[3px] border-accent-orange bg-bg-primary', glyph: '◆', border: 'border-accent-orange/40' },
  improvement: { text: 'text-accent', node: 'border-2 border-accent bg-bg-primary', glyph: '•', border: 'border-accent/40' },
  polish: { text: 'text-text-secondary', node: 'border-2 border-border bg-bg-primary', glyph: '•', border: 'border-border' },
  upkeep: { text: 'text-text-secondary', node: 'border-2 border-border bg-bg-primary', glyph: '•', border: 'border-border' },
}

/** Node diameter (px) for the smallest release, plus up to this much for the biggest. */
const NODE_MIN = 12
const NODE_GROWTH = 14
/** Node centers line up with the card's first line (px from the card top). */
const NODE_TOP = 22

/**
 * The release's dot on the axis. Size shows how much work went in
 * (investment, relative to the biggest release); style shows its tier.
 */
function ReleaseNode({ release }: { release: Release }) {
  const size = Math.round(NODE_MIN + release.investment * NODE_GROWTH)
  return (
    <span
      aria-hidden="true"
      className={`absolute flex items-center justify-center rounded-full ring-4 ring-bg-primary ${TIER_STYLE[release.tier].node}`}
      style={{ width: size, height: size, left: AXIS_CENTER - size / 2, top: NODE_TOP - size / 2 }}
    >
      {release.tier === 'milestone' && <span className="text-[0.6rem] leading-none">{TIER_STYLE.milestone.glyph}</span>}
    </span>
  )
}

/** Initiatives that share a title (e.g. several upkeep bursts) read as one line. */
function mergeByTitle(initiatives: ReleaseInitiative[]) {
  const merged = new Map<string, ReleaseInitiative>()
  for (const it of initiatives) {
    const seen = merged.get(it.title)
    merged.set(it.title, seen ? { ...seen, prs: [...seen.prs, ...it.prs] } : it)
  }
  return [...merged.values()]
}

function InitiativeList({ initiatives }: { initiatives: ReleaseInitiative[] }) {
  const sorted = mergeByTitle(initiatives).sort(
    (a, b) => tierRank(b.tier) - tierRank(a.tier) || b.investment - a.investment,
  )
  return (
    <ul className="mt-3 space-y-1.5">
      {sorted.map((it) => (
        <li key={it.id} className="flex items-baseline gap-2 text-sm">
          <span aria-hidden="true" className={`shrink-0 ${TIER_STYLE[it.tier].text}`}>
            {TIER_STYLE[it.tier].glyph}
          </span>
          <span className="min-w-0 text-text-primary">
            {it.title}
            <span className="text-text-secondary">
              {' '}
              · {isHeadline(it.tier) ? RELEASE_TIER_LABEL[it.tier] : RELEASE_KIND_LABEL[it.kind]}
              {it.prs.length > 1 && ` · ${plural(it.prs.length, 'PR')}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** A release's PRs, in number order; the titles join the numbers once they arrive. */
function PRList({ release }: { release: Release }) {
  const titles = useOnDemand(prTitles, true)
  const numbers = release.initiatives.flatMap((it) => it.prs).sort((a, b) => a - b)
  return (
    <ul className="space-y-1 pl-9 text-sm">
      {numbers.map((number) => (
        <li key={number} className="flex gap-2">
          <SmartLink href={`${SITE.repoUrl}/pull/${number}`} className={`shrink-0 font-mono ${listLinkClass}`}>
            #{number}
          </SmartLink>
          <span className="min-w-0 text-text-secondary">{titles?.[number]}</span>
        </li>
      ))}
    </ul>
  )
}

interface ReleaseItemProps {
  item: VisibleRelease
  /** Position in its year, for the entrance stagger. */
  index: number
  onArea: (label: string) => void
  activeArea: string | null
}

function ReleaseCard({ item, index, onArea, activeArea }: ReleaseItemProps) {
  const { release, initiatives } = item
  const shownPRs = prCount(initiatives)
  const totalPRs = prCount(release.initiatives)
  const hidden = release.initiatives.length - initiatives.length
  // The areas the shown work touches most, at most four.
  const areaCounts = new Map<string, number>()
  for (const it of initiatives)
    for (const label of areaLabels(it)) areaCounts.set(label, (areaCounts.get(label) ?? 0) + it.prs.length)
  const areas = [...areaCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([label]) => label)
  return (
    <li id={releaseAnchor(release.id)} tabIndex={-1} className={`relative ${GUTTER} ${SCROLL_MT} focus:outline-hidden`}>
      <ReleaseNode release={release} />
      <ScrollReveal staggerIndex={index}>
        <article className={`${panelFrameClass} p-3 sm:p-4 ${TIER_STYLE[release.tier].border}`}>
          <p className={eyebrowClass}>
            <span className={TIER_STYLE[release.tier].text}>{RELEASE_TIER_LABEL[release.tier]}</span>
            <span className="text-text-secondary">
              {' '}
              · {formatDateRange(release.from, release.to)} · {plural(totalPRs, 'PR')}
            </span>
          </p>
          <h4 className="mt-1 text-balance text-lg font-semibold leading-snug text-text-primary">{release.title}</h4>
          {release.summary && <p className="mt-1 text-sm text-text-secondary">{release.summary}</p>}
          {areas.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {areas.map((label) => (
                <TagChip key={label} tag={label} active={activeArea === label} onClick={() => onArea(label)} />
              ))}
            </div>
          )}
          <InitiativeList initiatives={initiatives} />
          {hidden > 0 && (
            <p className="mt-2 text-xs text-text-secondary">
              + {plural(hidden, 'smaller change')} ({plural(totalPRs - shownPRs, 'PR')}) not shown
            </p>
          )}
          {release.screenshots && <BeforeAfter shots={release.screenshots} />}
          <CardSection title={`Pull requests (${totalPRs})`}>
            <PRList release={release} />
          </CardSection>
        </article>
      </ScrollReveal>
    </li>
  )
}

/** Upkeep-only stretches: a thin band on the axis, not a full card. */
function UpkeepBand({ item }: { item: VisibleRelease }) {
  const [open, setOpen] = useState(false)
  const { release, initiatives } = item
  const prs = prCount(release.initiatives)
  return (
    <li id={releaseAnchor(release.id)} tabIndex={-1} className={`relative ${GUTTER} ${SCROLL_MT} focus:outline-hidden`}>
      <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-2 rounded-full bg-border" />
      <CollapsiblePanel
        title={
          <>
            Upkeep{' '}
            <span className="font-normal text-text-secondary">
              · {formatDateRange(release.from, release.to)} · {plural(prs, 'PR')}
            </span>
          </>
        }
        subtitle={
          <span className="text-sm text-text-secondary">
            {mergeByTitle(initiatives)
              .map((it) => it.title)
              .join(' · ')}
          </span>
        }
        variant="plain"
        lazy
        isExpanded={open}
        onToggle={() => setOpen((v) => !v)}
        headingLevel={4}
        headingClassName="text-sm font-semibold text-text-secondary"
        className={dashedFrameClass}
        headerClassName="px-3 py-2"
        bodyClassName="px-3 pb-3"
      >
        <PRList release={release} />
      </CollapsiblePanel>
    </li>
  )
}

interface ReleaseTimelineProps {
  items: VisibleRelease[]
  eras: ReleaseEra[]
  onArea: (label: string) => void
  activeArea: string | null
}

/**
 * Releases on a vertical axis, newest first, grouped by year with an era
 * label wherever the era changes.
 */
export function ReleaseTimeline({ items, eras, onArea, activeArea }: ReleaseTimelineProps) {
  const eraTitle = new Map(eras.map((era) => [era.id, era.title]))
  const years = groupBy(items, (item) => item.release.from.slice(0, 4))

  return (
    <TimelineAxis>
      <ol className="relative">
        {years.map(({ key: year, items: yearItems }) => (
          <li key={year} className="relative pb-8 last:pb-2">
            <TimelineYear year={year} gutter={GUTTER} level={3} />
            <ol className="flex flex-col gap-4">
              {yearItems.map((item, i) => {
                const era = item.release.era
                const showEra = era && (i === 0 || yearItems[i - 1].release.era !== era)
                return [
                  showEra && (
                    <li key={`era-${era}`} className={`${GUTTER} pt-1`}>
                      <p className={`${eyebrowClass} text-text-secondary`}>
                        Era · <span className="text-text-primary">{eraTitle.get(era) ?? era}</span>
                      </p>
                    </li>
                  ),
                  item.release.tier === 'upkeep' ? (
                    <UpkeepBand key={item.release.id} item={item} />
                  ) : (
                    <ReleaseCard key={item.release.id} item={item} index={i} onArea={onArea} activeArea={activeArea} />
                  ),
                ]
              })}
            </ol>
          </li>
        ))}
      </ol>
    </TimelineAxis>
  )
}
