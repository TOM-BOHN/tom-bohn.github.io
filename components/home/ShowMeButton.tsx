import { inlineLinkClass } from '@/components/ui/buttonStyles'

/**
 * "Show me" at the end of an Explore card's hint: pulses the header control the
 * card talks about. An overlay gives it a ~32px tap area without making
 * its line taller than the sentence around it.
 */
export function ShowMeButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${inlineLinkClass} relative after:absolute after:inset-x-0 after:-inset-y-1.5`}>
      Show me
    </button>
  )
}
