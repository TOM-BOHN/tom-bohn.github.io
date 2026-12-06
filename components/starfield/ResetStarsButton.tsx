'use client'

import { PowerIcon } from '@/components/ui/icons'
import { focusRingClass, headerIconButtonClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { STAR_TRIGGER_ID } from './ids'
import { useStarControls } from './useStarControls'

const VARIANTS = {
  /** Header power button beside ✨, shown only during Disco (icon only, so the label is its name). */
  header: { label: 'End disco and reset stars', className: `${headerIconButtonClass} text-accent-orange`, iconOnly: true, iconClassName: undefined },
  /** On the DJ stand's mixer. */
  stand: { label: 'Party’s over', className: `dj-control inline-flex h-8 items-center gap-1.5 px-3 text-xs font-semibold ${focusRingClass}`, iconOnly: false, iconClassName: 'block h-3.5 w-3.5' },
  /** On the home page's Disco mode card, in place of "Start the party". */
  card: { label: 'Party’s over', className: secondaryButtonClass, iconOnly: false, iconClassName: 'block h-3.5 w-3.5' },
} as const

interface ResetStarsButtonProps {
  variant: keyof typeof VARIANTS
  /** Runs after the reset, e.g. to announce it. */
  onReset?: () => void
}

/**
 * "Put it all away": returns the stars to defaults, which ends Disco and
 * everything that derives from it, the DJ stand and its music included
 * (spec section 6c). Both places it lives disappear with Disco, so focus
 * moves to the ✨ button. Outside Disco, the ✨ popover's Default preset
 * does the same reset.
 */
export function ResetStarsButton({ variant, onReset }: ResetStarsButtonProps) {
  const { reset } = useStarControls()
  const { label, className, iconOnly, iconClassName } = VARIANTS[variant]

  return (
    <button
      type="button"
      onClick={() => {
        reset()
        onReset?.()
        document.getElementById(STAR_TRIGGER_ID)?.focus()
      }}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={className}
    >
      <PowerIcon className={iconClassName} />
      {!iconOnly && label}
    </button>
  )
}
