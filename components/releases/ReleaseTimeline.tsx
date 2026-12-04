'use client'

import { useState } from 'react'
import {
  RELEASE_AREA_LABEL,
  RELEASE_KIND_LABEL,
  RELEASE_TIER_LABEL,
  type Release,
  type ReleaseEra,
  type ReleaseInitiative,
  type ReleaseTier,
  tierRank,
} from '@/lib/releaseModel'
import { formatDateRange } from '@/lib/dates'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'
import { TagChip } from '@/components/blog/TagChip'
import { BeforeAfter } from './BeforeAfter'

/** A release, with the initiatives that pass the current filter. */
export interface VisibleRelease {
  release: Release
  initiatives: ReleaseInitiative[]
}

export const releaseAnchor = (id: string) => `release-${id}`

/** Release anchors clear the site header and the sticky jump bar. */
const SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]'
/** Content starts right of the axis gutter. */
const GUTTER = 'pl-10 sm:pl-12'
/** Node centers sit on the axis line at left: 0.5rem + 1px. */
const AXIS_CENTER = 9

const TIER_TEXT: Record<ReleaseTier, string> = {
  milestone: 'text-accent-orange',
  major: 'text-accent-orange',
  improvement: 'text-accent',
  polish: 'text-text-secondary',
  upkeep: 'text-text-secondary',
}

const CARD_BORDER: Record<ReleaseTier, string> = {
  milestone: 'border-accent-orange/70',
  major: 'border-accent-orange/40',
  improvement: 'border-accent/40',
  polish: 'border-border',
  upkeep: 'border-border',
}

/**
 * The release's dot on the axis. Size shows how much work went in
 * (investment, relative to the biggest release); style shows its tier.
 */
