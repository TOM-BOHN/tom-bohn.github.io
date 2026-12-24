'use client'

import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { RELEASE_GROWTH_LABEL, areaLabels, tierRank, type Release, type ReleasesData, type ReleaseTier } from '@/lib/releaseModel'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { useUrlState } from '@/lib/useUrlParam'
import { useOnDemand } from '@/lib/onDemand'
import { plural } from '@/lib/format'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'
import { ListFilter } from '@/components/ui/ListFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { NoMatches } from '@/components/ui/NoMatches'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ActivityStrip } from './ActivityStrip'
import { GrowthChart } from './GrowthChart'
import { InvestmentImpactChart } from './InvestmentImpactChart'
import { PipelineDiagrams } from './PipelineDiagrams'
import { JumpBar } from '@/components/ui/JumpBar'
import { JUMP_BAR_SCROLL_MT } from '@/components/ui/scrollOffsets'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { prTitles } from './prTitles'
import { ReleaseTimeline, releaseAnchor, type VisibleRelease } from './ReleaseTimeline'
import { panelFrameClass } from '@/components/ui/cardStyles'

/** The page's three sections, in the sticky "On this page" bar (as on About). */
const OUTLINE = [
  { href: '#releases', label: 'Releases' },
  { href: '#by-the-numbers', label: 'By the Numbers' },
  { href: '#how-it-ships', label: 'How the Site Ships' },
]

/** How much to show: each level includes the tiers above it. */
type Show = 'highlights' | 'notable' | 'all'
const SHOWS: { id: Show; label: string; min: ReleaseTier }[] = [
  { id: 'highlights', label: 'Highlights', min: 'major' },
  { id: 'notable', label: 'Notable', min: 'improvement' },
  { id: 'all', label: 'Everything', min: 'upkeep' },
]

const SHOW_IDS = SHOWS.map((s) => s.id)

/** How many releases show before "Show older"; the page grows with every deploy, its first view doesn't. */
const LATEST = 6

/** Growth counts shown as stats (badges belong to the Hub). */
const LATEST_STATS = ['routes', 'projects', 'posts'] as const

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    // Label first in the markup (dt before dd), number first on screen.
    // theme-plain: in Xanga the number sits straight in the page box.
    <div className={`${panelFrameClass} theme-plain flex flex-col-reverse border-border px-3 py-2.5`}>
      <dt className="text-xs uppercase tracking-wider text-text-secondary">{label}</dt>
      <dd className="font-mono text-2xl font-bold tabular-nums text-text-primary">{value}</dd>
    </div>
  )
}

export function ReleasesPageWrapper({ data }: { data: ReleasesData }) {
  const { releases, activity, eras, totals } = data
  // Significance level, in ?show= (default: notable, which tells the whole story without upkeep).
  const [show, setShow] = useUrlState('show', SHOW_IDS, 'notable')
  const minRank = tierRank(SHOWS.find((s) => s.id === show)!.min)

  const shownByTier = useMemo(
    () => releases.flatMap((r) => r.initiatives).filter((it) => tierRank(it.tier) >= minRank),
    [releases, minRank],
  )
  const keywords = useKeywordCounts(shownByTier, areaLabels)
  const filter = useListFilter(useMemo(() => keywords.map(([k]) => k), [keywords]))

  const titles = useOnDemand(prTitles, filter.search !== '')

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
                  .map((number) => `#${number} ${titles?.[number] ?? ''}`)
                  .join(' ')}`,
                filter.search,
              ),
          ),
        }))
        .filter(({ initiatives }) => initiatives.length > 0),
    [releases, minRank, filter.keyword, filter.search, titles],
  )

  // The latest few first; a filter searches them all, so it shows all it finds.
  const [older, setOlder] = useState(false)
  const shown = older || filter.active ? visible : visible.slice(0, LATEST)
  const olderCount = visible.length - shown.length

  // Going to a release the current view hides widens the view first, then
  // scrolls (and moves focus) once the release has rendered.
  const pending = useRef<{ id: string; scroll: boolean } | null>(null)
  const goTo = ({ id, scroll }: { id: string; scroll: boolean }) => {
    const card = document.getElementById(releaseAnchor(id))
    if (scroll) card?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    card?.focus({ preventScroll: true })
    return Boolean(card)
  }
  useEffect(() => {
    if (pending.current && goTo(pending.current)) pending.current = null
  }, [shown])
  const jumpTo = (release: Release) => {
    if (goTo({ id: release.id, scroll: true })) return
    pending.current = { id: release.id, scroll: true }
    setOlder(true)
    if (visible.some((v) => v.release.id === release.id)) return
    filter.clear()
    setShow('all')
  }
  // The button goes away once pressed, so focus moves to the first release it reveals.
  const showOlder = () => {
    pending.current = { id: visible[LATEST].release.id, scroll: false }
    setOlder(true)
  }

  // A link to one release (#release-2026-12-b) opens it even when the first view leaves it out.
  const openLinked = useEffectEvent(() => {
    const linked = releases.find((release) => `#${releaseAnchor(release.id)}` === window.location.hash)
    if (linked) jumpTo(linked)
  })
  useEffect(() => {
    // A frame later: the page's first view is drawn, then widened if the link needs it.
    const frame = requestAnimationFrame(openLinked)
    window.addEventListener('hashchange', openLinked)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', openLinked)
    }
  }, [])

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
          <JumpBar items={OUTLINE} />

          <section id="releases" aria-labelledby="releases-heading" className={JUMP_BAR_SCROLL_MT}>
            <SectionHeading id="releases-heading" className="mb-6">
              RELEASES
            </SectionHeading>
            {/* The weeks and eras first: they set the time frame for the releases below. */}
            <ActivityStrip activity={activity} eras={eras} releases={releases} onPick={jumpTo} />
            <ListFilter
              noun="releases"
              filter={filter}
              examples={['xanga', 'timeline']}
              keywordNoun="areas"
              keywords={keywords}
              status={status}
              controls={<SegmentedControl options={SHOWS} value={show} onChange={setShow} ariaLabel="Significance" className="shrink-0" />}
            />
            {visible.length === 0 ? (
              <NoMatches noun="releases" onClear={filter.clear} />
            ) : (
              <ReleaseTimeline items={shown} eras={eras} onArea={filter.toggleKeyword} activeArea={filter.keyword} />
            )}
            {olderCount > 0 && (
              <div className="mt-4 text-center">
                <button type="button" onClick={showOlder} className={secondaryButtonClass}>
                  Show {plural(olderCount, 'older release')}
                </button>
              </div>
            )}
          </section>

          <hr className="gradient-divider" />

          <section id="by-the-numbers" aria-labelledby="by-the-numbers-heading" className={JUMP_BAR_SCROLL_MT}>
            <SectionHeading id="by-the-numbers-heading" className="mb-6">
              BY THE NUMBERS
            </SectionHeading>
            <div className="@container mb-8">
              <dl className="grid grid-cols-2 gap-3 @md:grid-cols-3 @3xl:grid-cols-6">
                <Stat value={totals.prs} label="Pull requests" />
                <Stat value={totals.releases} label="Releases" />
                <Stat value={activeMonths} label="Months active" />
                {LATEST_STATS.map((key) => (
                  <Stat key={key} value={latest.growth[key]} label={RELEASE_GROWTH_LABEL[key]} />
                ))}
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

          <section id="how-it-ships" aria-labelledby="how-it-ships-heading" className={JUMP_BAR_SCROLL_MT}>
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
