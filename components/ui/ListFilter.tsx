'use client'

import { forwardRef, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { TagChip } from './TagChip'
import { ChevronDownIcon } from '@/components/ui/icons'
import { HEADER_SCROLL_MT } from './scrollOffsets'
import { focusRingClass, textButtonClass } from './buttonStyles'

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
  /** What the keywords are, plural, for labels: "topics" (default), "groups". */
  keywordNoun?: string
}

/**
 * The filter bar shared by Blog, Links, and Projects: a text box (?q=) and the
 * keywords (?topic=), with a live match count. On wider screens the keywords
 * are one row of chips, most used first, with a "+N more" toggle for the rest;
 * on phones they're a single dropdown so they don't push the list down.
 */
export const ListFilter = forwardRef<HTMLDivElement, ListFilterProps>(function ListFilter(
  {
    noun,
    query,
    onQueryChange,
    examples = [],
    keywords,
    keyword,
    onKeyword,
    status,
    active,
    onClear,
    controls,
    keywordNoun = 'topics',
  },
  ref,
) {
  // A keyword picked from a card may not be in the bar (too rare); show it anyway.
  const chips = keyword && !keywords.some(([k]) => k === keyword) ? [...keywords, [keyword, 0] as [string, number]] : keywords
  return (
    <div ref={ref} className={`mb-8 space-y-3 ${HEADER_SCROLL_MT} fade-in-up fade-in-up-delay-1`}>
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
            className={`w-full rounded-md border border-border bg-bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent ${focusRingClass}`}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <p className="flex items-center gap-3 text-sm text-text-secondary" aria-live="polite">
            <span>{status}</span>
            {active && (
              <button type="button" onClick={onClear} className={`min-h-8 px-1 ${textButtonClass}`}>
                Clear
              </button>
            )}
          </p>
          {controls}
        </div>
      </div>
      {chips.length > 1 && (
        <>
          <KeywordSelect chips={chips} keyword={keyword} onKeyword={onKeyword} keywordNoun={keywordNoun} />
          <KeywordRow chips={chips} keyword={keyword} onKeyword={onKeyword} noun={noun} keywordNoun={keywordNoun} />
        </>
      )}
    </div>
  )
})

interface KeywordProps {
  chips: [string, number][]
  keyword: string | null
  onKeyword: (next: string | null) => void
  keywordNoun: string
}

/** Phones: the keywords as one dropdown, like a list of values. */
function KeywordSelect({ chips, keyword, onKeyword, keywordNoun }: KeywordProps) {
  return (
    <label className="relative block sm:hidden">
      <span className="sr-only">Filter by {keywordNoun}</span>
      <select
        value={keyword ?? ''}
        onChange={(event) => onKeyword(event.target.value || null)}
        className={`w-full appearance-none rounded-md border bg-bg-secondary py-2 pl-3 pr-9 text-sm focus:border-accent ${focusRingClass} ${
          keyword ? 'border-accent-orange text-accent-orange' : 'border-border text-text-secondary'
        }`}
      >
        <option value="">All {keywordNoun}</option>
        {chips.map(([tag, count]) => (
          <option key={tag} value={tag}>
            {count ? `${tag} (${count})` : tag}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
    </label>
  )
}

/**
 * Wider screens: one row of chips. Chips that don't fit are clipped and made
 * inert, and a "+N more" button opens the full wrapped list. If the picked
 * keyword is one of the clipped chips, it's pinned beside the button so the
 * active filter is always visible.
 */
function KeywordRow({ chips, keyword, onKeyword, noun, keywordNoun }: KeywordProps & { noun: string }) {
  const listRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflow, setOverflow] = useState({ hidden: 0, rowHeight: 0, activeHidden: false })

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const items = [...list.querySelectorAll<HTMLElement>('[data-chip]')]
      if (!items.length) return
      const top = items[0].offsetTop
      let hidden = 0
      let activeHidden = false
      for (const item of items) {
        const off = item.offsetTop > top
        if (off) hidden++
        if (off && item.dataset.chip === keyword) activeHidden = true
        // Clipped chips stay out of the tab order and the accessibility tree.
        item.toggleAttribute('inert', off && !expanded)
      }
      const rowHeight = items[0].offsetHeight
      setOverflow((prev) =>
        prev.hidden === hidden && prev.rowHeight === rowHeight && prev.activeHidden === activeHidden
          ? prev
          : { hidden, rowHeight, activeHidden },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [chips, keyword, expanded])

  const pinned = !expanded && overflow.activeHidden && keyword
  const more = overflow.hidden - (pinned ? 1 : 0)
  // Padding inside the clip keeps focus rings visible; 0.25rem each side.
  const clip = overflow.rowHeight ? { maxHeight: overflow.rowHeight + 8 } : undefined

  return (
    <div className="hidden items-start gap-2 sm:flex">
      <div
        ref={listRef}
        role="group"
        aria-label={`Filter ${noun} by ${keywordNoun}`}
        style={expanded ? undefined : clip}
        className={`relative -m-1 flex min-w-0 flex-1 flex-wrap gap-2 p-1 ${expanded ? '' : 'max-h-9 overflow-hidden'}`}
      >
        {chips.map(([tag, count]) => (
          <span key={tag} data-chip={tag} className="inline-flex">
            <TagChip tag={tag} count={count || undefined} active={keyword === tag} onClick={() => onKeyword(tag)} />
          </span>
        ))}
      </div>
      {pinned && (
        <TagChip
          tag={keyword}
          count={chips.find(([k]) => k === keyword)?.[1] || undefined}
          active
          onClick={() => onKeyword(keyword)}
        />
      )}
      {(expanded || more > 0) && (
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          className={`min-h-8 shrink-0 whitespace-nowrap px-2 text-xs ${textButtonClass}`}
        >
          {expanded ? 'Show fewer' : `+${more} more`}
          <span className="sr-only"> {keywordNoun}</span>
        </button>
      )}
    </div>
  )
}
