'use client'

import Image from 'next/image'
import type { ReactNode } from 'react'
import { PhotoDressPhoto, PhotoDressPickers, usePhotoDressSlot } from '@/components/starfield/PhotoDressSlot'
import { dividerClass } from '@/components/ui/cardStyles'
import { glassStaticCardClass } from '@/components/ui/TitledCard'
import { SITE } from '@/lib/site'

/** The framed headshot; reads the Winter Disco overlays from context when dressed. */
function PhotoFrame() {
  const { hatOverlay, cardOverlay, frameControl } = usePhotoDressSlot()
  return (
    // photo-frame / photo-frame-box: hooks for the dress-up's phone sizing (app/winter-hat.css).
    <div className="photo-frame w-64 md:w-80 float-animation">
      {/*
        Glow lives on the image card only. A filter on this relative wrapper
        would clip descendants (Santa tip, elf bell) that spill past the frame.
        Shirt and accessory overlays mount inside the overflow-hidden card so they clip to
        the frame; hats stay as siblings so tips can spill.
      */}
      <div className="photo-frame-box relative h-80 md:h-96 overflow-visible">
        <div className="absolute inset-0 border-2 border-accent-orange/40 rounded-t-lg pointer-events-none z-1" />
        <div className="theme-card relative w-full h-full rounded-lg overflow-hidden bg-bg-secondary shadow-2xl glow-orange">
          <Image src={SITE.photo} alt={SITE.name} fill className="object-cover" priority sizes="(min-width: 768px) 20rem, 16rem" />
          {cardOverlay}
        </div>
        {hatOverlay}
        {frameControl}
      </div>
      <div className="h-1.5 bg-linear-to-r from-accent-orange-hover via-accent-orange to-accent rounded-b-lg" />
    </div>
  )
}

/**
 * Framed, floating headshot of the Home and About heroes, dressed up during Winter Disco. The
 * page places its pickers (PhotoDressPickers) right after it on phones, so the two share the screen.
 */
export function ProfilePhoto() {
  return (
    <PhotoDressPhoto>
      <PhotoFrame />
    </PhotoDressPhoto>
  )
}

/**
 * ProfilePhoto's dress-up pickers in a glass card, for a page that has no card around them
 * (Home, About). Renders nothing while the photo can't be dressed.
 */
export function ProfilePhotoPickers({ className = '' }: { className?: string }) {
  return <PhotoDressPickers className={`${glassStaticCardClass} ${className}`} />
}

/**
 * The headshot beside `children` (the holiday card's greeting), with every dress-up tile in one
 * panel across both (its hint above the rows on desktop, after them on smaller screens, so the
 * photo and the rows share the screen), so a pick never moves the text. Phones put `children`
 * first, then the photo right above the rows. Sized by its container (`@container` above it).
 */
export function ProfilePhotoBeside({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="grid items-center gap-8 @2xl:grid-cols-[auto_minmax(0,1fr)] @2xl:gap-12">
        <div className="order-last flex justify-center @2xl:order-first">
          <ProfilePhoto />
        </div>
        <div className="space-y-4">{children}</div>
      </div>
      <PhotoDressPickers className={`${dividerClass} mt-4 pt-4 @2xl:mt-8 @2xl:pt-6`} />
    </>
  )
}
