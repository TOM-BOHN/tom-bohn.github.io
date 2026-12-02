import type { ReactNode } from 'react'

/** Centered card for a list with nothing to show yet. */
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="text-center py-12 glass-card rounded-xl fade-in-up fade-in-up-delay-1">
      <p className="text-text-secondary mb-4">{title}</p>
      {children && <div className="text-text-secondary text-sm">{children}</div>}
    </div>
  )
}
