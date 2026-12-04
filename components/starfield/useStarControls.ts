'use client'

import { useTheme } from '@/components/ThemeProvider'
import { FEATURES } from '@/lib/features'
import { isDisco } from '@/lib/starfieldModel'
import { useStarfield } from '@/lib/useStarfield'

/**
 * The visitor's star settings plus `enabled`: the feature is on and the dark
 * theme is active (the only theme with stars), and `disco`: enabled with the
 * sliders together at Disco's threshold (isDisco). Every star control and effect gates on these.
 */
export function useStarControls() {
  const { theme } = useTheme()
  const starfield = useStarfield()
  const enabled = FEATURES.starControls && theme === 'dark'
  return { ...starfield, enabled, disco: enabled && isDisco(starfield.settings) }
}
