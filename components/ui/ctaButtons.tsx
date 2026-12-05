import Link from 'next/link'
import { KeyIcon, MailIcon } from '@/components/ui/icons'
import { VIP_MAILTO } from '@/lib/site'

/** The two gradient calls to action Home and About share. `className` sets the width where they pair up. */
export function GetInTouchButton({ className = '' }: { className?: string }) {
  return (
    <Link href="/contact/" className={`gradient-btn ${className}`.trim()}>
      <MailIcon />
      Get in touch
    </Link>
  )
}

export function RequestVipButton({ className = '' }: { className?: string }) {
  return (
    <a href={VIP_MAILTO} className={`gradient-btn ${className}`.trim()}>
      <KeyIcon />
      Request VIP access
    </a>
  )
}
