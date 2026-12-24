import { eyebrowClass } from '@/components/ui/textStyles'
import { GREETING } from '@/lib/greetingModel'

/** "Season's greetings · 2026", over the envelope and the opened card. */
export function GreetingEyebrow() {
  return (
    <p className={`${eyebrowClass} text-accent-orange-text`}>
      {GREETING.eyebrow} · {GREETING.year}
    </p>
  )
}
