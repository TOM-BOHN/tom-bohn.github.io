'use client'

import { useEffect } from 'react'

/**
 * Embedded publisher figures can disappear years later. When one fails to
 * load, mark its <figure> so CSS swaps the broken image for a note that links
 * to the archived source.
 */
export function FigureFallback() {
  useEffect(() => {
    const cleanups: (() => void)[] = []
    document.querySelectorAll<HTMLImageElement>('figure[data-figure] img').forEach((img) => {
      const figure = img.closest('figure')
      if (!figure) return
      const markMissing = () => figure.classList.add('is-missing')
      if (img.complete && img.naturalWidth === 0) markMissing()
      img.addEventListener('error', markMissing)
      cleanups.push(() => img.removeEventListener('error', markMissing))
    })
    return () => cleanups.forEach((cleanup) => cleanup())
  }, [])
  return null
}
