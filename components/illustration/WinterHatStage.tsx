'use client'

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { WinterHatArt } from '@/components/illustration/WinterHats'
import { WinterHatPicker } from '@/components/illustration/WinterHatPicker'
import { WinterShirtArt } from '@/components/illustration/WinterShirts'
import { useStarControls } from '@/components/starfield/useStarControls'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import {
  WINTER_HAT_IDS,
  WINTER_HAT_KEY,
  WINTER_HAT_PLACEMENT,
  WINTER_SHIRT_OUTLINE,
  wornWinterHat,
  type WornWinterHatId,
} from '@/lib/winterHatModel'

interface WinterHatContextValue {
  /** Winter Disco is dressing the photo: stage owns the float. */
  dressed: boolean
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt stays inside the overflow-hidden photo card. */
  shirtOverlay: ReactNode
}

const WinterHatContext = createContext<WinterHatContextValue>({
  dressed: false,
  hatOverlay: null,
  shirtOverlay: null,
})

/** Read by the framed photo so hat + shirt mount in the right clip contexts. */
export function useWinterHatSlot() {
  return useContext(WinterHatContext)
}

/** Hat overlay on the framed photo (brim-anchored percentages). */
function HatOverlay({ id }: { id: WornWinterHatId }) {
  const place = WINTER_HAT_PLACEMENT[id]
  return (
    <div
      key={`hat-${id}`}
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

/** Shirt outline template — full-card overlay; card clips the spill. */
function ShirtOverlay({ id }: { id: WornWinterHatId }) {
  const ref = useRef<HTMLDivElement>(null)
  const [cardHeightPx, setCardHeightPx] = useState(384)

  useLayoutEffect(() => {
    const card = ref.current?.parentElement
    if (!card) return
    const measure = () => setCardHeightPx(card.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(card)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      key={`shirt-${id}`}
      className="winter-shirt-overlay"
      style={{ transform: `translateY(${WINTER_SHIRT_OUTLINE.nudgeYPx}px)` }}
      aria-hidden="true"
    >
      <WinterShirtArt id={id} cardHeightPx={cardHeightPx} className="winter-shirt-overlay-art" />
    </div>
  )
}

/**
 * Winter Disco gate for the bio picture: persists the hat choice, mounts the
 * picker, and provides hat + shirt overlays for the photo frame. When Winter
 * Disco is off, children render unchanged.
 */
export function WinterHatStage({ children }: { children: ReactNode }) {
  const { disco, season } = useStarControls()
  const [hat, setHat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const winterDisco = disco && season.id === 'winter'
  const worn = wornWinterHat(hat)

  if (!winterDisco) return children

  return (
    <WinterHatContext.Provider
      value={{
        dressed: true,
        hatOverlay: worn ? <HatOverlay id={worn} /> : null,
        shirtOverlay: worn ? <ShirtOverlay id={worn} /> : null,
      }}
    >
      <div className="winter-hat-stage float-animation">
        <WinterHatPicker value={hat} onChange={setHat} />
        {children}
      </div>
    </WinterHatContext.Provider>
  )
}
