'use client'

import { useDeferredValue, useMemo, useState, useSyncExternalStore } from 'react'
import type { Link } from '@/lib/links'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { LinksSection } from './LinksSection'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'

export interface LinkSectionData {
  id: string
  title: string
  links: Link[]
}

// The filter lives in ?q= so a filtered view can be shared or bookmarked.
// Static export has no server query string, so it's read on the client.
function subscribeToUrl(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}
const readUrlQuery = () => new URLSearchParams(window.location.search).get('q') ?? ''
const readServerQuery = () => ''

function matches(link: Link, sectionTitle: string, query: string) {
  return `${link.title} ${link.description ?? ''} ${sectionTitle}`.toLowerCase().includes(query)
}

export function LinksPageWrapper({ sections }: { sections: LinkSectionData[] }) {
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections])
  const { isExpanded, toggle, expandAll, collapseAll } = useExpandedSet(sectionIds, true)
  const urlQuery = useSyncExternalStore(subscribeToUrl, readUrlQuery, readServerQuery)
  const [typed, setTyped] = useState<string | null>(null)
  const query = typed ?? urlQuery
  const setQuery = (next: string) => {
    setTyped(next)
    const url = new URL(window.location.href)
    if (next.trim()) url.searchParams.set('q', next.trim())
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
  }
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  // While searching, show only matching tiles, and always show their sections open.
  const visible = useMemo(() => {
    if (!deferredQuery) return sections
    return sections
      .map((section) => ({ ...section, links: section.links.filter((link) => matches(link, section.title, deferredQuery)) }))
      .filter((section) => section.links.length > 0)
  }, [sections, deferredQuery])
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
            disabled={Boolean(deferredQuery)}
            disabledReason="Clear the filter to expand or collapse sections"
          />
        }
        description="The apps, services, and docs I use to build, write, and ship. They're grouped by workflow, from AI and writing to data and DevOps, and each tile opens a login, docs page, or download in a new tab."
      />

      {sections.length === 0 ? (
        <EmptyState title="No links yet." />
      ) : (
        <>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between fade-in-up fade-in-up-delay-1">
            <label className="relative block w-full sm:max-w-sm">
              <span className="sr-only">Filter links</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && query) {
                    event.preventDefault()
                    setQuery('')
                  }
                }}
                placeholder={`Filter ${total} links, e.g. “python” or “docs”`}
                className="w-full rounded-md border border-border bg-bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent focus:outline-hidden"
              />
            </label>
            <p className="text-sm text-text-secondary" aria-live="polite">
              {deferredQuery ? `${shown} of ${total} links match` : `${total} links in ${sections.length} groups`}
            </p>
          </div>

          {visible.length === 0 ? (
            <EmptyState title={`No links match “${query.trim()}”.`}>
              <button type="button" onClick={() => setQuery('')} className="text-link hover:text-link-hover font-semibold">
                Clear the filter
              </button>
            </EmptyState>
          ) : (
            visible.map((section, index) => (
              <ScrollReveal key={section.id} delayMs={Math.min(index, 4) * 80}>
                <LinksSection
                  title={section.title}
                  links={section.links}
                  isExpanded={Boolean(deferredQuery) || isExpanded(section.id)}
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
