'use client'

import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { WINTER_HAT_IDS, WINTER_HAT_KEY } from '@/lib/winterHatModel'

/** The hat on the bio picture (saved in this browser) and its setter; read by the stage and the Share menu. */
export const useWinterHat = () => useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
