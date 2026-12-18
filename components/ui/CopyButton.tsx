import type { ReactNode } from 'react'
import { FaCheck, FaCopy, FaLink } from 'react-icons/fa'
import type { CopyStatus } from '@/lib/useCopyToClipboard'
import { secondaryButtonClass, secondaryButtonSmClass } from './buttonStyles'

const ICONS = { copy: FaCopy, link: FaLink } as const
const SIZES = { md: secondaryButtonClass, sm: secondaryButtonSmClass } as const
const ICON_CLASS = 'h-3.5 w-3.5'

interface CopyButtonProps {
  /** From useCopyToClipboard (or a hook built on it, like useShareLink). */
  status: CopyStatus
  onCopy: () => void
  label: string
  copiedLabel: string
  /** What's copied, for screen readers when the label alone doesn't say ("email address"). */
  srLabel?: ReactNode
  icon?: keyof typeof ICONS
  size?: keyof typeof SIZES
  /** Extra classes, e.g. `theme-quiet` for a copy beside the thing it copies. */
  className?: string
}

/** The site's one copy button: an icon that turns into a check, and its label. Pair it with CopyStatus. */
export function CopyButton({ status, onCopy, label, copiedLabel, srLabel, icon = 'link', size = 'md', className = '' }: CopyButtonProps) {
  const copied = status === 'copied'
  const Icon = copied ? FaCheck : ICONS[icon]
  return (
    <button type="button" onClick={onCopy} className={`${className} ${SIZES[size]}`}>
      <Icon className={`${ICON_CLASS} ${copied ? 'text-accent' : ''}`} aria-hidden="true" />
      {copied ? copiedLabel : label}
      {srLabel && <span className="sr-only">{srLabel}</span>}
    </button>
  )
}

/**
 * What happened, for screen readers; shown on screen too when copying
 * failed, so the visitor knows to copy by hand.
 */
export function CopyStatus({
  status,
  copied,
  failed,
  className = 'text-sm text-text-secondary',
}: {
  status: CopyStatus
  copied: string
  failed: string
  className?: string
}) {
  return (
    <span role="status" className={status === 'failed' ? className : 'sr-only'}>
      {status === 'copied' && copied}
      {status === 'failed' && failed}
    </span>
  )
}
