'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'

/**
 * Shared state for the card-list filters on Blog, Links, and Projects: a text
 * query in ?q= and one keyword in ?topic=, so a filtered view can be shared or
 * bookmarked. Pass the keywords the page offers; a ?topic= that isn't one of
 * them is ignored.
 */
export function useListFilter(keywords: readonly string[]) {
  const urlQuery = useUrlParam('q') ?? ''
  const urlTopic = useUrlParam('topic')
  const [typed, setTyped] = useState<string | null>(null)
  // undefined = not touched yet (use the URL); null = cleared.
  const [picked, setPicked] = useState<string | null | undefined>(undefined)

  const query = typed ?? urlQuery
  const requested = picked === undefined ? urlTopic : picked
  const keyword = requested && keywords.includes(requested) ? requested : null
  const search = useDeferredValue(query.trim().toLowerCase())

  const setQuery = (next: string) => {
    setTyped(next)
    replaceUrlParam('q', next.trim() || null)
  }
  /** Pick a keyword; picking the active one again clears it. */
  const toggleKeyword = (next: string | null) => {
    const value = next === keyword ? null : next
    setPicked(value)
    replaceUrlParam('topic', value)
  }
  const clear = () => {
    setQuery('')
    toggleKeyword(null)
  }

  return { query, setQuery, search, keyword, toggleKeyword, clear, active: Boolean(search || keyword) }
}

/** What useListFilter returns; ListFilter takes it whole. */
export type ListFilterState = ReturnType<typeof useListFilter>

/** True when every word of the search appears somewhere in the text. */
export function matchesSearch(text: string, search: string) {
  if (!search) return true
  const haystack = text.toLowerCase()
  return search.split(/\s+/).every((word) => haystack.includes(word))
}

/**
 * Keywords with their counts, most used first. Keywords on fewer than
 * `minCount` items are left out of the filter bar (they still show on cards).
 */
export function useKeywordCounts<T>(items: readonly T[], keywordsOf: (item: T) => readonly string[], minCount = 1) {
  return useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) for (const keyword of new Set(keywordsOf(item))) counts.set(keyword, (counts.get(keyword) || 0) + 1)
    return [...counts.entries()]
      .filter(([, count]) => count >= minCount)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    // keywordsOf is expected to be a stable accessor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, minCount])
}
