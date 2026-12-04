'use client'

import Link from 'next/link'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ProjectPageCard } from '@/lib/projects'
import { projectStatusLabel } from '@/lib/projectStatus'
import { AboutJumpBar } from '@/components/about/AboutJumpBar'

export interface TimelineEntry {
  page: ProjectPageCard
  themeTitle: string
}

const UNDATED = 'Undated'
/** Year sections clear the site header plus the sticky year bar on a jump. */
const SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]'
/** Content starts right of the axis gutter, which holds the axis line and span bars. */
const GUTTER = 'pl-12 sm:pl-14'
/** Span bars: lane 0 starts just right of the axis; each further lane steps right. */
const LANE_X = 14
const LANE_STEP = 7
/** Lanes that fit in the gutter; further overlapping bars share the last one. */
const MAX_LANES = 4

const yearId = (year: string) => `year-${year.toLowerCase()}`
const yearOf = (date?: string) => date?.slice(0, 4) || UNDATED

const isYearOnly = (date?: string) => /^\d{4}$/.test(date ?? '')

/**
 * Newest year first; within a year, year-precision dates ('2024') before month
 * dates, then newest start, then by end (open-ended counts as latest), then by
 * title. Undated last.
 */
function compareEntries(a: TimelineEntry, b: TimelineEntry) {
  const aYear = yearOf(a.page.start)
  const bYear = yearOf(b.page.start)
  if (aYear !== bYear) {
    if (aYear === UNDATED) return 1
    if (bYear === UNDATED) return -1
    return aYear < bYear ? 1 : -1
  }
  const aYearOnly = isYearOnly(a.page.start)
  if (aYearOnly !== isYearOnly(b.page.start)) return aYearOnly ? -1 : 1
  const aStart = a.page.start ?? ''
  const bStart = b.page.start ?? ''
  if (aStart !== bStart) return aStart < bStart ? 1 : -1
  const aEnd = a.page.end ?? '9999'
  const bEnd = b.page.end ?? '9999'
  if (aEnd !== bEnd) return aEnd < bEnd ? 1 : -1
  return a.page.title.localeCompare(b.page.title)
}

interface YearGroup {
  year: string
  major: TimelineEntry[]
  minor: TimelineEntry[]
}

function groupByYear(entries: TimelineEntry[]) {
  const groups: YearGroup[] = []
  for (const entry of [...entries].sort(compareEntries)) {
    const year = yearOf(entry.page.start)
    let group = groups[groups.length - 1]
    if (group?.year !== year) groups.push((group = { year, major: [], minor: [] }))
    group[entry.page.tier].push(entry)
  }
  return groups
}

/** A major page whose work runs past the year it started (or is still going). */
function spansYears(page: ProjectPageCard) {
  if (!page.start) return false
  return !page.end || yearOf(page.end) > yearOf(page.start)
}

interface SpanBar {
  slug: string
  top: number
  height: number
  lane: number
}

/**
 * Bars along the axis for multi-year work: each runs from the year the work
 * ended (or the newest year shown, while it's ongoing) down to its entry.
 * Measured from the rendered layout, so they follow wrapping and image loads.
 */
