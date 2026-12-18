'use client'

import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { FaceArt } from '@/components/illustration/PhotoAccessories'
import { WinterHatArt, WinterHatTileArt } from '@/components/illustration/WinterHats'
import { WinterShirtArt } from '@/components/illustration/WinterShirts'
import { FACE_FIT, fitPoint } from '@/lib/faceModel'
import { QUICK_OUTFITS, isWearing, quickOutfit } from '@/lib/outfitModel'
import {
  ACCESSORY_SLOTS,
  FACE_ART_PLACEMENT,
  accessoriesIn,
  isShirt,
  wornFaceArt,
  wornShirt,
  type AccessoryId,
  type FaceArtId,
  type ShirtAccessoryId,
} from '@/lib/photoAccessoryModel'
import { useWinterHat } from '@/lib/useWinterHat'
import { usePhotoAccessories } from '@/lib/usePhotoAccessories'
import {
  WINTER_HATS,
  WINTER_HAT_PLACEMENT,
  hatLook,
  type BrimHatId,
  type WinterHatId,
} from '@/lib/winterHatModel'
import { PhotoTilePicker } from './PhotoTilePicker'
import { useStarControls } from './useStarControls'

interface PhotoDressContextValue {
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt and face drawings stay inside the overflow-hidden photo card. */
  cardOverlay: ReactNode
}

const PhotoDressContext = createContext<PhotoDressContextValue>({
  hatOverlay: null,
  cardOverlay: null,
})

/** Read by the framed photo so the hat, shirt and face drawings mount in the right clip contexts. */
export function usePhotoDressSlot() {
  return useContext(PhotoDressContext)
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
function ShirtOverlay({ id }: { id: ShirtAccessoryId }) {
  return (
    <div key={`shirt-${id}`} className="winter-shirt-overlay" aria-hidden="true">
      <WinterShirtArt id={id} className="winter-shirt-overlay-art" />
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
          <FaceArt id={id} className="photo-accessory-art" />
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
  return isShirt(id) ? <WinterShirtArt id={id} className={className} tile /> : <FaceArt id={id} className={className} tile />
}

/** The quick outfits: each sets the hat and every accessory at once. */
function QuickOutfitPicker({ foldAt }: { foldAt?: number }) {
  const [hat, setHat] = useWinterHat()
  const { worn, set } = usePhotoAccessories()
  return (
    <PhotoTilePicker
      label="Quick outfits"
      items={QUICK_OUTFITS}
      pressed={(id) => isWearing(quickOutfit(id), hat, worn)}
      onPick={(id) => {
        const outfit = quickOutfit(id)
        setHat(outfit.hat)
        set(outfit.accessories)
      }}
      art={(id, className) => {
        const { icon, hat: outfitHat } = quickOutfit(id)
        return icon === 'hat' ? (
          <HatTileArt id={outfitHat} className={className} />
        ) : (
          <AccessoryTileArt id={icon} className={className} />
        )
      }}
      foldAt={foldAt}
      noun="outfits"
      hint="Pick one to put on the whole look."
    />
  )
}

/** A row per part (Hats, then ACCESSORY_SLOTS), each changing one part on its own. */
function PartPickers({ foldAt }: { foldAt?: number }) {
  const [hat, setHat] = useWinterHat()
  const { worn, toggle } = usePhotoAccessories()
  return (
    <>
      <PhotoTilePicker
        label="Hats"
        noun="hats"
        items={WINTER_HATS}
        pressed={(id) => id === hat}
        onPick={(id) => setHat(id === hat ? 'none' : id)}
        art={(id, className) => <HatTileArt id={id} className={className} />}
        foldAt={foldAt}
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
          foldAt={foldAt}
        />
      ))}
    </>
  )
}

/** Whether the bio picture can be dressed now: Disco, in a season with `dressUp`. */
function useDressUp() {
  const { disco, season } = useStarControls()
  return disco && season.dressUp
}

/**
 * Every picker of the dress-up in one panel, every tile showing (rows wrap when they run
 * out of room, and swipe on phones), centred on desktop at the width of its longest row.
 * `intro` is its hint, read as the panel's description. Laid out with the photo by
 * ProfilePhotoBeside (components/ProfilePhoto.tsx). Renders nothing while the photo can't be dressed.
 */
export function PhotoDressPickers({ intro, className = '' }: { intro?: string; className?: string }) {
  const introId = useId()
  if (!useDressUp()) return null
  return (
    <section
      aria-label="Dress up the photo"
      aria-describedby={intro ? introId : undefined}
      className={`photo-dress-panel ${className}`}
      data-folds-dj-stand
      data-keep-clear
    >
      <div className="photo-dress-panel-body">
        {intro && (
          <p id={introId} className="photo-dress-panel-intro text-sm text-text-secondary">
            {intro}
          </p>
        )}
        <QuickOutfitPicker />
        <PartPickers />
      </div>
    </section>
  )
}

/**
 * Provides the overlays for the photo frame, layered shirt, beard, eyewear, hat
 * (LAYER_ORDER), from the saved hat and accessories.
 */
function PhotoDressProvider({ children }: { children: ReactNode }) {
  const [hat] = useWinterHat()
  const { worn } = usePhotoAccessories()
  const look = hatLook(hat)
  const shirt = wornShirt(worn)
  // Layers, bottom first: shirt, beard, eyewear, then the hat's face part (the brim hat is above the card).
  const faceArt: FaceArtId[] = [...wornFaceArt(worn), ...(look?.face ? [look.face] : [])]

  return (
    <PhotoDressContext.Provider
      value={{
        hatOverlay: look?.brim ? <HatOverlay id={look.brim} /> : null,
        cardOverlay: (
          <>
            {shirt && <ShirtOverlay id={shirt} />}
            <FaceOverlays ids={faceArt} />
          </>
        ),
      }}
    >
      {children}
    </PhotoDressContext.Provider>
  )
}

/**
 * Dresses the bio picture during Disco in a season with `dressUp`, its pickers around it:
 * quick outfits (QUICK_OUTFITS) beside the photo set every part at once, and under it a
 * row per part (Hats, Eyewear, Beards, Shirts) changes one on its own. The hat and the
 * accessories are saved. Otherwise children render unchanged.
 */
export function PhotoDressStage({ children }: { children: ReactNode }) {
  if (!useDressUp()) return children
  return (
    <PhotoDressProvider>
      {/* Only the photo floats (PhotoFrame); the tiles stay still under the pointer. */}
      <div className="photo-dress-stage" data-folds-dj-stand data-keep-clear>
        <QuickOutfitPicker foldAt={OUTFIT_TILES} />
        <div className="photo-dress-column">
          {children}
          <PartPickers foldAt={ROW_TILES} />
        </div>
      </div>
    </PhotoDressProvider>
  )
}

/**
 * The dressed bio picture alone, with room above for the tallest hats; PhotoDressPickers
 * goes elsewhere on the page (ProfilePhotoBeside). Otherwise children render unchanged.
 */
export function PhotoDressPhoto({ children }: { children: ReactNode }) {
  if (!useDressUp()) return children
  return (
    <PhotoDressProvider>
      <div className="photo-dress-stage photo-dress-stage-apart">{children}</div>
    </PhotoDressProvider>
  )
}
