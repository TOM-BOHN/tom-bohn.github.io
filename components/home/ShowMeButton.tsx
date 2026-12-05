import { textButtonClass } from '@/components/ui/buttonStyles'

/** "Show me" at the end of an Explore card's hint: pulses the header control the card talks about. */
export function ShowMeButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${textButtonClass} underline underline-offset-2`}>
      Show me
    </button>
  )
}
