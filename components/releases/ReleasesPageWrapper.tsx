'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  RELEASE_AREA_LABEL,
  tierRank,
  type Release,
  type ReleaseInitiative,
  type ReleasesData,
  type ReleaseTier,
} from '@/lib/releaseModel'
import { formatContentMonth } from '@/lib/dates'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'
import { ListFilter } from '@/components/ui/ListFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ActivityStrip } from './ActivityStrip'
import { GrowthChart, InvestmentImpactChart } from './ReleaseCharts'
import { PipelineDiagrams } from './PipelineDiagrams'
import { AboutJumpBar } from '@/components/about/AboutJumpBar'
import { SectionHeading } from '@/components/ui/SectionHeading'

/** The page's three sections, in the sticky "On this page" bar (as on About). */
const OUTLINE = [
  { href: '#releases', label: 'Releases' },
  { href: '#by-the-numbers', label: 'By the Numbers' },
  { href: '#how-it-ships', label: 'How the Site Ships' },
]

/** Section tops clear the site header plus the sticky jump bar. */
const SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]'
import { ReleaseTimeline, releaseAnchor, type VisibleRelease } from './ReleaseTimeline'

/** How much to show: each level includes the tiers above it. */
type Show = 'highlights' | 'notable' | 'all'
const SHOWS: { id: Show; label: string; min: ReleaseTier }[] = [
  { id: 'highlights', label: 'Highlights', min: 'major' },
  { id: 'notable', label: 'Notable', min: 'improvement' },
  { id: 'all', label: 'Everything', min: 'upkeep' },
]

/** Significance level, kept in ?show= (default: notable, which tells the whole story without upkeep). */
function useShow() {
  const urlShow = useUrlParam('show')
  const [picked, setPicked] = useState<Show | null>(null)
  const show: Show = picked ?? (SHOWS.some((s) => s.id === urlShow) ? (urlShow as Show) : 'notable')
  const setShow = (next: Show) => {
    setPicked(next)
    replaceUrlParam('show', next === 'notable' ? null : next)
  }
  return { show, setShow }
}

const TOGGLE_BUTTON = 'rounded px-3 py-1 text-xs font-semibold tracking-wide transition-colors'
const TOGGLE_ON = 'bg-accent-orange/15 text-accent-orange'
const TOGGLE_OFF = 'text-text-secondary hover:text-accent-orange'

