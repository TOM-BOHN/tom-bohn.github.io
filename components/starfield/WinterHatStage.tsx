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
import { AccessoryArt } from '@/components/illustration/PhotoAccessories'
import { WinterHatArt, WinterHatTileArt } from '@/components/illustration/WinterHats'
import { WinterShirtArt } from '@/components/illustration/WinterShirts'
import { ACCESSORY_PLACEMENT, ACCESSORY_SLOTS, accessoriesIn, type AccessoryId } from '@/lib/photoAccessoryModel'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { usePhotoAccessories } from '@/lib/usePhotoAccessories'
import {
  WINTER_HATS,
  WINTER_HAT_IDS,
  WINTER_HAT_KEY,
  WINTER_HAT_PLACEMENT,
  wornWinterHat,
  type WornWinterHatId,
} from '@/lib/winterHatModel'
import { useStarControls } from './useStarControls'
import { PhotoTilePicker } from './PhotoTilePicker'

interface WinterHatContextValue {
  /** Winter Disco is dressing the photo: stage owns the float. */
  dressed: boolean
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt and accessories stay inside the overflow-hidden photo card. */
  cardOverlay: ReactNode
}

const WinterHatContext = createContext<WinterHatContextValue>({
  dressed: false,
  hatOverlay: null,
  cardOverlay: null,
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
    <div ref={ref} key={`shirt-${id}`} className="winter-shirt-overlay" aria-hidden="true">
      <WinterShirtArt id={id} cardHeightPx={cardHeightPx} className="winter-shirt-overlay-art" />
    </div>
  )
}

/** Tiles in a folded accessory row (the last is More): one row under the photo. */
const ACCESSORY_ROW_TILES = 4

/** The worn accessories, each centered on its spot on the face (ACCESSORY_PLACEMENT). */
function AccessoryOverlays({ worn }: { worn: readonly AccessoryId[] }) {
  return worn.map((id) => {
    const place = ACCESSORY_PLACEMENT[id]
    return (
      <div
        key={id}
        className={`photo-accessory-overlay ${place.fill ? 'photo-accessory-fill' : ''}`}
        style={{ '--accessory-x': place.x, '--accessory-y': place.y, '--accessory-width': place.width } as CSSProperties}
        aria-hidden="true"
      >
        <AccessoryArt id={id} className="photo-accessory-art" stretch={place.fill} />
      </div>
    )
  })
}

/**
 * Dresses the bio picture during Disco in a season with hats: persists the hat choice and the
 * accessories (independent of each other), mounts the pickers (hats before
 * the photo, a row per accessory slot under it), and provides hat, shirt and accessory overlays for the photo frame. Otherwise
 * children render unchanged.
 */
export function WinterHatStage({ children }: { children: ReactNode }) {
  const { disco, season } = useStarControls()
  const [hat, setHat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const worn = wornWinterHat(hat)
  const [accessories, toggleAccessory] = usePhotoAccessories()

  if (!disco || !season.hats) return children

  return (
    <WinterHatContext.Provider
      value={{
        dressed: true,
        hatOverlay: worn ? <HatOverlay id={worn} /> : null,
        cardOverlay: (
          <>
            {worn && <ShirtOverlay id={worn} />}
            <AccessoryOverlays worn={accessories} />
          </>
        ),
      }}
    >
      <div className="winter-hat-stage float-animation">
        <PhotoTilePicker
          label="Winter hat for the photo"
          items={WINTER_HATS}
          pressed={(id) => id === hat}
          onPick={setHat}
          art={(id, className) => <WinterHatTileArt id={id} className={className} />}
        />
        <div className="photo-dress-column">
          {children}
          {ACCESSORY_SLOTS.map((slot) => (
            <PhotoTilePicker
              key={slot.id}
              label={slot.label}
              items={accessoriesIn(slot.id)}
              pressed={(id) => accessories.includes(id)}
              onPick={toggleAccessory}
              art={(id, className) => <AccessoryArt id={id} className={className} tile />}
              foldAt={ACCESSORY_ROW_TILES}
              noun={slot.noun}
            />
          ))}
        </div>
      </div>
    </WinterHatContext.Provider>
  )
}
