'use client'

import { PowerIcon } from '@/components/ui/icons'
import { headerIconButtonClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { FEATURES } from '@/lib/features'
import { STAR_MESSAGES, announce } from './announcement'
import { STAND_BUTTON_CLASS } from './standStyles'
import { STAR_TRIGGER_ID } from './ids'
import { useStarControls } from './useStarControls'

const VARIANTS = {
  /**
   * Header power button beside ✨, shown only during Disco (icon only, so the
   * label is its name). Phones have no room for it, and the DJ stand's own
   * button does the same, so it waits for `sm` while the stand is up.
   */
  header: {
    label: 'End disco and reset stars',
    className: `${headerIconButtonClass} text-accent-orange-text ${FEATURES.djStand ? 'max-sm:hidden' : ''}`,
    iconOnly: true,
    iconClassName: undefined,
    labelClassName: undefined,
    tooltip: true,
  },
  /** On the DJ stand; folded to its icon on the folded stand (.dj-icon-button, .dj-label). */
  stand: {
    label: 'Party’s over',
    className: `${STAND_BUTTON_CLASS} inline-flex items-center gap-1.5 font-semibold`,
    iconOnly: false,
    iconClassName: 'block h-3.5 w-3.5',
    labelClassName: 'dj-label',
    tooltip: true,
  },
  /** On the home page's Disco mode card, in place of "Start the party". */
  card: { label: 'Party’s over', className: secondaryButtonClass, iconOnly: false, iconClassName: 'block h-3.5 w-3.5', labelClassName: undefined, tooltip: false },
} as const

/**
 * "Put it all away": returns the stars to defaults, which ends Disco and
 * everything that derives from it, the DJ stand and its music included
 * (spec section 6c). Both places it lives disappear with Disco, so focus
 * moves to the ✨ button. Outside Disco, the ✨ popover's Default preset
 * does the same reset.
 */
export function ResetStarsButton({ variant }: { variant: keyof typeof VARIANTS }) {
  const { reset } = useStarControls()
  const { label, className, iconOnly, iconClassName, labelClassName, tooltip } = VARIANTS[variant]

  return (
    <button
      type="button"
      onClick={() => {
        reset()
        announce(STAR_MESSAGES.resetDisco)
        document.getElementById(STAR_TRIGGER_ID)?.focus()
      }}
      aria-label={iconOnly ? label : undefined}
      title={tooltip ? label : undefined}
      className={className}
    >
      <PowerIcon className={iconClassName} />
      {!iconOnly && <span className={labelClassName}>{label}</span>}
    </button>
  )
}
