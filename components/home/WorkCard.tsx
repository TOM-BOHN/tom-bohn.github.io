import type { ReactNode } from 'react'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'

export interface WorkCardItem {
  href: string
  label: string
  hint?: string
}

interface WorkCardProps {
  icon: ReactNode
  /** Classes for the icon badge background. */
  iconClassName: string
  title: string
  blurb: string
  listLabel: string
  items: WorkCardItem[]
  /** Shown when items is empty. */
  emptyItem: WorkCardItem
  ctas: WorkCardItem[]
}

/** Home "My work" card: icon, blurb, a short list of highlights, and calls to action. */
export function WorkCard({ icon, iconClassName, title, blurb, listLabel, items, emptyItem, ctas }: WorkCardProps) {
  const list = items.length > 0 ? items : [emptyItem]
  return (
    <section className="glass-card rounded-xl p-8 flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center icon-bounce shadow-lg ${iconClassName}`}>
          {icon}
        </div>
        <h3 className="text-3xl font-bold text-text-primary">{title}</h3>
      </div>
      <p className="text-text-secondary mb-6 leading-loose">{blurb}</p>
      <div className="mb-6">
        <p className="text-sm font-semibold text-text-primary mb-3 font-mono uppercase">{listLabel}</p>
        <ul className="space-y-3 text-text-secondary">
          {list.map((item) => (
            <li key={item.href} className="flex items-start gap-2">
              <span className="text-accent-orange mt-0.5" aria-hidden="true">→</span>
              <span>
                <SmartLink href={item.href} className="text-link hover:text-link-hover underline">
                  {item.label}
                </SmartLink>
                {item.hint && <span className="block text-sm text-text-secondary">{item.hint}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2">
        {ctas.map((cta) => (
          <SmartLink
            key={cta.href}
            href={cta.href}
            className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group uppercase"
          >
            {cta.label}
            <ArrowRightIcon />
          </SmartLink>
        ))}
      </div>
    </section>
  )
}
