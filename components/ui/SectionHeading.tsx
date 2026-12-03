import type { ReactNode } from 'react'

/** The site's "⟩ TITLE" section heading (h2), used on Home and About. */
export function SectionHeading({ children, id, className = 'mb-8' }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <h2 id={id} className={`text-2xl font-bold text-text-primary font-mono flex items-center gap-3 ${className}`}>
      <span className="text-accent-orange" aria-hidden="true">⟩</span>
      {children}
    </h2>
  )
}
