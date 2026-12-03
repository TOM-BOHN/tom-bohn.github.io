'use client'

import Link from 'next/link'
import { useMemo } from 'react'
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

const yearId = (year: string) => `year-${year.toLowerCase()}`

/** Newest first by start, then by end (open-ended counts as latest); undated last. */
function compareEntries(a: TimelineEntry, b: TimelineEntry) {
  const aStart = a.page.start ?? ''
  const bStart = b.page.start ?? ''
  if (aStart !== bStart) return aStart < bStart ? 1 : -1
  const aEnd = a.page.end ?? '9999'
  const bEnd = b.page.end ?? '9999'
  if (aEnd !== bEnd) return aEnd < bEnd ? 1 : -1
  return a.page.title.localeCompare(b.page.title)
}

function groupByYear(entries: TimelineEntry[]) {
  const groups: { year: string; entries: TimelineEntry[] }[] = []
  for (const entry of [...entries].sort(compareEntries)) {
    const year = entry.page.start?.slice(0, 4) || UNDATED
    const last = groups[groups.length - 1]
    if (last?.year === year) last.entries.push(entry)
    else groups.push({ year, entries: [entry] })
  }
  return groups
}

function TimelineItem({ entry }: { entry: TimelineEntry }) {
  const { page, themeTitle } = entry
  return (
    <li className="relative pl-8 sm:pl-10">
      {/* Dot on the axis at the entry's start. */}
      <span
        aria-hidden="true"
        className="absolute left-[-5px] top-5 h-2.5 w-2.5 rounded-full border-2 border-accent-orange bg-bg-primary"
      />
      <Link
        href={`/projects/${page.slug}/`}
        className="group flex min-w-0 items-start gap-3 sm:gap-4 rounded-lg border border-border bg-bg-secondary/60 p-3 hover:border-accent-orange transition-colors"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-[0.7rem] uppercase tracking-widest text-accent-orange">
            {projectStatusLabel(page.status)}
            {page.period && <span className="text-text-secondary"> · {page.period}</span>}
          </span>
          <span className="block font-semibold leading-snug text-text-primary group-hover:text-accent-orange transition-colors">
            {page.title} <span aria-hidden="true">→</span>
          </span>
          <span className="block text-sm text-text-secondary">{themeTitle}</span>
        </span>
        {page.hero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={page.hero}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
            className="h-12 w-16 sm:h-14 sm:w-24 shrink-0 rounded-md border border-border object-cover bg-bg-secondary"
          />
        )}
      </Link>
    </li>
  )
}

/**
 * Project pages on a vertical timeline, newest first and grouped by the year
 * each one started, with a sticky bar of year links for jumping between them.
 */
export function ProjectTimeline({ entries }: { entries: TimelineEntry[] }) {
  const groups = useMemo(() => groupByYear(entries), [entries])
  const jumpItems = useMemo(
    () => groups.map(({ year }) => ({ href: `#${yearId(year)}`, label: year })),
    [groups],
  )

  return (
    <div>
      {groups.length > 1 && <AboutJumpBar key={jumpItems.map((item) => item.href).join()} items={jumpItems} label="Jump to year" />}
      <ol className="relative ml-2 border-l-2 border-border/70">
        {groups.map(({ year, entries: yearEntries }) => (
          <li key={year} className="relative pb-8 last:pb-2">
            <div className="relative mb-4 flex items-baseline gap-3 pl-8 sm:pl-10">
              {/* Year marker on the axis. */}
              <span
                aria-hidden="true"
                className="absolute left-[-9px] top-1.5 h-4 w-4 rounded-full bg-accent-orange ring-4 ring-bg-primary"
              />
              <h2 id={yearId(year)} className={`${SCROLL_MT} font-mono text-xl font-bold text-text-primary`}>
                {year}
              </h2>
              <p className="text-xs uppercase tracking-wider text-text-secondary">
                {yearEntries.length} {yearEntries.length === 1 ? 'project' : 'projects'}
              </p>
            </div>
            <ol className="flex flex-col gap-3">
              {yearEntries.map((entry) => (
                <TimelineItem key={entry.page.slug} entry={entry} />
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  )
}
