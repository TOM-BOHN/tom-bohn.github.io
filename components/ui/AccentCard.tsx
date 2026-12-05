import type { ReactNode } from 'react'

const TONE = {
  none: '',
  accent: 'border-l-4 border-l-accent',
  orange: 'border-l-4 border-l-accent-orange',
} as const

/**
 * The large glass card of the Home sections (My work, Dig deeper, Explore):
 * an optional accent stripe on the left, and `wide` spans both grid columns.
 */
export function AccentCard({
  tone = 'none',
  wide = false,
  as: Tag = 'div',
  className = '',
  children,
}: {
  tone?: keyof typeof TONE
  wide?: boolean
  as?: 'div' | 'section'
  className?: string
  children: ReactNode
}) {
  return (
    <Tag className={`glass-card rounded-xl p-8 ${TONE[tone]} ${wide ? 'md:col-span-2' : ''} ${className}`}>{children}</Tag>
  )
}
