'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useOnDemand } from '@/lib/onDemand'
import { photoDress } from './parts'
import { useStarControls } from './useStarControls'

/*
 * Where the bio-picture dress-up plugs into the page: what every visitor downloads of it.
 * The drawings, pickers and CSS (PhotoDress.tsx) follow when the photo can first be dressed.
 */

interface PhotoDressContextValue {
  /** Hat spills past the frame (sibling of the clipped card). */
  hatOverlay: ReactNode
  /** Shirt and face drawings stay inside the overflow-hidden photo card. */
  cardOverlay: ReactNode
  /** A control in the photo's corner (Full screen), inside the frame so it floats with the photo. */
  frameControl: ReactNode
}

export const PhotoDressContext = createContext<PhotoDressContextValue>({
  hatOverlay: null,
  cardOverlay: null,
  frameControl: null,
})

/** Read by the framed photo so the hat, shirt and face drawings mount in the right clip contexts. */
export function usePhotoDressSlot() {
  return useContext(PhotoDressContext)
}

/** The dress-up's code while the bio picture can be dressed (Disco, in a season with `dressUp`) and it has arrived, else null. */
function useDressUp() {
  const { disco, season } = useStarControls()
  const wanted = disco && season.dressUp
  const dress = useOnDemand(photoDress, wanted)
  return wanted ? dress : null
}

/** The bio picture, dressed when it can be (DressedPhoto); otherwise children render unchanged. */
export function PhotoDressPhoto({ children }: { children: ReactNode }) {
  const dress = useDressUp()
  return dress ? <dress.DressedPhoto>{children}</dress.DressedPhoto> : children
}

/** The dress-up's picker panel (DressPickers). Renders nothing while the photo can't be dressed. */
export function PhotoDressPickers({ className }: { className?: string }) {
  const dress = useDressUp()
  return dress && <dress.DressPickers className={className} />
}
