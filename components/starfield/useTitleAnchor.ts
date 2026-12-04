'use client'

import { useCallback } from 'react'
import { usePathname } from 'next/navigation'

/** Marks the title the ball may hang beside (the home page's name). Pages without one use the corner. */
const ANCHOR_SELECTOR = '[data-disco-anchor]'
/** Space between the title's last letter and the ball. */
const TITLE_GAP = 20
/** Half the content column (.container: 1200px less 2rem padding each side). Matches app/disco.css. */
const CONTENT_HALF = 568

const px = (style: CSSStyleDeclaration, name: string) => parseFloat(style.getPropertyValue(name))

/**
 * Hang the ball just right of the marked title (the home page's name), level
 * with it, when there's room before the top-right corner; otherwise clear
 * the overrides so app/disco.css's corner spot applies. Writes CSS variables
 * on the stage, so placing never re-renders React.
 */
function place(stage: HTMLElement) {
  const style = getComputedStyle(stage)
  const size = px(style, '--disco-ball-size')
  // The corner spot's left edge, as app/disco.css computes it.
  const width = stage.clientWidth
  const cornerLeft = width - Math.max(px(style, '--disco-inset'), width / 2 - CONTENT_HALF) - size

  const title = document.querySelector(ANCHOR_SELECTOR)
  let left = Infinity
  let string = -1
  if (title) {
    const range = document.createRange()
    range.selectNodeContents(title) // the text's own box, not the full-width block
    const text = range.getBoundingClientRect()
    left = text.right + TITLE_GAP
    string = (text.top + text.bottom) / 2 - stage.getBoundingClientRect().top - size / 2
  }

  if (left <= cornerLeft && string >= 0) {
    stage.style.setProperty('--disco-left', `${left}px`)
    stage.style.setProperty('--disco-string', `${string}px`)
    stage.dataset.anchored = ''
  } else {
    stage.style.removeProperty('--disco-left')
    stage.style.removeProperty('--disco-string')
    delete stage.dataset.anchored
  }
}

/**
 * Ref callback for the disco stage: places the ball beside the marked title
 * and re-places it on resize, title reflow, web-font load and navigation.
 */
export function useTitleAnchor() {
  const pathname = usePathname()

  return useCallback(
    (stage: HTMLElement | null) => {
      if (!stage) return
      const update = () => place(stage)
      update()
      void document.fonts?.ready.then(update)

      const observer = new ResizeObserver(update)
      const title = document.querySelector(ANCHOR_SELECTOR)
      if (title) observer.observe(title)
      window.addEventListener('resize', update)
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', update)
      }
    },
    // A new page brings a new title: re-run the ref (pathname is the trigger).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname]
  )
}
