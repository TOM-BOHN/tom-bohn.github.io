import { SITE_TILE, findBrand } from '@/lib/brands'

const SIZES = {
  sm: { box: 'w-9 h-9 rounded-md', icon: 'w-5 h-5', letter: 'text-xs font-semibold' },
  md: { box: 'w-12 h-12 rounded-full', icon: 'w-6 h-6', letter: 'text-lg font-bold' },
  lg: { box: 'w-16 h-16 rounded-full', icon: 'w-8 h-8', letter: 'text-2xl font-bold' },
} as const

/** Brand logo in its brand colors, or the title's first letter on the site's own tile. */
export function BrandAvatar({ id, title, size = 'sm', className = '' }: { id: string; title: string; size?: keyof typeof SIZES; className?: string }) {
  const brand = findBrand(id, title)
  const s = SIZES[size]

  if (!brand) {
    return (
      <span
        aria-hidden="true"
        className={`${s.box} ${s.letter} flex shrink-0 items-center justify-center ${className}`}
        style={{ color: SITE_TILE.color, backgroundColor: SITE_TILE.bgColor }}
      >
        {title.charAt(0).toUpperCase()}
      </span>
    )
  }

  const { IconComponent, color, bgColor } = brand
  return (
    <span
      aria-hidden="true"
      className={`${s.box} flex shrink-0 items-center justify-center ${className}`}
      style={{ color, backgroundColor: bgColor }}
    >
      <IconComponent className={s.icon} />
    </span>
  )
}
