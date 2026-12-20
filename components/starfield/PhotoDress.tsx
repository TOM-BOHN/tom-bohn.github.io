'use client'

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { FaceArt } from '@/components/illustration/PhotoAccessories'
import { WinterHatArt, WinterHatTileArt } from '@/components/illustration/WinterHats'
import { WinterShirtArt } from '@/components/illustration/WinterShirts'
import { FACE_FIT, fitPoint } from '@/lib/faceModel'
import { CUSTOM_OUTFIT, OUTFIT_STOPS, currentOutfit, quickOutfit, type OutfitStopId } from '@/lib/outfitModel'
import {
  ACCESSORY_SLOTS,
  FACE_ART_PLACEMENT,
  accessoriesIn,
  isShirt,
  wornIn,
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
import { NoneTileArt, CustomOutfitArt } from '@/components/illustration/TileMarks'
import { noneStop } from '@/lib/pickerModel'
import { matchesMedia, useMediaQuery } from '@/lib/useMediaQuery'
import { scrollBehavior } from '@/lib/usePrefersReducedMotion'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'
import { DRESS_UP_FULL, URL_STATE_KEYS } from '@/lib/urlState'
import { PhotoDialPicker } from './PhotoDialPicker'
import { PhotoDressFocus } from './PhotoDressFocus'
import { PhotoTilePicker } from './PhotoTilePicker'
import { DIAL_QUERY, type PickerProps } from './pickerParts'
import { useStarControls } from './useStarControls'

interface PhotoDressContextValue {
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt and face drawings stay inside the overflow-hidden photo card. */
  cardOverlay: ReactNode
  /** A control in the photo's corner (Full screen), inside the frame so it floats with the photo. */
  frameControl: ReactNode
}

const PhotoDressContext = createContext<PhotoDressContextValue>({
  hatOverlay: null,
  cardOverlay: null,
  frameControl: null,
})

/** The dress-up panel's words: its name and hint, and how each kind of row works (read after a row's name). */
const DRESS_UP_COPY = {
  label: 'Dress up the photo',
  hint: 'Dress me up: pick a quick outfit, or mix your own hat, glasses, beard and shirt. More party lights are on the DJ stand at the bottom of the screen.',
  outfitsHint: 'Pick one to put on the whole look. Custom shows when you mix your own.',
  rowHint: 'Pick one; None takes it off.',
  /** Under the title in focus mode, where there's no panel hint: the dials are the only controls. */
  focusHint: 'Drag a row; what stops in the box is worn.',
}

/** Read by the framed photo so the hat, shirt and face drawings mount in the right clip contexts. */
export function usePhotoDressSlot() {
  return useContext(PhotoDressContext)
}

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
function HatTileArt({ id, className }: { id: Exclude<WinterHatId, 'none'>; className: string }) {
  const look = hatLook(id)
  if (look?.brim) return <WinterHatTileArt id={look.brim} className={className} />
  return look?.face ? <FaceArt id={look.face} className={className} tile /> : null
}

/** An accessory's tile icon: a shirt crop or a face drawing. */
function AccessoryTileArt({ id, className }: { id: AccessoryId; className: string }) {
  return isShirt(id) ? <WinterShirtArt id={id} className={className} tile /> : <FaceArt id={id} className={className} tile />
}

/** A row's tile art, None's own mark first: every row starts with None. */
function withNone<T extends string>(art: (id: Exclude<T, 'none'>, className: string) => ReactNode) {
  return function tileArt(id: T, className: string) {
    return id === 'none' ? <NoneTileArt className={className} /> : art(id as Exclude<T, 'none'>, className)
  }
}

/** Tiles that wrap on desktop, a dial on phones and tablets. */
function PhotoPicker<T extends string>(props: PickerProps<T>) {
  const dial = useMediaQuery(DIAL_QUERY)
  return dial ? <PhotoDialPicker {...props} /> : <PhotoTilePicker {...props} />
}

/** The quick outfits: each sets the hat and every accessory at once; Custom shows a mix of your own. */
function QuickOutfitPicker() {
  const [hat, setHat] = useWinterHat()
  const { worn, set } = usePhotoAccessories()
  return (
    <PhotoPicker<OutfitStopId>
      label="Quick outfits"
      hint={DRESS_UP_COPY.outfitsHint}
      stops={OUTFIT_STOPS}
      value={currentOutfit(hat, worn)}
      restOnly={CUSTOM_OUTFIT.id}
      onPick={(id) => {
        if (id === CUSTOM_OUTFIT.id) return // never picked (restOnly); narrows id to a real outfit
        const outfit = quickOutfit(id)
        setHat(outfit.hat)
        set(outfit.accessories)
      }}
      art={withNone((id, className) => {
        if (id === CUSTOM_OUTFIT.id) return <CustomOutfitArt className={className} />
        const { icon, hat: outfitHat } = quickOutfit(id)
        if (icon !== 'hat') return <AccessoryTileArt id={icon} className={className} />
        return outfitHat === 'none' ? null : <HatTileArt id={outfitHat} className={className} />
      })}
    />
  )
}

const HAT_STOPS = [noneStop('hat'), ...WINTER_HATS]

/** A row per part (Hats, then ACCESSORY_SLOTS), each changing one part on its own, None first. */
function PartPickers() {
  const [hat, setHat] = useWinterHat()
  const { worn, wear } = usePhotoAccessories()
  return (
    <>
      <PhotoPicker<WinterHatId>
        label="Hats"
        hint={DRESS_UP_COPY.rowHint}
        stops={HAT_STOPS}
        value={hat}
        onPick={setHat}
        art={withNone((id, className) => <HatTileArt id={id} className={className} />)}
      />
      {ACCESSORY_SLOTS.map((slot) => (
        <PhotoPicker<AccessoryId | 'none'>
          key={slot.id}
          label={slot.label}
          hint={DRESS_UP_COPY.rowHint}
          stops={[noneStop(slot.noun), ...accessoriesIn(slot.id)]}
          value={wornIn(worn, slot.id)}
          onPick={(id) => wear(slot.id, id === 'none' ? null : id)}
          art={withNone((id, className) => <AccessoryTileArt id={id} className={className} />)}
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

/** Every row of the dress-up: Quick outfits, then a row per part. */
function DressUpRows() {
  return (
    <>
      <QuickOutfitPicker />
      <PartPickers />
    </>
  )
}

/**
 * Every picker of the dress-up in one panel, every tile showing (rows wrap when they run
 * out of room, and turn as dials on phones and tablets), centred on desktop at the width of
 * its longest row, with its hint (DRESS_UP_COPY) read as the panel's description. The pages
 * place it with the photo (PhotoDressPhoto): right under it on phones, so the two share the
 * screen. Renders nothing while the photo can't be dressed.
 */
export function PhotoDressPickers({ className = '' }: { className?: string }) {
  const introId = useId()
  const shown = useDressUp()
  const panel = useRef<HTMLElement>(null)
  const linked = useUrlParam(URL_STATE_KEYS.dress) === DRESS_UP_FULL
  // A focus-mode link (?dress=full) where there's no focus mode (desktop): bring the panel into view instead.
  useEffect(() => {
    if (!linked || !shown || matchesMedia(DIAL_QUERY)) return
    panel.current?.scrollIntoView({ block: 'center', behavior: scrollBehavior() })
    replaceUrlParam(URL_STATE_KEYS.dress, null)
  }, [linked, shown])
  if (!shown) return null
  return (
    <section
      ref={panel}
      aria-label={DRESS_UP_COPY.label}
      aria-describedby={introId}
      className={`photo-dress-panel ${className}`}
      data-folds-dj-stand
    >
      <div className="photo-dress-panel-body">
        <p id={introId} className="photo-dress-panel-intro text-sm text-text-secondary">
          {DRESS_UP_COPY.hint}
        </p>
        <DressUpRows />
      </div>
    </section>
  )
}

/**
 * Provides the overlays for the photo frame, layered shirt, beard, eyewear, hat
 * (LAYER_ORDER), from the saved hat and accessories.
 */
function PhotoDressProvider({ frameControl, children }: { frameControl: ReactNode; children: ReactNode }) {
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
        frameControl,
      }}
    >
      {children}
    </PhotoDressContext.Provider>
  )
}

/**
 * Dresses the bio picture during Disco in a season with `dressUp`, from the saved hat and
 * accessories, with room above for the tallest hats; its pickers are PhotoDressPickers,
 * placed by the page. Where the rows are dials (phones and tablets), a Full screen button
 * beside the photo opens it with every row in focus mode (PhotoDressFocus); `expandable`
 * is off for the photo inside it. Otherwise children render unchanged.
 */
export function PhotoDressPhoto({ children, expandable = true }: { children: ReactNode; expandable?: boolean }) {
  const dials = useMediaQuery(DIAL_QUERY)
  if (!useDressUp()) return children
  const frameControl = expandable && dials && (
    <div className="photo-dress-expand">
      <PhotoDressFocus title={DRESS_UP_COPY.label} hint={DRESS_UP_COPY.focusHint} photo={<PhotoDressPhoto expandable={false}>{children}</PhotoDressPhoto>}>
        <DressUpRows />
      </PhotoDressFocus>
    </div>
  )
  return (
    <PhotoDressProvider frameControl={frameControl}>
      <div className="photo-dress-stage">{children}</div>
    </PhotoDressProvider>
  )
}
