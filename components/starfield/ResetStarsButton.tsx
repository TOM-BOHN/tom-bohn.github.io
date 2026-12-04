'use client'

import { PowerIcon } from '@/components/ui/icons'
import { headerIconButtonClass } from '@/components/ui/buttonStyles'
import { useStarControls } from './useStarControls'

const LABEL = 'End disco and reset stars'

/**
 * "Put it all away": the header power button, shown only during Disco,
 * returns the stars to defaults, which ends Disco and everything that
 * derives from it (spec section 6c). Outside Disco the ✨ popover's Default
 * preset does the same.
 */
export function ResetStarsButton({ onReset }: { /** Runs after the reset, e.g. to announce it and move focus off this button, which is about to disappear. */ onReset?: () => void }) {
  const { reset } = useStarControls()

  return (
    <button
      type="button"
      onClick={() => {
        reset()
        onReset?.()
      }}
      aria-label={LABEL}
      title={LABEL}
      className={`${headerIconButtonClass} text-accent-orange`}
    >
      <PowerIcon />
    </button>
  )
}
