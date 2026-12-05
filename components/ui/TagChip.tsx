import Link from 'next/link'
import { focusRingClass } from './buttonStyles'

interface TagChipProps {
  tag: string
  /** When set, the chip links (e.g. to the filtered blog index). */
  href?: string
  active?: boolean
  count?: number
  onClick?: () => void
}

// At least 32px tall so a chip is an easy tap target.
const base = `inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap ${focusRingClass}`
const idle = 'border-border text-text-secondary'
/** Only a chip that links or filters lights up on hover; a plain label stays still. */
const hover = 'hover:border-accent-orange hover:text-accent-orange'
const on = 'border-accent-orange bg-accent-orange/15 text-accent-orange'

/** Small pill for a topic or area (Blog, Release Notes, ListFilter), as a link, a filter button, or a label. */
export function TagChip({ tag, href, active = false, count, onClick }: TagChipProps) {
  const interactive = Boolean(href || onClick)
  const className = `${base} ${active ? on : `${idle} ${interactive ? hover : ''}`}`
  const content = (
    <>
      {tag}
      {count !== undefined && <span className="opacity-70 tabular-nums">{count}</span>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className} aria-pressed={active}>
        {content}
      </button>
    )
  }
  return <span className={className}>{content}</span>
}
