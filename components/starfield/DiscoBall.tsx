'use client'

import type { ReactNode } from 'react'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { useExitPresence } from '@/lib/usePresence'
import { useDiscoPlacement } from './useDiscoPlacement'

/**
 * Disco mode's centerpiece (the season's art, `children`: the mirror ball,
 * the moon) with soft beams turning behind it (their colors follow the
 * season, app/disco.css), on a stage marked with its season (data-season, the hook for
 * season CSS in app/disco.css). Drops from under the header when `show` turns on and rises away when it
 * turns off (instantly under reduced motion). Placement follows the season's
 * `anchorBesideTitle` (beside the title when there's room, else the top-right
 * corner; Winter stays in the corner), and scrolls away with the page. Decorative only:
 * hidden from assistive tech, no pointer events, below the page content.
 * Look: app/disco.css.
 */
export function DiscoBall({ show, season, children }: { show: boolean; season: DiscoSeasonId; children: ReactNode }) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'disco-rise')
  const stageRef = useDiscoPlacement()
  if (!rendered) return null

  return (
    <div ref={stageRef} className="disco" data-season={season} aria-hidden="true">
      <div className="disco-ball" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
        <div className="disco-ball-string" />
        <div className="disco-ball-body">
          <div className="disco-ball-beams" />
          {children}
        </div>
      </div>
    </div>
  )
}
