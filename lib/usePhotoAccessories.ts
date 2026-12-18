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

/** The accessories worn on the bio picture (saved in this browser), a toggle for one, and a setter for a whole outfit. */
export function usePhotoAccessories(): {
  worn: AccessoryId[]
  toggle: (id: AccessoryId) => void
  set: (worn: readonly AccessoryId[]) => void
} {
  const [raw, write] = useStoredString(ACCESSORY_KEY)
  const worn = useMemo(() => parseAccessories(raw), [raw])
  const toggle = useCallback((id: AccessoryId) => void write(serializeAccessories(toggleAccessory(worn, id))), [worn, write])
  const set = useCallback((next: readonly AccessoryId[]) => void write(serializeAccessories(next)), [write])
  return { worn, toggle, set }
}
