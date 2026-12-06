import type { ReactNode } from 'react'
import { AccentCard } from '@/components/ui/AccentCard'
import { LabeledList, type LabeledItem } from '@/components/ui/LabeledList'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'
import { IconHeading } from '@/components/ui/IconBadge'
import { textLinkClass } from '@/components/ui/buttonStyles'

type Link = { href: string; label: string }

interface WorkCardProps {
  icon: ReactNode
  iconTone: 'primary' | 'dark'
  title: string
  blurb: string
  listLabel: string
  /** Linked highlights, each with an optional one-line description. */
  items: LabeledItem[]
  /** Shown when items is empty. */
  emptyItem: Link
  ctas: Link[]
}

/** Home "My work" card: icon, blurb, a short list of highlights, and calls to action. */
export function WorkCard({ icon, iconTone, title, blurb, listLabel, items, emptyItem, ctas }: WorkCardProps) {
  return (
    <AccentCard as="section" className="flex flex-col">
      <IconHeading icon={icon} tone={iconTone}>
        {title}
      </IconHeading>
      <p className="text-text-secondary mb-6 leading-loose">{blurb}</p>
      <div className="mb-6">
        <p className="text-sm font-semibold text-text-primary mb-3 font-mono uppercase">{listLabel}</p>
        <LabeledList
          items={items.length > 0 ? items : [emptyItem]}
          stacked
          className="space-y-3 text-text-secondary"
          markerClassName="mt-0.5"
        />
      </div>
      <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2">
        {ctas.map((cta) => (
          <SmartLink key={cta.href} href={cta.href} className={textLinkClass}>
            {cta.label}
            <ArrowRightIcon />
          </SmartLink>
        ))}
      </div>
    </AccentCard>
  )
}
