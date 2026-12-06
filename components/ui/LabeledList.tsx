import type { ReactNode } from 'react'
import { SmartLink } from './SmartLink'
import { inlineLinkClass } from './buttonStyles'

export interface LabeledItem {
  label: string
  /** Makes the label a link. */
  href?: string
  body?: ReactNode
  /** This item's marker (an emoji); defaults to the list's. */
  marker?: string
}

/**
 * A list of "Label: body" rows behind a decorative marker (an orange arrow by
 * default, or an emoji per item): About's stack, history and highlights, Home's
 * open pages. `stacked` puts the body on its own smaller line under a linked
 * label (Home "My work" highlights).
 */
export function LabeledList({
  items,
  marker = '→',
  stacked = false,
  className = 'space-y-2',
  markerClassName = '',
}: {
  items: LabeledItem[]
  marker?: string
  stacked?: boolean
  className?: string
  markerClassName?: string
}) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.href ?? item.label} className="flex items-start gap-2">
          <span className={`text-accent-orange ${markerClassName}`} aria-hidden="true">
            {item.marker ?? marker}
          </span>
          <span>
            {item.href ? (
              <SmartLink href={item.href} className={inlineLinkClass}>
                {item.label}
              </SmartLink>
            ) : (
              <strong className="text-text-primary">{item.label}:</strong>
            )}
            {item.body &&
              (stacked ? (
                <span className="block text-sm text-text-secondary">{item.body}</span>
              ) : (
                <>
                  {item.href ? ': ' : ' '}
                  {item.body}
                </>
              ))}
          </span>
        </li>
      ))}
    </ul>
  )
}
