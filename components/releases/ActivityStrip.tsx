'use client'

import { useMemo } from 'react'
import type { Release, ReleaseEra, ReleasesData } from '@/lib/releaseModel'
import { DAY_MS, addDaysIso, formatContentDate } from '@/lib/dates'
import { plural } from '@/lib/format'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { eyebrowClass } from '@/components/ui/textStyles'

/** Index of the week (Monday start) a YYYY-MM-DD date falls in, relative to the first week. */
function weekIndex(weeks: ReleasesData['activity'], date: string) {
  const first = Date.parse(weeks[0].week)
  return Math.floor((Date.parse(date) - first) / (7 * DAY_MS))
}

/** 0 = quiet; 1–4 = busier. Thresholds suit a personal site's PR volume. */
function level(prs: number) {
  if (prs === 0) return 0
  if (prs <= 2) return 1
  if (prs <= 5) return 2
  if (prs <= 12) return 3
  return 4
}

const LEVEL_CLASS = [
  'bg-text-secondary/15',
  'bg-accent-orange/30',
  'bg-accent-orange/55',
  'bg-accent-orange/80',
  'bg-accent-orange',
]

/** Eras alternate colors; order on the axis tells neighbors apart. */
const ERA_COLOR = [
  { bar: 'bg-accent-orange', text: 'text-accent-orange-text' },
  { bar: 'bg-accent', text: 'text-accent' },
]

const ERA_NAME_CLASS = 'flex min-h-8 items-center gap-1.5'

interface ActivityStripProps {
  activity: ReleasesData['activity']
  eras: ReleaseEra[]
  releases: Release[]
  /** Jump to an era's newest release. */
  onPick: (release: Release) => void
}

/**
 * One cell per week from the first merge to the last, shaded by how many
 * pull requests merged that week, with month labels above and era bands
 * below. The weeks are a chart, not controls (a year of them is too narrow to
 * tap); the eras named under it are the buttons that jump into the list.
 */
export function ActivityStrip({ activity, eras, releases, onPick }: ActivityStripProps) {
  const months = useMemo(() => {
    const out: { index: number; label: string }[] = []
    let last = ''
    activity.forEach(({ week }, index) => {
      // Label a month at the first week whose Thursday falls in it.
      const thursday = addDaysIso(week, 3).slice(0, 7)
      if (thursday !== last) {
        out.push({ index, label: formatContentDate(`${thursday}-01`, 'short').slice(0, 3) })
        last = thursday
      }
    })
    return out.map((month, i) => ({ ...month, span: (out[i + 1]?.index ?? activity.length) - month.index }))
  }, [activity])
  const bands = useMemo(
    () =>
      eras
        .map((era) => {
          const start = Math.max(0, weekIndex(activity, era.from))
          const end = Math.min(activity.length - 1, weekIndex(activity, era.to || activity[activity.length - 1].week))
          // Releases are newest first.
          const newest = releases.find((release) => release.era === era.id)
          return end >= start ? { ...era, start, end, newest } : null
        })
        .filter((band) => band !== null),
    [eras, activity, releases],
  )

  if (activity.length === 0) return null
  const columns = { gridTemplateColumns: `repeat(${activity.length}, minmax(0, 1fr))` }
  const total = activity.reduce((sum, { prs }) => sum + prs, 0)
  const busiest = activity.reduce((best, cell) => (cell.prs > best.prs ? cell : best), activity[0])
  const quiet = activity.filter(({ prs }) => prs === 0).length

  return (
    <figure className="mb-10 fade-in-up fade-in-up-delay-1">
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className={`${eyebrowClass} text-text-secondary`}>Pull requests per week</span>
        <span className="flex items-center gap-1.5 text-xs text-text-secondary" aria-hidden="true">
          Fewer
          {LEVEL_CLASS.map((cls) => (
            <span key={cls} className={`h-2.5 w-2.5 rounded-[2px] ${cls}`} />
          ))}
          More
        </span>
      </figcaption>
      <p className="sr-only">
        {total} pull requests over {activity.length} weeks; {quiet} weeks had none. The busiest week, starting{' '}
        {formatContentDate(busiest.week)}, had {busiest.prs}.
      </p>

      {/* Month labels. */}
      <div className="grid text-[0.65rem] text-text-secondary" style={columns} aria-hidden="true">
        {months.map(({ index, label, span }) => (
          // A label may overflow its weeks; near the right edge it overflows leftward instead.
          <span
            key={`${index}-${label}`}
            style={{ gridColumn: `${index + 1} / span ${span}` }}
            className={`flex min-w-0 ${index > activity.length - 3 ? 'justify-end' : ''}`}
          >
            <span className="whitespace-nowrap">{label}</span>
          </span>
        ))}
      </div>

      {/* Week cells. */}
      <div className="mt-1 grid gap-px sm:gap-0.5" style={columns} aria-hidden="true">
        {activity.map(({ week, prs }) => (
          <span
            key={week}
            title={`Week of ${formatContentDate(week, 'short')}: ${plural(prs, 'pull request')}`}
            className={`h-6 rounded-[2px] sm:h-8 ${LEVEL_CLASS[level(prs)]}`}
          />
        ))}
      </div>

      {/* Era bands. */}
      {bands.length > 0 && (
        // Bands are colored bars under their weeks, named in a legend that
        // wraps (a one-week era has no room for its name on a phone).
        <>
          <div className="mt-2 grid" style={columns} aria-hidden="true">
            {bands.map((band, i) => (
              <span
                key={band.id}
                style={{ gridColumn: `${band.start + 1} / ${band.end + 2}`, gridRow: 1 }}
                className={`h-1 rounded-full ${ERA_COLOR[i % ERA_COLOR.length].bar}`}
              />
            ))}
          </div>
          <ul className={`mt-1 flex flex-wrap gap-x-4 ${eyebrowClass}`} aria-label="Eras">
            {bands.map(({ id, title, newest }, i) => {
              const { bar, text } = ERA_COLOR[i % ERA_COLOR.length]
              const name = (
                <>
                  <span aria-hidden="true" className={`h-1 w-4 rounded-full ${bar}`} />
                  {title}
                </>
              )
              return (
                <li key={id} className={text}>
                  {newest ? (
                    <button
                      type="button"
                      onClick={() => onPick(newest)}
                      title={`Jump to ${newest.title}`}
                      className={`${ERA_NAME_CLASS} rounded-sm [font:inherit] tracking-[inherit] uppercase underline-offset-4 hover:underline ${focusRingClass}`}
                    >
                      {name}
                    </button>
                  ) : (
                    <span className={ERA_NAME_CLASS}>{name}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </figure>
  )
}