function ReleaseNode({ release }: { release: Release }) {
  const size = Math.round(12 + release.investment * 14)
  const tier = release.tier
  const style =
    tier === 'milestone'
      ? 'bg-accent-orange text-on-accent-orange'
      : tier === 'major'
        ? 'border-[3px] border-accent-orange bg-bg-primary'
        : tier === 'improvement'
          ? 'border-2 border-accent bg-bg-primary'
          : 'border-2 border-border bg-bg-primary'
  return (
    <span
      aria-hidden="true"
      className={`absolute flex items-center justify-center rounded-full ring-4 ring-bg-primary ${style}`}
      style={{ width: size, height: size, left: AXIS_CENTER - size / 2, top: 22 - size / 2 }}
    >
      {tier === 'milestone' && <span className="text-[0.6rem] leading-none">★</span>}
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
          <span aria-hidden="true" className={`shrink-0 ${TIER_TEXT[it.tier]}`}>
            {it.tier === 'milestone' ? '★' : it.tier === 'major' ? '◆' : '•'}
          </span>
          <span className="min-w-0 text-text-primary">
            {it.title}
            <span className="text-text-secondary">
              {' '}
              · {it.tier === 'milestone' || it.tier === 'major' ? RELEASE_TIER_LABEL[it.tier] : RELEASE_KIND_LABEL[it.kind]}
              {it.prs.length > 1 && ` · ${it.prs.length} PRs`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Every PR in the release, including ones the current filter hides from the summary. */
function PullRequests({ initiatives }: { initiatives: ReleaseInitiative[] }) {
  const [open, setOpen] = useState(false)
  const prs = initiatives.flatMap((it) => it.prs).sort((a, b) => a.number - b.number)
  return (
    <CollapsiblePanel
      title={`Pull requests (${prs.length})`}
      isExpanded={open}
      onToggle={() => setOpen((v) => !v)}
      headingLevel={5}
      headingClassName="text-sm font-semibold text-text-secondary"
      className="mt-3 border-t border-border/70"
      headerClassName="pt-2"
      bodyClassName="pb-1"
    >
      <ul className="space-y-1 pl-9 text-sm">
        {prs.map((pr) => (
          <li key={pr.number} className="flex gap-2">
            <SmartLink href={pr.url} className="shrink-0 font-mono text-link hover:text-link-hover">
              #{pr.number}
            </SmartLink>
            <span className="min-w-0 text-text-secondary">{pr.title}</span>
          </li>
        ))}
      </ul>
    </CollapsiblePanel>
  )
}

interface ReleaseItemProps {
  item: VisibleRelease
  onArea: (label: string) => void
  activeArea: string | null
}

function ReleaseCard({ item, onArea, activeArea }: ReleaseItemProps) {
  const { release, initiatives } = item
  const prCount = initiatives.reduce((n, it) => n + it.prs.length, 0)
  const totalPRs = release.initiatives.reduce((n, it) => n + it.prs.length, 0)
  const hidden = release.initiatives.length - initiatives.length
  // The areas the shown work touches most, at most four.
  const areaCounts = new Map<string, number>()
  for (const it of initiatives)
    for (const area of it.areas)
      if (area !== 'deps' && area !== 'docs') areaCounts.set(RELEASE_AREA_LABEL[area], (areaCounts.get(RELEASE_AREA_LABEL[area]) ?? 0) + it.prs.length)
  const areas = [...areaCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([label]) => label)
  return (
    <li id={releaseAnchor(release.id)} className={`relative ${GUTTER} ${SCROLL_MT}`}>
      <ReleaseNode release={release} />
      <article className={`rounded-lg border bg-bg-secondary/70 p-3 sm:p-4 ${CARD_BORDER[release.tier]}`}>
        <p className="font-mono text-[0.7rem] uppercase tracking-widest">
          <span className={TIER_TEXT[release.tier]}>{RELEASE_TIER_LABEL[release.tier]}</span>
          <span className="text-text-secondary">
            {' '}
            · {formatDateRange(release.from, release.to)} · {totalPRs} PR{totalPRs === 1 ? '' : 's'}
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
        {release.screenshots && <BeforeAfter shots={release.screenshots} />}
        <InitiativeList initiatives={initiatives} />
        {hidden > 0 && (
          <p className="mt-2 text-xs text-text-secondary">
            + {hidden} smaller change{hidden === 1 ? '' : 's'} ({totalPRs - prCount} PR{totalPRs - prCount === 1 ? '' : 's'}) not shown
          </p>
        )}
        <PullRequests initiatives={release.initiatives} />
      </article>
    </li>
  )
}

/** Upkeep-only stretches: a thin band on the axis, not a full card. */
function UpkeepBand({ item }: { item: VisibleRelease }) {
  const [open, setOpen] = useState(false)
  const { release, initiatives } = item
  const prs = initiatives.flatMap((it) => it.prs).sort((a, b) => a.number - b.number)
  return (
    <li id={releaseAnchor(release.id)} className={`relative ${GUTTER} ${SCROLL_MT}`}>
      <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-2 rounded-full bg-border" />
      <CollapsiblePanel
        title={
          <>
            Upkeep <span className="font-normal text-text-secondary">· {formatDateRange(release.from, release.to)} · {prs.length} PRs</span>
          </>
        }
        subtitle={
          <span className="text-sm text-text-secondary">
            {mergeByTitle(initiatives)
              .map((it) => it.title)
              .join(' · ')}
          </span>
        }
        isExpanded={open}
        onToggle={() => setOpen((v) => !v)}
        headingLevel={4}
        headingClassName="text-sm font-semibold text-text-secondary"
        className="rounded-lg border border-dashed border-border/80"
        headerClassName="px-3 py-2"
        bodyClassName="px-3 pb-3"
      >
        <ul className="space-y-1 pl-9 text-sm">
          {prs.map((pr) => (
            <li key={pr.number} className="flex gap-2">
              <SmartLink href={pr.url} className="shrink-0 font-mono text-link hover:text-link-hover">
                #{pr.number}
              </SmartLink>
              <span className="min-w-0 text-text-secondary">{pr.title}</span>
            </li>
          ))}
        </ul>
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
  const years: { year: string; items: VisibleRelease[] }[] = []
  for (const item of items) {
    const year = item.release.from.slice(0, 4)
    const last = years[years.length - 1]
    if (last?.year === year) last.items.push(item)
    else years.push({ year, items: [item] })
  }

  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute bottom-0 left-2 top-0 w-0.5 bg-border/70" />
      <ol className="relative">
        {years.map(({ year, items: yearItems }) => (
          <li key={year} className="relative pb-8 last:pb-2">
            <div className={`relative mb-4 ${GUTTER}`}>
              <span
                aria-hidden="true"
                className="absolute left-0.5 top-1.5 h-4 w-4 rounded-full bg-accent-orange ring-4 ring-bg-primary"
              />
              <h3 className="font-mono text-xl font-bold text-text-primary">{year}</h3>
            </div>
            <ol className="flex flex-col gap-4">
              {yearItems.map((item, i) => {
                const era = item.release.era
                const showEra = era && (i === 0 || yearItems[i - 1].release.era !== era)
                return [
                  showEra && (
                    <li key={`era-${era}`} className={`${GUTTER} pt-1`}>
                      <p className="font-mono text-[0.7rem] uppercase tracking-widest text-text-secondary">
                        Era · <span className="text-text-primary">{eraTitle.get(era) ?? era}</span>
                      </p>
                    </li>
                  ),
                  item.release.tier === 'upkeep' ? (
                    <UpkeepBand key={item.release.id} item={item} />
                  ) : (
                    <ReleaseCard key={item.release.id} item={item} onArea={onArea} activeArea={activeArea} />
                  ),
                ]
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  )
}
