'use client'

import { useTheme } from '@/components/ThemeProvider'
import { FEATURES } from '@/lib/features'
import { DISCO_SEASON_IDS, discoSeason } from '@/lib/discoSeasonModel'
import { isDisco } from '@/lib/starfieldModel'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { useStarfield } from '@/lib/useStarfield'

/** Where the season picker's choice is kept (this browser only). */
const SEASON_KEY = 'disco-season'

/**
 * The visitor's star settings plus `enabled`: the feature is on and the dark
 * theme is active (the only theme with stars), `disco`: enabled with the
 * sliders together at Disco's threshold (isDisco), and `season`: the Disco
 * season's row (the picker's choice while FEATURES.seasonPicker is on, else
 * the deployed FEATURES.discoSeason). Every star control and effect gates on these.
 */
export function useStarControls() {
  const { theme } = useTheme()
  const starfield = useStarfield()
  const [picked, setSeason] = useLocalStorageChoice(SEASON_KEY, DISCO_SEASON_IDS, FEATURES.discoSeason)
  const enabled = FEATURES.starControls && theme === 'dark'
  const season = discoSeason(FEATURES.seasonPicker ? picked : FEATURES.discoSeason)
  return { ...starfield, enabled, disco: enabled && isDisco(starfield.settings), season, setSeason }
}
