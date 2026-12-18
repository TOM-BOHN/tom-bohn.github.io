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
import { FaceArt } from '@/components/illustration/PhotoAccessories'
import { WinterHatArt, WinterHatTileArt } from '@/components/illustration/WinterHats'
import { WinterShirtArt } from '@/components/illustration/WinterShirts'
import { FACE_FIT, fitCardTransform, fitPoint } from '@/lib/faceModel'
import { QUICK_OUTFITS, isWearing, quickOutfit } from '@/lib/outfitModel'
import {
  ACCESSORY_SLOTS,
  FACE_ART_PLACEMENT,
  accessoriesIn,
  wornFaceArt,
  wornShirt,
  type AccessoryId,
  type FaceArtId,
} from '@/lib/photoAccessoryModel'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { usePhotoAccessories } from '@/lib/usePhotoAccessories'
import {
  WINTER_HATS,
  WINTER_HAT_IDS,
  WINTER_HAT_KEY,
  WINTER_HAT_PLACEMENT,
  hatLook,
  type BrimHatId,
  type WinterHatId,
  type WinterShirtStyle,
} from '@/lib/winterHatModel'
import { PhotoTilePicker } from './PhotoTilePicker'
import { useStarControls } from './useStarControls'

interface WinterHatContextValue {
  /** Winter Disco is dressing the photo: stage owns the float. */
  dressed: boolean
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt and face drawings stay inside the overflow-hidden photo card. */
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

/** Tiles in a folded row (the last is More): one row under the photo. */
const ROW_TILES = 4
/** Quick-outfit tiles while folded, More included: as many as fit beside the photo on desktop. */
const OUTFIT_TILES = 5

/** Hat overlay on the framed photo (brim-anchored percentages). */
function HatOverlay({ id }: { id: BrimHatId }) {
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
function ShirtOverlay({ id }: { id: WinterShirtStyle }) {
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

/**
 * The face drawings, each moved from the reference face onto the photo's
 * (FACE_FIT): anchored ones by their center and width, card-space ones by a
 * transform inside a card-filling box.
 */
function FaceOverlays({ ids }: { ids: readonly FaceArtId[] }) {
  return ids.map((id) => {
    const place = FACE_ART_PLACEMENT[id]
    if ('fill' in place) {
      return (
        <div key={id} className="photo-accessory-overlay photo-accessory-fill" aria-hidden="true">
          <FaceArt id={id} className="photo-accessory-art" stretch transform={fitCardTransform()} />
        </div>
      )
    }
    const at = fitPoint(place.at)
    return (
      <div
        key={id}
        className="photo-accessory-overlay"
        style={
          {
            '--accessory-x': `${at.x}%`,
            '--accessory-y': `${at.y}%`,
            '--accessory-width': `${place.width * FACE_FIT.sx}%`,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <FaceArt id={id} className="photo-accessory-art" />
      </div>
    )
  })
}

/** A hat's tile icon: its brim drawing, or its face drawing (earmuffs). */
function HatTileArt({ id, className }: { id: WinterHatId; className: string }) {
  const look = hatLook(id)
  if (look?.face && !look.brim) return <FaceArt id={look.face} className={className} tile />
  return <WinterHatTileArt id={look?.brim ?? 'none'} className={className} />
}

/** An accessory's tile icon: a shirt crop or a face drawing. */
function AccessoryTileArt({ id, className }: { id: AccessoryId; className: string }) {
  const shirt = wornShirt([id])
  const [face] = wornFaceArt([id])
  if (shirt) return <WinterShirtArt id={shirt} className={className} tile />
  return face ? <FaceArt id={face} className={className} tile /> : null
}

/**
 * Dresses the bio picture during Disco in a season with hats. Quick outfits
 * (QUICK_OUTFITS) sit beside the photo and set every part at once;
 * under it, a row per part (Hats, Eyewear, Beards, Shirts) changes one on its
 * own. Saves the hat and the accessories, and provides the overlays for the
 * photo frame, layered shirt, beard, eyewear, hat (LAYER_ORDER). Otherwise children render unchanged.
 */
export function WinterHatStage({ children }: { children: ReactNode }) {
  const { disco, season } = useStarControls()
  const [hat, setHat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const { worn, toggle, set } = usePhotoAccessories()

  if (!disco || !season.hats) return children

  const look = hatLook(hat)
  const shirt = wornShirt(worn)
  // Layers, bottom first: shirt, beard, eyewear, then the hat's face part (the brim hat is above the card).
  const faceArt: FaceArtId[] = [...wornFaceArt(worn), ...(look?.face ? [look.face] : [])]

  return (
    <WinterHatContext.Provider
      value={{
        dressed: true,
        hatOverlay: look?.brim ? <HatOverlay id={look.brim} /> : null,
        cardOverlay: (
          <>
            {shirt && <ShirtOverlay id={shirt} />}
            <FaceOverlays ids={faceArt} />
          </>
        ),
      }}
    >
      <div className="winter-hat-stage float-animation">
        <PhotoTilePicker
          label="Quick outfits"
          items={QUICK_OUTFITS}
          pressed={(id) => isWearing(quickOutfit(id), hat, worn)}
          onPick={(id) => {
            setHat(quickOutfit(id).hat)
            set(quickOutfit(id).accessories)
          }}
          art={(id, className) => {
            const { icon, hat: outfitHat } = quickOutfit(id)
            return icon === 'hat' ? (
              <HatTileArt id={outfitHat} className={className} />
            ) : (
              <AccessoryTileArt id={icon} className={className} />
            )
          }}
          foldAt={OUTFIT_TILES}
          noun="outfits"
        />
        <div className="photo-dress-column">
          {children}
          <PhotoTilePicker
            label="Hats"
            noun="hats"
            items={WINTER_HATS}
            pressed={(id) => id === hat}
            onPick={(id) => setHat(id === hat ? 'none' : id)}
            art={(id, className) => <HatTileArt id={id} className={className} />}
            foldAt={ROW_TILES}
          />
          {ACCESSORY_SLOTS.map((slot) => (
            <PhotoTilePicker
              key={slot.id}
              label={slot.label}
              noun={slot.noun}
              items={accessoriesIn(slot.id)}
              pressed={(id) => worn.includes(id)}
              onPick={toggle}
              art={(id, className) => <AccessoryTileArt id={id} className={className} />}
              foldAt={ROW_TILES}
            />
          ))}
        </div>
      </div>
    </WinterHatContext.Provider>
  )
}
