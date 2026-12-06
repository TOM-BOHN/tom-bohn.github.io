import type { ReactNode } from 'react'
import { StarField } from '@/components/starfield/StarField'

interface PageShellProps {
  children: ReactNode
}

/**
 * Shared page chrome: animated dark-mode backgrounds + centered content column.
 */
export function PageShell({ children }: PageShellProps) {
  return (
    <>
      <StarField />
      <div className="nebula-bg" aria-hidden="true" />

      {/* pb keeps the last card or line of text clear of the footer on every page.
          data-page-content: what the DJ stand's Hide text light hides (StarfieldEffects),
          leaving the stars and nebula above. */}
      <div className="page-shell container mx-auto pt-8 pb-20 relative z-10" data-page-content>
        <div className="page-box max-w-6xl mx-auto">{children}</div>
      </div>
    </>
  )
}
