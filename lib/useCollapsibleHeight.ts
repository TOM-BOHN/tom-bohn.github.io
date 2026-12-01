'use client'

import { useEffect, useState, type RefObject } from 'react'

/**
 * Pixel height for an animated collapsible panel (used as its max-height).
 *
 * Measuring scrollHeight once when the panel opens isn't enough: the content
 * can reflow afterwards - e.g. "expand all" opens every section at once, the
 * page grows a scrollbar, the column narrows by ~15px and text wraps onto
 * extra lines - leaving the stored max-height too short and clipping the
 * bottom padding. While expanded, a ResizeObserver keeps the height in sync
 * with the content's real size (it also fires once on observe, which gives
 * the initial measurement).
 */
export function useCollapsibleHeight(
  contentRef: RefObject<HTMLElement | null>,
  isExpanded: boolean,
  initial: number | 'auto' = 'auto'
): number | 'auto' {
  const [measured, setMeasured] = useState<number | 'auto'>(initial)

  useEffect(() => {
    const el = contentRef.current
    if (!el || !isExpanded) return
    const observer = new ResizeObserver(() => setMeasured(el.scrollHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [contentRef, isExpanded])

  return isExpanded ? measured : 0
}
