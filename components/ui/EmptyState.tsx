import type { ReactNode } from 'react'

/**
 * Says a list has nothing to show. `card` (default) stands in for a whole
 * page's list; `inline` sits inside a panel or section that's empty.
 */
const LOOKS = {
  card: { frame: 'text-center py-12 glass-card rounded-xl fade-in-up fade-in-up-delay-1', title: 'text-text-secondary' },
  inline: { frame: 'theme-card theme-dashed rounded-lg border border-dashed border-border px-4 py-6 text-center', title: 'text-sm text-text-secondary' },
} as const

export function EmptyState({
  title,
  children,
  variant = 'card',
}: {
  title: string
  /** A way forward, e.g. "Clear the filter". */
  children?: ReactNode
  variant?: keyof typeof LOOKS
}) {
  const look = LOOKS[variant]
  return (
    <div className={look.frame}>
      <p className={`${look.title} ${children ? 'mb-4' : ''}`}>{title}</p>
      {children && <div className="text-text-secondary text-sm">{children}</div>}
    </div>
  )
}
