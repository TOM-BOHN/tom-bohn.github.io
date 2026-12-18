import { focusRingClass } from '@/components/ui/buttonStyles'

/** Every control on the DJ stand shares one ink-style look (.dj-control, app/dj-stand.css). */
export const STAND_CONTROL_CLASS = 'dj-control text-xs'

/**
 * A labelled stand button that folds to its icon alone, one 32px square, on the folded
 * stand (.dj-icon-button, .dj-label and .dj-icon in app/dj-stand.css).
 */
export const STAND_BUTTON_CLASS = `${STAND_CONTROL_CLASS} dj-icon-button h-8 shrink-0 px-3 ${focusRingClass}`
