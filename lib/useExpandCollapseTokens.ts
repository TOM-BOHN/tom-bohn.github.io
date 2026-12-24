'use client'

import { useCallback, useState } from 'react'

/**
 * A page-level "expand all / collapse all" signal for nested lists: the page
 * bumps a counter in React state, and each list reacts once per bump. (Not
 * window events: see the V2ME rules in docs/SHARED-PARTS.md.)
 */
export interface ExpandCollapseTokens {
  expand: number
  collapse: number
}

/** The sending side, for the page: bump `expandAll` / `collapseAll`, pass `tokens` down. */
export function useExpandCollapseSignal() {
  const [tokens, setTokens] = useState<ExpandCollapseTokens>({ expand: 0, collapse: 0 })
  const expandAll = useCallback(() => setTokens((t) => ({ ...t, expand: t.expand + 1 })), [])
  const collapseAll = useCallback(() => setTokens((t) => ({ ...t, collapse: t.collapse + 1 })), [])
  return { tokens, expandAll, collapseAll }
}

/**
 * The receiving side, for each list: calls `onExpand` / `onCollapse` when the
 * matching token changes. Adjusts state during render (React's "storing
 * information from previous renders" pattern), so the change shows in the
 * same pass with no effect.
 */
export function useExpandCollapseTokens(
  tokens: ExpandCollapseTokens,
  onExpand: () => void,
  onCollapse: () => void
) {
  const [seen, setSeen] = useState(tokens)
  if (tokens.expand !== seen.expand || tokens.collapse !== seen.collapse) {
    setSeen(tokens)
    if (tokens.expand !== seen.expand) onExpand()
    if (tokens.collapse !== seen.collapse) onCollapse()
  }
}
