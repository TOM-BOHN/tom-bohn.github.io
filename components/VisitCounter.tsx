'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { visitUrl } from '@/lib/visitCounter'

/** Counts each page view, client-side navigations included (lib/visitCounter.ts). Renders nothing. */
export function VisitCounter() {
  const path = usePathname()

  useEffect(() => {
    // After the new page's title is in place.
    const timer = setTimeout(() => {
      const url = visitUrl({
        host: window.location.hostname,
        path,
        title: document.title,
        referrer: document.referrer,
        screen: { width: window.screen.width, height: window.screen.height, scale: window.devicePixelRatio || 1 },
      })
      if (url) Object.assign(new Image(), { referrerPolicy: 'no-referrer', src: url })
    }, 300)
    return () => clearTimeout(timer)
  }, [path])

  return null
}
