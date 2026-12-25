import { PageLink } from '@/components/ui/PageLink'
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
 * PageLink; mailto: and other non-web links are plain anchors; http(s) URLs
 * (and `newTab` links) open in a new tab with rel=noopener and a
 * screen-reader hint saying so. A lint rule keeps target="_blank" in here.
 */
/**
 * Schemes a link may use: site paths, in-page anchors, web, mail and phone.
 * Anything else (`javascript:`, `data:`) renders as plain text, so a bad URL
 * in content or a visitor's own V2ME plan can't become a script link.
 */
const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i

export function SmartLink({ href, className, children, newTab, 'aria-label': ariaLabel, title }: SmartLinkProps) {
  if (!SAFE_HREF.test(href)) {
    return <span className={className}>{children}</span>
  }
  if (!newTab && href.startsWith('/')) {
    return (
      <PageLink href={href} className={className} aria-label={ariaLabel} title={title}>
        {children}
      </PageLink>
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
