'use client'

import { useMemo } from 'react'
import { STACK_KEYWORD_MIN_PAGES, type ProjectPageCard, type ProjectTheme as ProjectThemeData } from '@/lib/projectModel'
import { useFilteredExpand } from '@/lib/useExpandedSet'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { useUrlState } from '@/lib/useUrlParam'
import { ListFilter } from '@/components/ui/ListFilter'
import { ProjectTheme } from './ProjectTheme'
import { ProjectTimeline, type TimelineEntry } from './ProjectTimeline'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'
import { NoMatches } from '@/components/ui/NoMatches'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { toggleButtonClass } from '@/components/ui/buttonStyles'

interface ProjectsPageWrapperProps {
  themes: ProjectThemeData[]
  pagesByTheme: Record<string, ProjectPageCard[]>
}

const stackOf = (page: ProjectPageCard) => page.stack

type View = 'cards' | 'timeline'
const VIEWS: { id: View; label: string }[] = [
  { id: 'cards', label: 'Cards' },
  { id: 'timeline', label: 'Timeline' },
]

const VIEW_IDS = VIEWS.map((v) => v.id)
/** Timeline only: side projects shown (default) or hidden. */
const SIDE = ['show', 'hide'] as const

export function ProjectsPageWrapper({ themes, pagesByTheme }: ProjectsPageWrapperProps) {
  const themeIds = useMemo(() => themes.map((theme) => theme.id), [themes])

  const allPages = useMemo(() => themes.flatMap((theme) => pagesByTheme[theme.id] || []), [themes, pagesByTheme])
  // Keywords are the tools and methods (each page's stack) shared by at least two projects.
  const keywords = useKeywordCounts(allPages, stackOf, STACK_KEYWORD_MIN_PAGES)
  const filter = useListFilter(useMemo(() => keywords.map(([keyword]) => keyword), [keywords]))
  // Open by default; every theme shows open while filtering.
  const open = useFilteredExpand(themeIds, filter.active)

  // While filtering, show only matching cards, and always show their themes open.
  const visible = useMemo(
    () =>
      themes
        .map((theme) => {
          const matchText = (text: string) => matchesSearch(`${text} ${theme.title}`, filter.search)
          const pages = (pagesByTheme[theme.id] || []).filter(
            (page) =>
              (!filter.keyword || page.stack.includes(filter.keyword)) &&
              matchText(`${page.title} ${page.summary} ${page.stack.join(' ')}`),
          )
          // Artifacts have no stack, so a keyword hides them; text still searches them.
          const artifacts = filter.keyword
            ? []
            : theme.artifacts.filter((artifact) => matchText(`${artifact.title} ${artifact.description ?? ''}`))
          return { theme: { ...theme, artifacts }, pages }
        })
        .filter(({ theme, pages }) => !filter.active || pages.length > 0 || theme.artifacts.length > 0),
    [themes, pagesByTheme, filter.keyword, filter.search, filter.active],
  )
  const total = allPages.length
  const shown = visible.reduce((sum, { pages }) => sum + pages.length, 0)

  // Cards (by theme) or timeline (by year), in ?view= so it survives reloads and links.
  const [view, setView] = useUrlState('view', VIEW_IDS, 'cards')
  const timeline = view === 'timeline'
  const [side, setSide] = useUrlState('side', SIDE, 'show')
  const showSide = side === 'show'
  const timelineEntries = useMemo<TimelineEntry[]>(
    () =>
      visible.flatMap(({ theme, pages }) =>
        pages.filter((page) => showSide || page.tier === 'major').map((page) => ({ page, themeTitle: theme.title })),
      ),
    [visible, showSide],
  )
  const years = allPages.map((page) => page.start?.slice(0, 4)).filter(Boolean).sort()
  const workCount = allPages.filter((page) => page.tier === 'major').length
  const span = years.length > 0 ? `, ${years[0]} to ${years[years.length - 1]}` : ''
  const idleStatus = timeline
    ? showSide
      ? `${workCount} work and ${total - workCount} side projects${span}`
      : `${workCount} work projects (side projects hidden)`
    : `${total} projects in ${themes.length} themes`
  const filteredStatus =
    timeline && !showSide
      ? `${timelineEntries.length} of ${workCount} work projects match`
      : `${shown} of ${total} projects match`
  const nothingShown = timeline ? timelineEntries.length === 0 : visible.length === 0

  return (
    <PageShell>
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        actions={
          themes.length > 1 &&
          !timeline && (
            <ExpandCollapseControls
              {...open.controls}
              expandLabel="Expand all themes"
              collapseLabel="Collapse all themes"
              disabledReason="Clear the filter to expand or collapse themes"
            />
          )
        }
        description="Products I've led at Salesforce and data science projects from my MS, grouped by theme. Each page covers the problem, how the work answers it, my role, and the sources behind it, with the code or archived copies one click away."
      />

      {themes.length === 0 ? (
        <EmptyState title="No projects listed yet." />
      ) : (
        <>
          <ListFilter
            noun="projects"
            filter={filter}
            examples={['python', 'kaggle']}
            keywords={keywords}
            status={filter.active ? filteredStatus : idleStatus}
            controls={
              <div className="flex flex-wrap items-center gap-2">
                {timeline && (
                  <button
                    type="button"
                    aria-pressed={showSide}
                    onClick={() => setSide(showSide ? 'hide' : 'show')}
                    className={`border border-border ${toggleButtonClass(showSide)}`}
                  >
                    Side projects
                  </button>
                )}
                <SegmentedControl options={VIEWS} value={view} onChange={setView} ariaLabel="Projects view" className="shrink-0" />
              </div>
            }
          />
          {nothingShown ? (
            <NoMatches noun="projects" onClear={filter.clear} />
          ) : timeline ? (
            <ProjectTimeline entries={timelineEntries} />
          ) : (
            <ScrollReveal>
              <div className="flex flex-col gap-5">
                {visible.map(({ theme, pages }) => (
                  <ProjectTheme
                    key={theme.id}
                    theme={theme}
                    pages={pages}
                    isExpanded={open.isExpanded(theme.id)}
                    onToggle={() => open.toggle(theme.id)}
                  />
                ))}
              </div>
            </ScrollReveal>
          )}
        </>
      )}
    </PageShell>
  )
}
