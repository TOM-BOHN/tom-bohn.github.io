'use client'

import { useEffect, useRef } from 'react'

/**
 * Publishes an element's rendered height on <html> as a CSS variable (e.g.
 * --site-header-h), kept current with a ResizeObserver, so CSS elsewhere can
 * leave room for it. `removeOnUnmount` clears it when the element goes away
 * (for things that come and go, like the DJ stand).
 */
export function usePublishedHeight<T extends HTMLElement>(cssVar: string, { removeOnUnmount = false } = {}) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const publish = () => root.style.setProperty(cssVar, `${el.offsetHeight}px`)
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(el)
    return () => {
      observer.disconnect()
      if (removeOnUnmount) root.style.removeProperty(cssVar)
    }
  }, [cssVar, removeOnUnmount])
  return ref
}
