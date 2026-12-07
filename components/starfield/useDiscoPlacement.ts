'use client'

import { useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { DISCO_SEASON_IDS, discoSeason, type DiscoSeasonId } from '@/lib/discoSeasonModel'

/**
 * Marks text the ball must stay clear of at its widest. Its value is the
 * widest text the element shows (e.g. the role typewriter's longest role), so
 * the ball doesn't shift while the text types.
 */
const CLEAR_SELECTOR = '[data-disco-clear]'
/** Things besides text the ball must not hang over. */
const SOLID_SELECTOR = 'img, svg, button, input, select, textarea, video, iframe'
/** Space between the title's last letter and the ball. */
const TITLE_GAP = 20
/** Space the ball keeps from anything beside it. */
const PAD = 12
/** Space the ball keeps above whatever comes after the title (e.g. an intro paragraph). */
const CLEAR_BELOW = 24

type Span = { left: number; right: number; top: number }

const px = (style: CSSStyleDeclaration, name: string) => parseFloat(style.getPropertyValue(name))

let canvas: HTMLCanvasElement | undefined

/** Width `text` takes in `element`'s font, plus one character for a trailing cursor. */
function textWidth(element: Element, text: string) {
  const context = (canvas ??= document.createElement('canvas')).getContext('2d')
  if (!context) return 0
  const style = getComputedStyle(element)
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const withCursor = `${text}|`
  return context.measureText(withCursor).width + (parseFloat(style.letterSpacing) || 0) * withCursor.length
}

/**
 * Horizontal spans of everything in `root` within the band from `top` to
 * `bottom`: each line of text, solid elements, and marked text at its widest.
 * Subtrees wholly outside the band are skipped.
 */
function obstacles(root: Element, top: number, bottom: number): Span[] {
  const spans: Span[] = []
  const inBand = (r: DOMRect) => r.bottom > top && r.top < bottom
  const add = (r: DOMRect) => {
    if (r.width > 0 && inBand(r)) spans.push({ left: r.left, right: r.right, top: r.top })
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node instanceof Element) {
        // Marked text is measured at its widest below; screen-reader-only text isn't visible.
        if (node.matches(`${CLEAR_SELECTOR}, .sr-only`)) return NodeFilter.FILTER_REJECT
        const box = node.getBoundingClientRect()
        if (box.height > 0 && !inBand(box)) return NodeFilter.FILTER_REJECT
        return NodeFilter.FILTER_SKIP
      }
      return node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    },
  })
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node)
    for (const line of range.getClientRects()) add(line)
  }

  for (const solid of root.querySelectorAll(SOLID_SELECTOR)) add(solid.getBoundingClientRect())

  for (const marked of root.querySelectorAll(CLEAR_SELECTOR)) {
    const box = marked.getBoundingClientRect()
    const block = marked.parentElement?.getBoundingClientRect() ?? box
    const right = Math.min(box.left + textWidth(marked, marked.getAttribute('data-disco-clear') ?? ''), block.right)
    if (inBand(block)) spans.push({ left: box.left, right, top: block.top })
  }
  return spans
}

/** Leftmost spot from `start` where a `size`-wide column misses every span (with PAD around it). */
function firstGap(spans: Span[], start: number, size: number) {
  let left = start
  for (const span of [...spans].sort((a, b) => a.left - b.left)) {
    if (span.left < left + size + PAD && span.right > left - PAD) left = span.right + PAD
  }
  return left
}

/**
 * Hang the ball beside the page's title (the first heading in <main>), level
 * with it (raised for short titles so it never hangs below the title's
 * line, and kept CLEAR_BELOW above what follows), at the first spot right of it where the ball and its string touch
 * no text or controls. If that spot is past the top-right corner (or there's
 * no title), clear the overrides so app/disco.css's corner spot applies.
 * Seasons with `anchorBesideTitle: false` (Winter) stay in the corner.
 * Writes CSS variables on the stage, so placing never re-renders React.
 */
function place(stage: HTMLElement) {
  const style = getComputedStyle(stage)
  const size = px(style, '--disco-ball-size')
  const width = stage.clientWidth
  const cornerLeft = width - Math.max(px(style, '--disco-inset'), width / 2 - px(style, '--content-half')) - size

  const seasonId = stage.dataset.season
  if (
    seasonId &&
    (DISCO_SEASON_IDS as readonly string[]).includes(seasonId) &&
    !discoSeason(seasonId as DiscoSeasonId).anchorBesideTitle
  ) {
    stage.style.removeProperty('--disco-left')
    stage.style.removeProperty('--disco-string')
    delete stage.dataset.anchored
    return
  }

  const main = document.querySelector('main')
  const title = main?.querySelector('h1')
  let left = Infinity
  let string = -1
  if (main && title) {
    const range = document.createRange()
    range.selectNodeContents(title) // the text's own box, not the full-width block
    const text = range.getBoundingClientRect()
    const top = stage.getBoundingClientRect().top
    // Level with the title, but never hanging below its line, so short
    // titles keep the gap above the text that follows them.
    string = Math.min((text.top + text.bottom) / 2, text.bottom - size / 2) - top - size / 2
    left = firstGap(obstacles(main, top, top + string + size), text.right + TITLE_GAP, size)

    // Raise it if whatever follows the title, under the ball, is closer than
    // CLEAR_BELOW. Raising only shrinks the band, so the spot stays clear.
    const bottom = top + string + size
    const under = obstacles(main, bottom, bottom + CLEAR_BELOW).filter(
      (span) => span.top >= text.bottom && span.left < left + size + PAD && span.right > left - PAD
    )
    if (under.length && string >= 0) {
      const nextTop = Math.min(...under.map((span) => span.top))
      string = Math.max(0, Math.min(string, nextTop - CLEAR_BELOW - size - top))
    }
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
 * Ref callback for the disco stage: places the ball and re-places it (at most
 * once a frame) on resize, page reflow, entrance animations, web-font load
 * and navigation.
 */
export function useDiscoPlacement() {
  const pathname = usePathname()

  return useCallback(
    (stage: HTMLElement | null) => {
      if (!stage) return
      let frame = 0
      // Cleared on cleanup, so a late web-font load can't place a stage that's gone.
      let live = true
      const update = () => {
        if (!live) return
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => place(stage))
      }
      place(stage)
      void document.fonts?.ready.then(update)

      const observer = new ResizeObserver(update)
      const main = document.querySelector('main')
      if (main) observer.observe(main)
      // The centerpiece's own size (a season switch swaps the ball for the moon).
      const art = stage.querySelector('.disco-ball-art')
      if (art) observer.observe(art)
      window.addEventListener('resize', update)
      // Entrance animations (fade-in-up) move content without resizing it.
      main?.addEventListener('animationend', update)
      main?.addEventListener('transitionend', update)
      return () => {
        live = false
        cancelAnimationFrame(frame)
        observer.disconnect()
        window.removeEventListener('resize', update)
        main?.removeEventListener('animationend', update)
        main?.removeEventListener('transitionend', update)
      }
    },
    // A new page brings new content: re-run the ref (pathname is the trigger).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname]
  )
}
