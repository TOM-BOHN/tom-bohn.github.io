import type { ReactNode } from 'react'
import { BrandAvatar } from './BrandAvatar'
import { SmartLink } from './SmartLink'
import { cardLinkClass } from './cardStyles'

const SIZES = {
  /** Links page: many small tiles in a grid. */
  sm: {
    tile: 'flex h-full items-center sm:items-start gap-3',
    avatar: 'sm',
    title: 'text-sm leading-snug',
    description: 'text-xs mt-1 leading-snug',
  },
  /** Hub: a few larger tiles per card. */
  md: {
    tile: 'flex items-center gap-4',
    avatar: 'md',
    title: '',
    description: 'text-sm',
  },
} as const

interface LinkTileProps {
  id: string
  href: string
  title: string
  description?: string
  size?: keyof typeof SIZES
  /** Beside the title, e.g. a StatusBadge. */
  badge?: ReactNode
}

/** A brand avatar, title and short description, linking out (or in) as one card. */
export function LinkTile({ id, href, title, description, size = 'sm', badge }: LinkTileProps) {
  const s = SIZES[size]
  return (
    <SmartLink href={href} className={`${cardLinkClass} ${s.tile}`}>
      <BrandAvatar id={id} title={title} size={s.avatar} className="group-hover:scale-105 transition-transform" />
      <span className="min-w-0">
        <span className={`block font-semibold text-text-primary group-hover:text-accent transition-colors ${s.title}`}>
          {title}
          {badge && <span className="ml-2">{badge}</span>}
        </span>
        {description && <span className={`block text-text-secondary ${s.description}`}>{description}</span>}
      </span>
    </SmartLink>
  )
}
