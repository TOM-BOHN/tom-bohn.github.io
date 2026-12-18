import { SectionHeading } from '@/components/ui/SectionHeading'
import { glassCardClass } from '@/components/ui/TitledCard'
import { buttonDetailClass, focusRingClass, secondaryButtonDetailClass } from '@/components/ui/buttonStyles'
import { mediaFrameClass } from '@/components/ui/cardStyles'
import { GREETING } from '@/lib/greetingModel'

const COPY = GREETING.copy.backgrounds
const { picture, loop } = GREETING.backgrounds

/**
 * The winter sky as a video-call background, in one glass card: a small preview of the
 * loop (the picture as its poster; nothing more loads until play) beside the words and a
 * download for the picture and the loop.
 */
export function CallBackgrounds() {
  return (
    <section aria-labelledby="greeting-backgrounds" data-og-hide className="@container">
      <SectionHeading id="greeting-backgrounds" className="mb-6">
        {COPY.heading}
      </SectionHeading>
      <div className={`${glassCardClass} glass-static flex flex-col gap-5 @2xl:flex-row @2xl:items-center`}>
        <video
          className={`${mediaFrameClass} ${focusRingClass} aspect-video w-full shrink-0 @2xl:w-72`}
          src={loop.href}
          poster={picture.href}
          preload="none"
          controls
          loop
          muted
          playsInline
          aria-label={COPY.preview}
        />
        <div className="min-w-0 space-y-4">
          <p className="text-text-secondary">{COPY.intro}</p>
          <ul className="flex flex-wrap gap-3">
            {[picture, loop].map(({ href, label, detail }) => (
              <li key={href}>
                <a href={href} download className={secondaryButtonDetailClass}>
                  {label}
                  <span className={buttonDetailClass}>{detail}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-text-secondary">{COPY.tip}</p>
        </div>
      </div>
    </section>
  )
}
