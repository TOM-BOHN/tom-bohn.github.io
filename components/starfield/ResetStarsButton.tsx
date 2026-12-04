'use client'

import { PowerIcon } from '@/components/ui/icons'
import { disabledControlClass, headerIconButtonClass, secondaryButtonSmClass } from '@/components/ui/buttonStyles'
import { isDefaultStars } from '@/lib/starfieldModel'
import { useStarControls } from './useStarControls'

const VARIANTS = {
  /** Header power button, shown only during Disco (icon only, so the label is its name). */
  icon: { label: 'End disco and reset stars', className: `${headerIconButtonClass} text-accent-orange`, iconOnly: true },
  /** Full-width button at the bottom of the ✨ popover. */
  full: { label: 'Reset to defaults', className: `${secondaryButtonSmClass} w-full justify-center`, iconOnly: false },
} as const

interface ResetStarsButtonProps {
  variant: keyof typeof VARIANTS
  /** Runs after the reset, e.g. to announce it or move focus off a button that's about to disappear. */
  onReset?: () => void
}

/**
 * "Put it all away": returns the stars to defaults, which ends Disco and
 * everything that derives from it (spec section 6c). At defaults it's
 * aria-disabled (not disabled, so it keeps keyboard focus after a reset);
 * that only shows on `full`, since `icon` exists only during Disco.
 */
export function ResetStarsButton({ variant, onReset }: ResetStarsButtonProps) {
  const { settings, reset } = useStarControls()
  const atDefaults = isDefaultStars(settings)
  const { label, className, iconOnly } = VARIANTS[variant]

  const onClick = () => {
    reset()
    onReset?.()
  }

  return (
    <button
      type="button"
      onClick={atDefaults ? undefined : onClick}
      aria-disabled={atDefaults}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={`${className} ${disabledControlClass}`}
    >
      {iconOnly ? <PowerIcon /> : label}
    </button>
  )
}
