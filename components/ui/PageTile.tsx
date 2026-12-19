import Link from 'next/link'
import { VIP_BADGE_LABEL, VIP_SIGN_IN_NOTE, isVipHref } from '@/lib/nav'
import { glassCardLinkClass, linkTitleClass } from './cardStyles'
import { LockFilledIcon } from './icons'
import { StatusBadge } from './StatusBadge'

/** The grid PageTiles sit in: two across from small screens up. */
export const PAGE_TILE_GRID = 'grid gap-4 sm:grid-cols-2'

interface PageTileProps {
  href: string
  label: string
  /** One line on what's there, as a sentence. */
  hint?: string
}

/** A link to another page of the site, as a glass card (it sits straight on the page): "⟩ Label", a hint, and the VIP + Beta badge where it applies. */
export function PageTile({ href, label, hint }: PageTileProps) {
  // A VIP + Beta page is badged, with a note that it may ask the visitor to sign in.
  const vip = isVipHref(href)
  return (
    <Link href={href} className={`${glassCardLinkClass} flex p-3 h-full flex-col gap-1`}>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className={linkTitleClass}>
          <span className="font-mono text-accent-orange" aria-hidden="true">
            ⟩{' '}
          </span>
          {label}
        </span>
        {vip && (
          <StatusBadge tone="orange">
            <LockFilledIcon />
            {VIP_BADGE_LABEL}
          </StatusBadge>
        )}
      </span>
      {hint && <span className="text-sm text-text-secondary">{hint}</span>}
      {vip && (
<span className="text-xs text-text-secondary">{VIP_SIGN_IN_NOTE}</span>
      )}
    </Link>
  )
}
