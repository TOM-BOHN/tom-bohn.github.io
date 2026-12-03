'use client'

import { useMemo } from 'react'
import type { ProjectPageCard, ProjectTheme as ProjectThemeData } from '@/lib/projects'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { matchesSearch, useKeywordCounts, useListFilter } from '@/lib/useListFilter'
import { ListFilter } from '@/components/ui/ListFilter'
import { ProjectTheme } from './ProjectTheme'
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

  return (
    <PageShell>
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        actions={
          themes.length > 1 && (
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
            status={filter.active ? `${shown} of ${total} projects match` : `${total} projects in ${themes.length} themes`}
          />
          {visible.length === 0 ? (
            <EmptyState title="No projects match.">
              <button type="button" onClick={filter.clear} className="text-link hover:text-link-hover font-semibold">
                Clear the filter
              </button>
            </EmptyState>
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
