import { EmptyState } from './EmptyState'
import { textButtonClass } from './buttonStyles'

/** What a filtered list shows when nothing matches: "No posts match." and a way out. */
export function NoMatches({ noun, onClear }: { noun: string; onClear: () => void }) {
  return (
    <EmptyState title={`No ${noun} match.`}>
      <button type="button" onClick={onClear} className={textButtonClass}>
        Clear the filter
      </button>
    </EmptyState>
  )
}
