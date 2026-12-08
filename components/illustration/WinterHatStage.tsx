'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { WinterHatArt } from '@/components/illustration/WinterHats'
import { WinterHatPicker } from '@/components/illustration/WinterHatPicker'
import { useStarControls } from '@/components/starfield/useStarControls'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import {
  WINTER_HAT_IDS,
  WINTER_HAT_KEY,
  WINTER_HAT_PLACEMENT,
  wornWinterHat,
  type WornWinterHatId,
} from '@/lib/winterHatModel'

interface WinterHatContextValue {
  /** Winter Disco is dressing the photo: stage owns the float. */
  dressed: boolean
  overlay: ReactNode
}

const WinterHatContext = createContext<WinterHatContextValue>({ dressed: false, overlay: null })

/** Read by the framed photo so the hat mounts inside its relative box. */
export function useWinterHatSlot() {
  return useContext(WinterHatContext)
}

/** Hat overlay on the framed photo (brim-anchored percentages). */
function HatOverlay({ id }: { id: WornWinterHatId }) {
  const place = WINTER_HAT_PLACEMENT[id]
  return (
    <div
      key={id}
      className="winter-hat-overlay"
      style={
        {
          '--hat-brim': place.brim,
          '--hat-left': place.left,
          '--hat-width': place.width,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <WinterHatArt id={id} className="winter-hat-overlay-art" />
    </div>
  )
}

/**
 * Winter Disco gate for the bio picture: persists the hat choice, mounts the
 * picker, and provides an overlay for the photo frame. When Winter Disco is
 * off, children render unchanged.
 */
export function WinterHatStage({ children }: { children: ReactNode }) {
  const { disco, season } = useStarControls()
  const [hat, setHat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const winterDisco = disco && season.id === 'winter'
  const worn = wornWinterHat(hat)

  if (!winterDisco) return children

  return (
    <WinterHatContext.Provider value={{ dressed: true, overlay: worn ? <HatOverlay id={worn} /> : null }}>
      <div className="winter-hat-stage float-animation">
        <WinterHatPicker value={hat} onChange={setHat} />
        {children}
      </div>
    </WinterHatContext.Provider>
  )
}
