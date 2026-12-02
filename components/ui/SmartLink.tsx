import Link from 'next/link'
import type { ReactNode } from 'react'
import { NewTabHint } from '@/components/ui/icons'

interface SmartLinkProps {
  href: string
  className?: string
  children: ReactNode
}

/**
 * Internal paths ("/blog/") use next/link; mailto: and other non-web links
 * are plain anchors; http(s) URLs open in a new tab with rel=noopener and a
 * screen-reader hint saying so.
 */
export function SmartLink({ href, className, children }: SmartLinkProps) {
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  if (!/^https?:/.test(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <NewTabHint />
    </a>
  )
}