function useSpanBars(groups: YearGroup[]) {
  const containerRef = useRef<HTMLDivElement>(null)
  const yearRefs = useRef(new Map<string, HTMLElement>())
  const dotRefs = useRef(new Map<string, HTMLElement>())
  const [bars, setBars] = useState<SpanBar[]>([])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const spans = groups.flatMap((group) => group.major.filter((entry) => spansYears(entry.page)))
    const measure = () => {
      const origin = container.getBoundingClientRect().top
      const lanesEnd: number[] = []
      const next: SpanBar[] = []
      const measured = spans
        .map(({ page }) => {
          const endYear = page.end ? yearOf(page.end) : '9999'
          // Newest year shown that isn't after the end year.
          const topGroup = groups.find((group) => group.year !== UNDATED && group.year <= endYear)
          const heading = topGroup && yearRefs.current.get(topGroup.year)
          const dot = dotRefs.current.get(page.slug)
          if (!heading || !dot) return null
          const top = heading.getBoundingClientRect().top - origin + heading.offsetHeight / 2
          const dotBox = dot.getBoundingClientRect()
          const bottom = dotBox.top - origin + dotBox.height / 2
          return bottom - top > 8 ? { slug: page.slug, top, bottom } : null
        })
        .filter((bar): bar is { slug: string; top: number; bottom: number } => bar !== null)
        .sort((a, b) => a.top - b.top || b.bottom - a.bottom)
      for (const bar of measured) {
        // First lane free at this bar's top (a little gap between bars in a lane).
        let lane = lanesEnd.findIndex((end) => end + 12 <= bar.top)
        if (lane === -1) lane = Math.min(lanesEnd.length, MAX_LANES - 1)
        lanesEnd[lane] = bar.bottom
        next.push({ slug: bar.slug, top: bar.top, height: bar.bottom - bar.top, lane })
      }
      setBars(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [groups])

  const setRef = (map: Map<string, HTMLElement>, key: string) => (el: HTMLElement | null) => {
    if (el) map.set(key, el)
    else map.delete(key)
  }
  return {
    containerRef,
    bars,
    yearRef: (year: string) => setRef(yearRefs.current, year),
    dotRef: (slug: string) => setRef(dotRefs.current, slug),
  }
}

function Thumbnail({ src, className }: { src: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(event) => {
        event.currentTarget.style.display = 'none'
      }}
      className={`shrink-0 rounded-md border border-border object-cover bg-bg-secondary ${className}`}
    />
  )
}

/** Work project: a full entry on the axis with thumbnail and summary. */
function MajorItem({ entry, dotRef }: { entry: TimelineEntry; dotRef: (el: HTMLElement | null) => void }) {
  const { page, themeTitle } = entry
  return (
    <li className={`relative ${GUTTER}`}>
      <span
        ref={dotRef}
        aria-hidden="true"
        className="absolute left-[3px] top-6 h-3 w-3 rounded-full border-2 border-accent-orange bg-bg-primary"
      />
      <Link
        href={`/projects/${page.slug}/`}
        className="@container group block min-w-0 rounded-lg border border-accent-orange/40 bg-bg-secondary/70 p-3 sm:p-4 hover:border-accent-orange transition-colors"
      >
        {/* Narrow card: thumbnail above the text. From 24rem up: text left, thumbnail right. */}
        <span className="flex flex-col-reverse gap-3 @sm:flex-row @sm:items-start @lg:gap-4">
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[0.7rem] uppercase tracking-widest text-accent-orange">
              {projectStatusLabel(page.status)}
              {page.period && <span className="text-text-secondary"> · {page.period}</span>}
            </span>
            <span className="block text-balance text-base @xs:text-lg font-semibold leading-snug text-text-primary group-hover:text-accent-orange transition-colors">
              {page.title}
              {/* A no-break space keeps the arrow with the last word. */}
              <span aria-hidden="true">{'\u00a0'}→</span>
            </span>
            <span className="mt-1 text-sm text-text-secondary line-clamp-2">{page.summary}</span>
            <span className="mt-1 block text-xs uppercase tracking-wider text-text-secondary/80">{themeTitle}</span>
          </span>
          {page.hero && <Thumbnail src={page.hero} className="h-16 w-28 @sm:h-14 @sm:w-20 @lg:h-20 @lg:w-32" />}
        </span>
      </Link>
    </li>
  )
}

/** Data science or side project: a compact row beside the work entries. */
function MinorItem({ entry }: { entry: TimelineEntry }) {
  const { page, themeTitle } = entry
  return (
    <li>
      <Link
        href={`/projects/${page.slug}/`}
        className="group flex min-w-0 items-center gap-3 rounded-md px-2 py-1.5 hover:bg-bg-secondary/70 transition-colors"
      >
        {page.hero && <Thumbnail src={page.hero} className="h-8 w-12" />}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium leading-snug text-text-primary group-hover:text-accent-orange transition-colors">
            {page.title}
          </span>
          <span className="block text-xs text-text-secondary">
            {themeTitle}
            {page.period && <> · {page.period}</>}
            {page.status === 'active' && <> · {projectStatusLabel(page.status)}</>}
          </span>
        </span>
      </Link>
    </li>
  )
}

