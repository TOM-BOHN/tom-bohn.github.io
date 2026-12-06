import Link from 'next/link'
import { focusRingClass } from './buttonStyles'

interface TagChipProps {
  tag: string
  /** When set, the chip links (e.g. to the filtered blog index). */
  href?: string
  active?: boolean
  count?: number
  onClick?: () => void
  /** Let a long label wrap inside its container (a narrow sidebar) instead of overflowing it. */
  wrap?: boolean
}

// At least 32px tall so a chip is an easy tap target.
const base = `inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition-colors ${focusRingClass}`
/** A chip that links or filters: outlined, lighting up on hover. */
const idle = 'border-chip text-chip-text hover:border-accent-orange hover:text-accent-orange-text'
/** A plain label: flat and borderless, so it doesn't pass for a link (theme-well: still a filled pill on Xanga's navy cards). */
const label = 'theme-well border-transparent bg-bg-secondary text-text-secondary'
/** A picked chip: the pressed toggle's colors (orange in light and dark, light blue in Xanga). */
const on = 'border-toggle-on-text bg-toggle-on text-toggle-on-text'

/** Small pill for a topic or area (Blog, Release Notes, ListFilter), as a link, a filter button, or a label. */
export function TagChip({ tag, href, active = false, count, onClick, wrap = false }: TagChipProps) {
  const look = active ? on : href || onClick ? idle : label
  const className = `${base} ${look} ${wrap ? 'max-w-full text-left' : 'whitespace-nowrap'}`
  const content = (
    <>
      {tag}
      {/* Set apart by weight, not by fading it: the chip's own text color passes 4.5:1. */}
      {count !== undefined && <span className="font-normal tabular-nums">{count}</span>}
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
