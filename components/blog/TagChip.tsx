import Link from 'next/link'

interface TagChipProps {
  tag: string
  /** When set, the chip links (e.g. to the filtered blog index). */
  href?: string
  active?: boolean
  count?: number
  onClick?: () => void
}

const base =
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap'
const idle =
  'border-border text-text-secondary hover:border-accent-orange hover:text-accent-orange'
const on = 'border-accent-orange bg-accent-orange/15 text-accent-orange'

/** Small pill used for blog topics, as a link, a filter button, or a label. */
export function TagChip({ tag, href, active = false, count, onClick }: TagChipProps) {
  const className = `${base} ${active ? on : idle}`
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
