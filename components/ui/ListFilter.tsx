'use client'

import { forwardRef, type ReactNode } from 'react'
import { TagChip } from '@/components/blog/TagChip'

interface ListFilterProps {
  /** What's being filtered, for labels: "posts", "links", "projects". */
  noun: string
  query: string
  onQueryChange: (next: string) => void
  /** Example searches for the placeholder, e.g. ["python", "docs"]. */
  examples?: string[]
  /** Keyword chips with counts, most used first. */
  keywords: [string, number][]
  keyword: string | null
  onKeyword: (next: string | null) => void
  /** Status line, announced politely: "12 of 40 links match". */
  status: string
  active: boolean
  onClear: () => void
  /** Extra controls beside the status line, e.g. a view toggle. */
  controls?: ReactNode
}

/**
 * The filter bar shared by Blog, Links, and Projects: a text box (?q=) and a
 * row of keyword chips (?topic=), with a live match count.
 */
export const ListFilter = forwardRef<HTMLDivElement, ListFilterProps>(function ListFilter(
  { noun, query, onQueryChange, examples = [], keywords, keyword, onKeyword, status, active, onClear, controls },
  ref,
) {
  // A keyword picked from a card may not be in the bar (too rare); show it anyway.
  const chips = keyword && !keywords.some(([k]) => k === keyword) ? [...keywords, [keyword, 0] as [string, number]] : keywords
  return (
    <div ref={ref} className="mb-8 space-y-3 scroll-mt-24 fade-in-up fade-in-up-delay-1">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Filter {noun}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && query) {
                event.preventDefault()
                onQueryChange('')
              }
            }}
            placeholder={`Filter ${noun}${examples.length ? `, e.g. ${examples.map((e) => `“${e}”`).join(' or ')}` : ''}`}
            className="w-full rounded-md border border-border bg-bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent focus:outline-hidden"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <p className="flex items-center gap-3 text-sm text-text-secondary" aria-live="polite">
            <span>{status}</span>
            {active && (
              <button type="button" onClick={onClear} className="text-link hover:text-link-hover font-semibold">
                Clear
              </button>
            )}
          </p>
          {controls}
        </div>
      </div>
      {chips.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Filter ${noun} by keyword`}>
          {chips.map(([tag, count]) => (
            <TagChip
              key={tag}
              tag={tag}
              count={count || undefined}
              active={keyword === tag}
              onClick={() => onKeyword(tag)}
            />
          ))}
        </div>
      )}
    </div>
  )
})
