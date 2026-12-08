'use client'

import { useEffect, useRef } from 'react'

type PublishOptions = {
  removeOnUnmount?: boolean
  /** Also publish the element's viewport left edge (for fixed overlays that track it). */
  leftVar?: string
  /** Also publish the element's viewport width. */
  widthVar?: string
}

/**
 * Publishes an element's rendered height on <html> as a CSS variable (e.g.
 * `--site-header-h`), kept current with a ResizeObserver, so CSS elsewhere can
 * leave room for it. Optional `leftVar` / `widthVar` also publish the element's
 * viewport box (e.g. JumpBar → Winter's frosted clearance bridge).
 * `removeOnUnmount` clears published vars when the element goes away (for things
 * that come and go, like the DJ stand).
 */
export function usePublishedHeight<T extends HTMLElement>(
  cssVar: string,
  { removeOnUnmount = false, leftVar, widthVar }: PublishOptions = {},
) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const publishBox = Boolean(leftVar || widthVar)
    const publish = () => {
      root.style.setProperty(cssVar, `${el.offsetHeight}px`)
      if (publishBox) {
        const rect = el.getBoundingClientRect()
        if (leftVar) root.style.setProperty(leftVar, `${rect.left}px`)
        if (widthVar) root.style.setProperty(widthVar, `${rect.width}px`)
      }
    }
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(el)
    // Left can shift on viewport reflow without the element's own box changing
    // (scrollbar, container padding). ResizeObserver alone misses that.
    if (publishBox) window.addEventListener('resize', publish)
    return () => {
      observer.disconnect()
      if (publishBox) window.removeEventListener('resize', publish)
      if (removeOnUnmount) {
        root.style.removeProperty(cssVar)
        if (leftVar) root.style.removeProperty(leftVar)
        if (widthVar) root.style.removeProperty(widthVar)
      }
    }
  }, [cssVar, removeOnUnmount, leftVar, widthVar])
  return ref
}
