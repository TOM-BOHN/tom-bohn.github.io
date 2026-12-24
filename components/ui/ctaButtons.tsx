import Link from 'next/link'
import { ctaButtonClass } from '@/components/ui/buttonStyles'
import { KeyIcon, MailIcon } from '@/components/ui/icons'
import { VIP_MAILTO } from '@/lib/site'

/** The full-size gradient calls to action: About pairs the two (`className` sets their width), Home uses Join. */
export function GetInTouchButton({ className = '' }: { className?: string }) {
  return (
    <Link href="/contact/" className={`${ctaButtonClass} ${className}`.trim()}>
      <MailIcon />
      Get in touch
    </Link>
  )
}

export function JoinVipButton({ className = '' }: { className?: string }) {
  return (
    <a href={VIP_MAILTO} className={`${ctaButtonClass} ${className}`.trim()}>
      <KeyIcon />
      Join the VIP list
    </a>
  )
}
