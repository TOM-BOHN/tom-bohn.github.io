import type { ReactNode } from 'react'
import { chevronTitleClass } from './textStyles'

/** The site's "⟩ TITLE" section heading (h2), used on Home and About. */
export function SectionHeading({ children, id, className = 'mb-8' }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <h2 id={id} className={`${chevronTitleClass} ${className}`}>
      <span className="text-accent-orange" aria-hidden="true">⟩</span>
      {children}
    </h2>
  )
}
