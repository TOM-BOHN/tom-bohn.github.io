'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ProfilePhoto } from '@/components/ProfilePhoto'
import { STAR_MESSAGES, announce } from '@/components/starfield/announcement'
import { PhotoDressPickers } from '@/components/starfield/PhotoDressStage'
import { useStarControls } from '@/components/starfield/useStarControls'
import { glassPanelClass } from '@/components/ui/TitledCard'
import { dividerClass } from '@/components/ui/cardStyles'
import { GREETING, GREETING_OPENED_KEY, greetingHeadline } from '@/lib/greetingModel'
import { RECIPIENT_PARAM, readRecipient } from '@/lib/greetingName'
import { MAX_STARS } from '@/lib/starfieldModel'
import { useDiscoParty } from '@/lib/useDiscoParty'
import { useHydrated } from '@/lib/useHydrated'
import { useSessionFlag } from '@/lib/useSessionFlag'
import { useUrlParam } from '@/lib/useUrlParam'
import { ExploreAfterCard } from './ExploreAfterCard'
import { GreetingEyebrow } from './GreetingEyebrow'
import { SealedEnvelope } from './SealedEnvelope'
import { SendCard } from './SendCard'

/**
 * The holiday card: a sealed envelope that, opened, starts the Winter party
 * (Disco stars, a few lights, the holiday playlist) and shows the greeting,
 * then points at the rest of the site. The look is the page's scene
 * (lib/sceneModel.ts), so none of it is saved unless the visitor keeps it.
 */
export function GreetingCard() {
  const name = readRecipient(useUrlParam(RECIPIENT_PARAM))
  const { setAll } = useStarControls()
  const { setParty } = useDiscoParty()
  const [opened, markOpened] = useSessionFlag(GREETING_OPENED_KEY)
  const hydrated = useHydrated()
  const headingRef = useRef<HTMLHeadingElement>(null)

  const startParty = useCallback(() => {
    setAll(MAX_STARS)
    setParty({ hideText: false, lights: GREETING.openLights })
  }, [setAll, setParty])

  // Opened earlier in this tab: a reload starts the party again (the page's
  // scene began with none). Once, on arrival; the visitor's changes after
  // that are theirs.
  const reopened = useRef(false)
  useEffect(() => {
    if (!opened || reopened.current) return
    reopened.current = true
    startParty()
  }, [opened, startParty])

  // The open click is the gesture that lets the DJ stand start the music.
  const open = () => {
    reopened.current = true
    markOpened()
    startParty()
    announce(STAR_MESSAGES.discoOn)
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  // The static HTML can't know the name or whether the card was opened, so it
  // holds the space (no flash of "A card for you", or of the envelope on reload).
  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />
  if (!opened) return <SealedEnvelope name={name} onOpen={open} />

  // Sized by its own width, not the window: Xanga puts the page in a narrow column.
  return (
    <div className="fade-in-up space-y-12 @container">
      <article aria-labelledby="greeting-heading" className={glassPanelClass}>
        <div className="grid items-center gap-8 @2xl:grid-cols-[auto_minmax(0,1fr)] @2xl:gap-12">
          {/* On phones the greeting comes first: the DJ stand covers the lower half of the screen. */}
          <div className="order-last flex justify-center @2xl:order-first">
            <ProfilePhoto pickers="apart" />
          </div>
          <div className="space-y-4">
            <GreetingEyebrow />
            <h1
              id="greeting-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-4xl font-bold break-words text-text-primary focus:outline-hidden @2xl:text-5xl"
            >
              {greetingHeadline(name)}
            </h1>
            {GREETING.message.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-text-secondary">
                {paragraph}
              </p>
            ))}
            <p className="text-xl font-semibold text-text-primary">– {GREETING.signoff}</p>
          </div>
        </div>
        {/* Under the photo and the greeting, across the card, so a pick never moves the greeting. */}
        <PhotoDressPickers
          className={`${dividerClass} mt-8 pt-6`}
          intro={<p className="text-sm text-text-secondary">{GREETING.copy.card.toysHint}</p>}
        />
      </article>
      <ExploreAfterCard />
      <SendCard />
    </div>
  )
}
