'use client'

import { useMemo } from 'react'
import type { Link } from '@/lib/links'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { matchesSearch, useListFilter } from '@/lib/useListFilter'
import { ListFilter } from '@/components/ui/ListFilter'
import { LinksSection } from './LinksSection'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'
import { textButtonClass } from '@/components/ui/buttonStyles'

export interface LinkSectionData {
  id: string
  title: string
  links: Link[]
}

export function LinksPageWrapper({ sections }: { sections: LinkSectionData[] }) {
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections])
  const { isExpanded, toggle, expandAll, collapseAll } = useExpandedSet(sectionIds, true)
  // Keywords are the workflow groups, each counted by its number of links.
  const groups = useMemo(
    () => sections.map((section) => [section.title, section.links.length] as [string, number]),
    [sections],
  )
  const filter = useListFilter(useMemo(() => sections.map((section) => section.title), [sections]))

  // While filtering, show only matching tiles, and always show their sections open.
  const visible = useMemo(() => {
    if (!filter.active) return sections
    return sections
      .filter((section) => !filter.keyword || section.title === filter.keyword)
      .map((section) => ({
        ...section,
        links: section.links.filter((link) => matchesSearch(`${link.title} ${link.description ?? ''} ${section.title}`, filter.search)),
      }))
      .filter((section) => section.links.length > 0)
  }, [sections, filter.active, filter.keyword, filter.search])
  const total = sections.reduce((sum, section) => sum + section.links.length, 0)
  const shown = visible.reduce((sum, section) => sum + section.links.length, 0)

  return (
    <PageShell>
      <PageHeader
        title="LINKS"
        spacing="compact"
        actions={
          <ExpandCollapseControls
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
            expandLabel="Expand all sections"
            collapseLabel="Collapse all sections"
            disabled={filter.active}
            disabledReason="Clear the filter to expand or collapse sections"
          />
        }
        description="The apps, services, and docs I use to build, write, and ship. They're grouped by workflow, from AI and writing to data and DevOps, and each tile opens a login, docs page, or download in a new tab."
      />

      {sections.length === 0 ? (
        <EmptyState title="No links yet." />
      ) : (
        <>
          <ListFilter
            noun="links"
            keywordNoun="groups"
            examples={['python', 'docs']}
            query={filter.query}
            onQueryChange={filter.setQuery}
            keywords={groups}
            keyword={filter.keyword}
            onKeyword={filter.toggleKeyword}
            active={filter.active}
            onClear={filter.clear}
            status={filter.active ? `${shown} of ${total} links match` : `${total} links in ${sections.length} groups`}
          />

          {visible.length === 0 ? (
            <EmptyState title="No links match.">
              <button type="button" onClick={filter.clear} className={textButtonClass}>
                Clear the filter
              </button>
            </EmptyState>
          ) : (
            visible.map((section, index) => (
              <ScrollReveal key={section.id} delayMs={Math.min(index, 4) * 80}>
                <LinksSection
                  title={section.title}
                  links={section.links}
                  isExpanded={filter.active || isExpanded(section.id)}
                  onToggle={() => toggle(section.id)}
                />
              </ScrollReveal>
            ))
          )}
        </>
      )}
    </PageShell>
  )
}
