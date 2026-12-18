'use client'

import Image from 'next/image'
import type { ComponentProps } from 'react'
import { usePhotoDressSlot, PhotoDressStage } from '@/components/starfield/PhotoDressStage'
import { SITE } from '@/lib/site'

/** The framed headshot; reads the Winter Disco overlays from context when dressed. */
function PhotoFrame() {
  const { hatOverlay, cardOverlay } = usePhotoDressSlot()
  return (
    <div className="w-64 md:w-80 float-animation">
      {/*
        Glow lives on the image card only. A filter on this relative wrapper
        would clip descendants (Santa tip, elf bell) that spill past the frame.
        Shirt and accessory overlays mount inside the overflow-hidden card so they clip to
        the frame; hats stay as siblings so tips can spill.
      */}
      <div className="relative h-80 md:h-96 overflow-visible">
        <div className="absolute inset-0 border-2 border-accent-orange/40 rounded-t-lg pointer-events-none z-1" />
        <div className="theme-card relative w-full h-full rounded-lg overflow-hidden bg-bg-secondary shadow-2xl glow-orange">
          <Image src={SITE.photo} alt={SITE.name} fill className="object-cover" priority sizes="(min-width: 768px) 20rem, 16rem" />
          {cardOverlay}
        </div>
        {hatOverlay}
      </div>
      <div className="h-1.5 bg-linear-to-r from-accent-orange-hover via-accent-orange to-accent rounded-b-lg" />
    </div>
  )
}

/**
 * Framed, floating headshot shared by the Home and About heroes and the holiday card.
 * `pickers` places the dress-up tiles (PhotoDressStage): around the photo, or apart.
 */
export function ProfilePhoto({ pickers }: { pickers?: ComponentProps<typeof PhotoDressStage>['pickers'] }) {
  return (
    <PhotoDressStage pickers={pickers}>
      <PhotoFrame />
    </PhotoDressStage>
  )
}
