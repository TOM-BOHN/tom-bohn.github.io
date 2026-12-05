import type { ReactNode } from 'react'

/**
 * Says a list has nothing to show. `card` (default) stands in for a whole
 * page's list; `inline` sits inside a panel or section that's empty.
 */
export function EmptyState({
  title,
  children,
  variant = 'card',
}: {
  title: string
  children?: ReactNode
  variant?: 'card' | 'inline'
}) {
  if (variant === 'inline') {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-text-secondary">{title}</p>
    )
  }
  return (
    <div className="text-center py-12 glass-card rounded-xl fade-in-up fade-in-up-delay-1">
      <p className="text-text-secondary mb-4">{title}</p>
      {children && <div className="text-text-secondary text-sm">{children}</div>}
    </div>
  )
}
