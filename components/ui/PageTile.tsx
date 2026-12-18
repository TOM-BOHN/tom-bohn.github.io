import Link from 'next/link'
import { cardLinkClass, linkTitleClass } from './cardStyles'
import { LockFilledIcon } from './icons'
import { StatusBadge } from './StatusBadge'

interface PageTileProps {
  href: string
  label: string
  /** One line on what's there, as a sentence. */
  hint?: string
  /** A VIP + Beta page: badged, with a note that it may ask the visitor to sign in. */
  vip?: boolean
}

/** A link to another page of the site, as a card: "⟩ Label", a hint, and the VIP + Beta badge where it applies. */
export function PageTile({ href, label, hint, vip = false }: PageTileProps) {
  return (
    <Link href={href} className={`${cardLinkClass} flex h-full flex-col gap-1`}>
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
            VIP + Beta
          </StatusBadge>
        )}
      </span>
      {hint && <span className="text-sm text-text-secondary">{hint}</span>}
      {vip && (
        <span className="text-xs text-text-secondary">
          Early access: it may ask you to sign in, and it stays locked until you’re on the list.
        </span>
      )}
    </Link>
  )
}
