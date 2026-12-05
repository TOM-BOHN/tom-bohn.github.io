import type { ReactNode } from 'react'

const TONES = {
  /** Soft teal → orange wash (Home "Dig Deeper" cards). */
  accent: 'bg-linear-to-br from-accent/30 to-accent-orange/30',
  /** Soft orange → teal wash. */
  orange: 'bg-linear-to-br from-accent-orange/30 to-accent/30',
  /** Filled button color, for icons drawn in the button text color. */
  primary: 'bg-linear-to-br from-btn-primary to-btn-primary-hover shadow-lg',
  /** Near-black, for brand marks like GitHub. */
  dark: 'bg-linear-to-br from-gray-700 to-gray-900 shadow-lg',
} as const

const SIZES = { md: 'w-12 h-12', lg: 'w-14 h-14' } as const

/** Rounded square behind a card's icon, shared by Home, Contact, and similar cards. */
export function IconBadge({
  children,
  tone = 'accent',
  size = 'lg',
  className = '',
}: {
  children: ReactNode
  tone?: keyof typeof TONES
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <div className={`${SIZES[size]} ${TONES[tone]} rounded-xl flex items-center justify-center icon-bounce shrink-0 ${className}`}>
      {children}
    </div>
  )
}

/** Icon badge + card title on one row. Every card title uses the default size, so cards match across pages. */
export function IconHeading({
  icon,
  tone,
  size,
  children,
  as: Heading = 'h3',
}: {
  icon: ReactNode
  tone?: keyof typeof TONES
  size?: keyof typeof SIZES
  children: ReactNode
  as?: 'h2' | 'h3'
}) {
  return (
    <div className="flex items-center gap-4 mb-4">
      <IconBadge tone={tone} size={size}>
        {icon}
      </IconBadge>
      <Heading className="text-xl font-bold text-text-primary">{children}</Heading>
    </div>
  )
}
