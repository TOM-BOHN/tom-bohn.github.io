import Link from 'next/link'
import type { ReactNode } from 'react'
import { NewTabHint } from '@/components/ui/icons'
import { NEW_TAB_LABEL } from '@/lib/format'

interface SmartLinkProps {
  href: string
  className?: string
  children: ReactNode
  /** Open in a new tab even for an on-site file (e.g. a full-size image). http(s) URLs always do. */
  newTab?: boolean
  /** Names an icon-only link; the new-tab hint is then added to the label. */
  'aria-label'?: string
  title?: string
}

/**
 * The site's one way to write a link. Internal paths ("/blog/") use
 * next/link; mailto: and other non-web links are plain anchors; http(s) URLs
 * (and `newTab` links) open in a new tab with rel=noopener and a
 * screen-reader hint saying so. A lint rule keeps target="_blank" in here.
 */
export function SmartLink({ href, className, children, newTab, 'aria-label': ariaLabel, title }: SmartLinkProps) {
  if (!newTab && href.startsWith('/')) {
    return (
      <Link href={href} className={className} aria-label={ariaLabel} title={title}>
        {children}
      </Link>
    )
  }
  if (!newTab && !/^https?:/.test(href)) {
    return (
      <a href={href} className={className} aria-label={ariaLabel} title={title}>
        {children}
      </a>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel && `${ariaLabel}${NEW_TAB_LABEL}`}
      title={title}
    >
      {children}
      {!ariaLabel && <NewTabHint />}
    </a>
  )
}
