import { SectionHeading } from '@/components/ui/SectionHeading'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { GREETING } from '@/lib/greetingModel'

const COPY = GREETING.copy.backgrounds
const [PICTURE, LOOP] = GREETING.backgrounds

/**
 * The winter sky as a video-call background: a preview of the loop (the picture as its
 * poster; nothing more loads until play) and a download for the picture and the loop.
 */
export function CallBackgrounds() {
  return (
    <section aria-labelledby="greeting-backgrounds" data-og-hide>
      <SectionHeading id="greeting-backgrounds" className="mb-4">
        {COPY.heading}
      </SectionHeading>
      <p className="mb-4 text-text-secondary">{COPY.intro}</p>
      <video
        className="theme-card mb-4 aspect-video w-full max-w-2xl rounded-lg border border-border bg-bg-secondary"
        src={LOOP.href}
        poster={PICTURE.href}
        preload="none"
        controls
        loop
        muted
        playsInline
        aria-label={COPY.preview}
      />
      <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
        {GREETING.backgrounds.map(({ href, label, detail }) => (
          <li key={href} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a href={href} download className={secondaryButtonClass} aria-describedby={`${href}-detail`}>
              {label}
            </a>
            <span id={`${href}-detail`} className="text-sm text-text-secondary">
              {detail}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-text-secondary">{COPY.tip}</p>
    </section>
  )
}
