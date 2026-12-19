'use client'

import { useCallback, useMemo } from 'react'
import {
  ACCESSORY_KEY,
  parseAccessories,
  serializeAccessories,
  wearInSlot,
  type AccessorySlot,
  type AccessoryId,
} from '@/lib/photoAccessoryModel'
import { useStoredString } from '@/lib/useStoredString'

/** The accessories worn on the bio picture (saved in this browser), a setter for one slot, and one for a whole outfit. */
export function usePhotoAccessories(): {
  worn: AccessoryId[]
  wear: (slot: AccessorySlot, id: AccessoryId | null) => void
  set: (worn: readonly AccessoryId[]) => void
} {
  const [raw, write] = useStoredString(ACCESSORY_KEY)
  const worn = useMemo(() => parseAccessories(raw), [raw])
  const wear = useCallback(
    (slot: AccessorySlot, id: AccessoryId | null) => void write(serializeAccessories(wearInSlot(worn, slot, id))),
    [worn, write],
  )
  const set = useCallback((next: readonly AccessoryId[]) => void write(serializeAccessories(next)), [write])
  return { worn, wear, set }
}
