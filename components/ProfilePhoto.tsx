import Image from 'next/image'
import { SITE } from '@/lib/site'

/** Framed, floating headshot shared by the Home and About heroes. */
export function ProfilePhoto() {
  return (
    <div className="w-64 md:w-80 float-animation">
      <div className="relative h-80 md:h-96 glow-orange">
        <div className="absolute inset-0 border-2 border-accent-orange/40 rounded-t-lg" />
        <div className="theme-card relative w-full h-full rounded-lg overflow-hidden bg-bg-secondary shadow-2xl">
          <Image src={SITE.photo} alt={SITE.name} fill className="object-cover" priority sizes="(min-width: 768px) 20rem, 16rem" />
        </div>
      </div>
      <div className="h-1.5 bg-linear-to-r from-accent-orange-hover via-accent-orange to-accent rounded-b-lg" />
    </div>
  )
}
