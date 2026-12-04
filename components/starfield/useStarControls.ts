'use client'

import { useTheme } from '@/components/ThemeProvider'
import { FEATURES } from '@/lib/features'
import { useStarfield } from '@/lib/useStarfield'

/**
 * The visitor's star settings plus `enabled`: the feature is on and the dark
 * theme is active (the only theme with stars). Every star control and effect
 * gates on `enabled`.
 */
export function useStarControls() {
  const { theme } = useTheme()
  return { enabled: FEATURES.starControls && theme === 'dark', ...useStarfield() }
}