function ShowToggle({ show, onChange }: { show: Show; onChange: (next: Show) => void }) {
  return (
    <div role="group" aria-label="Significance" className="inline-flex shrink-0 rounded-md border border-border bg-bg-secondary p-0.5">
      {SHOWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={show === id}
          onClick={() => onChange(id)}
          className={`${TOGGLE_BUTTON} ${show === id ? TOGGLE_ON : TOGGLE_OFF}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** Area labels an initiative counts under (dependency and docs work are filtered by significance instead). */
const areaLabels = (it: ReleaseInitiative) =>
  it.areas.filter((area) => area !== 'deps' && area !== 'docs').map((area) => RELEASE_AREA_LABEL[area])

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    // Label first in the markup (dt before dd), number first on screen.
    <div className="flex flex-col-reverse rounded-lg border border-border bg-bg-secondary/70 px-3 py-2.5">
      <dt className="text-xs uppercase tracking-wider text-text-secondary">{label}</dt>
      <dd className="font-mono text-2xl font-bold tabular-nums text-text-primary">{value}</dd>
    </div>
  )
}

export function ReleasesPageWrapper({ data }: { data: ReleasesData }) {
  const { releases, activity, eras, totals } = data
  const { show, setShow } = useShow()
  const minRank = tierRank(SHOWS.find((s) => s.id === show)!.min)

  const shownByTier = useMemo(
    () => releases.flatMap((r) => r.initiatives).filter((it) => tierRank(it.tier) >= minRank),
    [releases, minRank],
  )
  const keywords = useKeywordCounts(shownByTier, areaLabels)
  const filter = useListFilter(useMemo(() => keywords.map(([k]) => k), [keywords]))

  const visible = useMemo<VisibleRelease[]>(
    () =>
      releases
        .map((release) => ({
          release,
          initiatives: release.initiatives.filter(
            (it) =>
              tierRank(it.tier) >= minRank &&
              (!filter.keyword || areaLabels(it).includes(filter.keyword)) &&
              matchesSearch(
                `${release.title} ${release.summary ?? ''} ${it.title} ${areaLabels(it).join(' ')} ${it.prs
                  .map((pr) => `#${pr.number} ${pr.title}`)
                  .join(' ')}`,
                filter.search,
              ),
          ),
        }))
        .filter(({ initiatives }) => initiatives.length > 0),
    [releases, minRank, filter.keyword, filter.search],
  )

  // Jumping from the heatmap to a release the current view hides widens the
  // view first, then scrolls once the release has rendered.
  const pending = useRef<string | null>(null)
  const scrollTo = (id: string) =>
    document.getElementById(releaseAnchor(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  useEffect(() => {
    if (pending.current && document.getElementById(releaseAnchor(pending.current))) {
      scrollTo(pending.current)
      pending.current = null
    }
  }, [visible])
  const jumpTo = (release: Release) => {
    if (visible.some((v) => v.release.id === release.id)) {
      scrollTo(release.id)
      return
    }
    pending.current = release.id
    filter.clear()
    setShow('all')
  }

  const latest = releases[0]
  const activeMonths = new Set(activity.filter((w) => w.prs > 0).map((w) => w.week.slice(0, 7))).size
  const status = `${visible.length} of ${releases.length} releases${filter.active ? ' match' : ''}`

  return (
    <PageShell>
      <PageHeader
        title="RELEASE NOTES"
        spacing="compact"
        description="My site's release notes cover every pull request merged since January 2026, grouped into releases and ranked from milestones to upkeep. The releases come first with filters, then the numbers behind them and how a change ships."
      />

      {releases.length === 0 ? (
        <EmptyState title="No releases yet." />
      ) : (
        <>
          <AboutJumpBar items={OUTLINE} />

          <section id="releases" aria-labelledby="releases-heading" className={SCROLL_MT}>
            <SectionHeading id="releases-heading" className="mb-6">
              RELEASES
            </SectionHeading>
            {/* The weeks and eras first: they set the time frame for the releases below. */}
            <ActivityStrip activity={activity} eras={eras} releases={releases} onPick={jumpTo} />
            <ListFilter
              noun="releases"
              examples={['xanga', 'timeline']}
              keywordNoun="areas"
              query={filter.query}
              onQueryChange={filter.setQuery}
              keywords={keywords}
              keyword={filter.keyword}
              onKeyword={filter.toggleKeyword}
              active={filter.active}
              onClear={filter.clear}
              status={status}
              controls={<ShowToggle show={show} onChange={setShow} />}
            />
            {visible.length === 0 ? (
              <EmptyState title="No releases match.">
                <button type="button" onClick={filter.clear} className="text-link hover:text-link-hover font-semibold">
                  Clear the filter
                </button>
              </EmptyState>
            ) : (
              <ReleaseTimeline items={visible} eras={eras} onArea={filter.toggleKeyword} activeArea={filter.keyword} />
            )}
          </section>

          <hr className="gradient-divider" />

          <section id="by-the-numbers" aria-labelledby="by-the-numbers-heading" className={SCROLL_MT}>
            <SectionHeading id="by-the-numbers-heading" className="mb-6">
              BY THE NUMBERS
            </SectionHeading>
            <div className="@container mb-8">
              <dl className="grid grid-cols-2 gap-3 @md:grid-cols-3 @3xl:grid-cols-6">
                <Stat value={totals.prs} label="Pull requests" />
                <Stat value={totals.releases} label="Releases" />
                <Stat value={activeMonths} label={`Months active since ${formatContentMonth(totals.firstMerge)?.split(' ')[0]}`} />
                <Stat value={latest.growth.routes} label="Pages" />
                <Stat value={latest.growth.projects} label="Project pages" />
                <Stat value={latest.growth.posts} label="Blog posts" />
              </dl>
            </div>
            <div className="@container">
              <div className="grid gap-4 @3xl:grid-cols-2">
                <GrowthChart releases={releases} />
                <InvestmentImpactChart releases={releases} />
              </div>
            </div>
          </section>

          <hr className="gradient-divider" />

          <section id="how-it-ships" aria-labelledby="how-it-ships-heading" className={SCROLL_MT}>
            <SectionHeading id="how-it-ships-heading" className="mb-3">
              HOW THE SITE SHIPS
            </SectionHeading>
            <PipelineDiagrams />
          </section>
        </>
      )}
    </PageShell>
  )
}
