'use client'

import { useStarControls } from '@/components/starfield/useStarControls'
import { EnvelopeArt } from '@/components/illustration/Envelope'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { GreetingEyebrow } from './GreetingEyebrow'

/** The sealed card: who it's for, and one big button that opens it. */
export function SealedEnvelope({ name, onOpen }: { name: string | null; onOpen: () => void }) {
  const { enabled } = useStarControls()
  return (
    <div className="fade-in-up flex flex-col items-center gap-6 py-10 text-center">
      <GreetingEyebrow />
      <h1 className="text-3xl font-bold break-words text-text-primary md:text-4xl">
        {name ? `A card for ${name}` : 'A card for you'}
      </h1>
      <button type="button" onClick={onOpen} className={`greeting-envelope group rounded-lg ${focusRingClass}`}>
        <EnvelopeArt className="greeting-envelope-art" />
        <span className="greeting-envelope-label gradient-btn">Open the card</span>
      </button>
      {/* Music needs the DJ stand, which needs the dark theme's stars. */}
      {enabled && <p className="text-sm text-text-secondary">Turn your sound on: the card plays holiday music.</p>}
    </div>
  )
}
