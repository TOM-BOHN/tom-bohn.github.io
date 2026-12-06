'use client'

import { useEffect, useState } from 'react'

// Thin progress indicator along the top edge of the viewport (over the
// sticky header's top border), filling as the reader scrolls through the
// element with id `targetId`: the article, not the whole page and footer.
export function ReadingProgressBar({ targetId }: { targetId: string }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target) return

    const handleScroll = () => {
      const { top, height } = target.getBoundingClientRect()
      const scrollableHeight = height - window.innerHeight
      if (scrollableHeight <= 0) {
        setProgress(100)
        return
      }
      const percent = (-top / scrollableHeight) * 100
      setProgress(Math.min(100, Math.max(0, percent)))
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [targetId])

  return (
    <div
      className="fixed top-0 left-0 z-60 h-1 w-full bg-transparent"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-linear-to-r from-accent-orange to-accent transition-[width] duration-150 ease-out motion-reduce:transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
