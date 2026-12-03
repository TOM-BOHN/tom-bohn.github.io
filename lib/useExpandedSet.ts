'use client'

import { useCallback, useState } from 'react'

/**
 * Which items of a list are expanded, by id. Replaces the toggle / expand-all
 * / collapse-all boilerplate repeated in every accordion-style page.
 */
export function useExpandedSet(allIds: readonly string[], initiallyExpanded = false) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(initiallyExpanded ? allIds : []))

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const expand = useCallback((id: string) => {
    setExpanded((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [])

  const expandAll = useCallback(() => setExpanded(new Set(allIds)), [allIds])
  const collapseAll = useCallback(() => setExpanded(new Set()), [])
  const isExpanded = useCallback((id: string) => expanded.has(id), [expanded])

  return { isExpanded, toggle, expand, expandAll, collapseAll }
}
