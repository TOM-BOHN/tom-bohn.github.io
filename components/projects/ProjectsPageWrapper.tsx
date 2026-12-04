'use client'

import { useMemo, useState } from 'react'
import type { ProjectPageCard, ProjectTheme as ProjectThemeData } from '@/lib/projects'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'
import { ListFilter } from '@/components/ui/ListFilter'
import { ProjectTheme } from './ProjectTheme'
import { ProjectTimeline, type TimelineEntry } from './ProjectTimeline'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'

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

/** Cards (by theme) or timeline (by year), kept in ?view= so it survives reloads and links. */
function useProjectsView() {
  const urlView = useUrlParam('view')
  const [picked, setPicked] = useState<View | null>(null)
  const view: View = picked ?? (urlView === 'timeline' ? 'timeline' : 'cards')
  const setView = (next: View) => {
    setPicked(next)
    replaceUrlParam('view', next === 'timeline' ? next : null)
  }
  return { view, setView }
}

/** Timeline only: side projects shown (default) or hidden, kept in ?side=hide. */
function useShowSideProjects() {
  const urlSide = useUrlParam('side')
  const [picked, setPicked] = useState<boolean | null>(null)
  const show = picked ?? urlSide !== 'hide'
  const toggle = () => {
    setPicked(!show)
    replaceUrlParam('side', show ? 'hide' : null)
  }
  return { show, toggle }
}

const TOGGLE_BUTTON = 'rounded px-3 py-1 text-xs font-semibold tracking-wide transition-colors'
const TOGGLE_ON = 'bg-accent-orange/15 text-accent-orange'
const TOGGLE_OFF = 'text-text-secondary hover:text-accent-orange'

function ViewToggle({ view, onChange }: { view: View; onChange: (next: View) => void }) {
  return (
    <div role="group" aria-label="Projects view" className="inline-flex shrink-0 rounded-md border border-border bg-bg-secondary p-0.5">
      {VIEWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={() => onChange(id)}
          className={`${TOGGLE_BUTTON} ${view === id ? TOGGLE_ON : TOGGLE_OFF}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function ProjectsPageWrapper({ themes, pagesByTheme }: ProjectsPageWrapperProps) {
  const themeIds = useMemo(() => themes.map((theme) => theme.id), [themes])
  // Open by default: the project pages are the point of the page.
  const { isExpanded, toggle, expandAll, collapseAll } = useExpandedSet(themeIds, true)

  const allPages = useMemo(() => themes.flatMap((theme) => pagesByTheme[theme.id] || []), [themes, pagesByTheme])
  // Keywords are the tools and methods (each page's stack) shared by at least two projects.
  const keywords = useKeywordCounts(allPages, stackOf, 2)
  const filter = useListFilter(useMemo(() => keywords.map(([keyword]) => keyword), [keywords]))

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

  const { view, setView } = useProjectsView()
  const timeline = view === 'timeline'
  const side = useShowSideProjects()
  const timelineEntries = useMemo<TimelineEntry[]>(
    () =>
      visible.flatMap(({ theme, pages }) =>
        pages.filter((page) => side.show || page.tier === 'major').map((page) => ({ page, themeTitle: theme.title })),
      ),
    [visible, side.show],
  )
  const years = allPages.map((page) => page.start?.slice(0, 4)).filter(Boolean).sort()
  const workCount = allPages.filter((page) => page.tier === 'major').length
  const span = years.length > 0 ? `, ${years[0]} to ${years[years.length - 1]}` : ''
  const idleStatus = timeline
    ? side.show
      ? `${workCount} work and ${total - workCount} side projects${span}`
      : `${workCount} work projects (side projects hidden)`
    : `${total} projects in ${themes.length} themes`
  const filteredStatus =
    timeline && !side.show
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
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              expandLabel="Expand all themes"
              collapseLabel="Collapse all themes"
              disabled={filter.active}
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
            examples={['python', 'kaggle']}
            query={filter.query}
            onQueryChange={filter.setQuery}
            keywords={keywords}
            keyword={filter.keyword}
            onKeyword={filter.toggleKeyword}
            active={filter.active}
            onClear={filter.clear}
            status={filter.active ? filteredStatus : idleStatus}
            controls={
              <div className="flex flex-wrap items-center gap-2">
                {timeline && (
                  <button
                    type="button"
                    aria-pressed={side.show}
                    onClick={side.toggle}
                    className={`${TOGGLE_BUTTON} border border-border ${side.show ? TOGGLE_ON : TOGGLE_OFF}`}
                  >
                    Side projects
                  </button>
                )}
                <ViewToggle view={view} onChange={setView} />
              </div>
            }
          />
          {nothingShown ? (
            <EmptyState title="No projects match.">
              <button type="button" onClick={filter.clear} className="text-link hover:text-link-hover font-semibold">
                Clear the filter
              </button>
            </EmptyState>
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
                    isExpanded={filter.active || isExpanded(theme.id)}
                    onToggle={() => toggle(theme.id)}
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
