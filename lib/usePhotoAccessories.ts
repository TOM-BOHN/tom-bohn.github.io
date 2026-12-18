'use client'

import { useCallback, useMemo } from 'react'
import {
  ACCESSORY_KEY,
  parseAccessories,
  serializeAccessories,
  toggleAccessory,
  type AccessoryId,
} from '@/lib/photoAccessoryModel'
import { useStoredString } from '@/lib/useStoredString'

/** The accessories worn on the bio picture (saved in this browser) and a toggle for one. */
export function usePhotoAccessories(): [AccessoryId[], (id: AccessoryId) => void] {
  const [raw, write] = useStoredString(ACCESSORY_KEY)
  const worn = useMemo(() => parseAccessories(raw), [raw])
  const toggle = useCallback((id: AccessoryId) => void write(serializeAccessories(toggleAccessory(worn, id))), [worn, write])
  return [worn, toggle]
}
