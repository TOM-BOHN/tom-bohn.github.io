import type { ReactNode } from 'react'
import { glassFrameClass, glassStaticFrameClass } from './cardStyles'
import { eyebrowClass } from './textStyles'

/** The glass card frame on its own (cards whose heading isn't an eyebrow, like project facts). */
export const glassCardClass = `${glassFrameClass} p-5`

/** The same card when it isn't a link: it doesn't lift on hover (a section's body on the holiday card page). */
export const glassStaticCardClass = `${glassStaticFrameClass} p-5`

/**
 * The glass card as the container of a page section of prose (About): it
 * isn't a link, so it doesn't lift on hover, and in Xanga it merges into
 * the page box (theme-plain) so the page reads as one outer box.
 */
export const glassPanelClass = `${glassStaticCardClass} theme-plain sm:p-6`

/**
 * A glass card under a small eyebrow heading: detail-page sidebar cards, Hub
 * groups. A list of links is a `nav`; anything else a `section`.
 */
export function TitledCard({
  id,
  title,
  as: Tag = 'nav',
  className = '',
  children,
}: {
  id: string
  title: string
  as?: 'nav' | 'section'
  className?: string
  children: ReactNode
}) {
  return (
    <Tag className={`${glassCardClass} ${className}`} aria-labelledby={id}>
      <h2 id={id} className={`${eyebrowClass} text-text-secondary mb-3`}>
        {title}
      </h2>
      {children}
    </Tag>
  )
}