/**
 * Project pages on a vertical timeline, newest first and grouped by the year
 * each one started. When the timeline itself is at least 56rem wide (a
 * container query, so the site sidebar counts), every year uses the same two
 * fixed columns:
 * work projects on the left, anchoring the axis (with a bar for multi-year
 * spans), and data science and side projects on the right as compact rows.
 * An empty column stays blank, so the work column never changes width.
 * Narrower, the columns stack, work first. A sticky bar of year links jumps between years.
 */
export function ProjectTimeline({ entries }: { entries: TimelineEntry[] }) {
  const groups = useMemo(() => groupByYear(entries), [entries])
  const jumpItems = useMemo(
    () => groups.map(({ year }) => ({ href: `#${yearId(year)}`, label: year })),
    [groups],
  )
  const { containerRef, bars, yearRef, dotRef } = useSpanBars(groups)

  return (
    <div>
      {groups.length > 1 && (
        <AboutJumpBar key={jumpItems.map((item) => item.href).join()} items={jumpItems} label="Jump to year" />
      )}
      <div ref={containerRef} className="@container relative">
        {/* The axis. */}
        <span aria-hidden="true" className="absolute bottom-0 left-2 top-0 w-0.5 bg-border/70" />
        {bars.map((bar) => {
          const left = LANE_X + bar.lane * LANE_STEP
          return (
            <span key={bar.slug} aria-hidden="true">
              <span
                className="absolute w-1 rounded-full bg-accent-orange/60"
                style={{ top: bar.top, height: bar.height, left }}
              />
              {/* Tick joining the bar's foot to its entry's dot on the axis. */}
              <span
                className="absolute h-0.5 bg-accent-orange/60"
                style={{ top: bar.top + bar.height - 1, left: 12, width: left - 12 + 4 }}
              />
            </span>
          )
        })}
        <ol className="relative">
          {groups.map(({ year, major, minor }) => (
            <li key={year} className="relative pb-10 last:pb-2">
              <div className={`relative mb-4 flex items-baseline gap-3 ${GUTTER}`}>
                {/* Year marker on the axis. */}
                <span
                  aria-hidden="true"
                  className="absolute left-0.5 top-1.5 h-4 w-4 rounded-full bg-accent-orange ring-4 ring-bg-primary"
                />
                <h2 ref={yearRef(year)} id={yearId(year)} className={`${SCROLL_MT} font-mono text-xl font-bold text-text-primary`}>
                  {year}
                </h2>
                <p className="text-xs uppercase tracking-wider text-text-secondary">
                  {[
                    major.length > 0 && `${major.length} work`,
                    minor.length > 0 && `${minor.length} side`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="grid gap-4 @4xl:grid-cols-[minmax(26rem,3fr)_minmax(0,2fr)] @4xl:gap-6">
                {major.length > 0 ? (
                  <ol className="flex flex-col gap-3" aria-label={`Work projects started in ${year}`}>
                    {major.map((entry) => (
                      <MajorItem key={entry.page.slug} entry={entry} dotRef={dotRef(entry.page.slug)} />
                    ))}
                  </ol>
                ) : (
                  // Keeps the side projects in the right column on wide screens.
                  <div aria-hidden="true" className="hidden @4xl:block" />
                )}
                {minor.length > 0 && (
                  <div className={`${GUTTER} @4xl:pl-0`}>
                    <div className="rounded-lg border border-dashed border-border/80 p-2">
                      <h3 className="px-2 pb-1 pt-0.5 font-mono text-[0.7rem] uppercase tracking-widest text-text-secondary">
                        Side projects
                      </h3>
                      <ol className="flex flex-col">
                        {minor.map((entry) => (
                          <MinorItem key={entry.page.slug} entry={entry} />
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
