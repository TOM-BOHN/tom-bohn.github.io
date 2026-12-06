'use client'

import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'
import { inlineLinkClass } from '@/components/ui/buttonStyles'
import { LIST_SECTIONS, VISION_SECTION } from '@/lib/v2meModel'
import { dividerClass } from '@/components/ui/cardStyles'

interface LearnMoreSectionProps {
  isExpanded: boolean
  onToggle: () => void
}

/** "What is a V2MOM?": a small closed-by-default explainer above the plan. */
export function LearnMoreSection({ isExpanded, onToggle }: LearnMoreSectionProps) {
  return (
    <CollapsiblePanel
      variant="plain"
      title="What is a V2MOM?"
      isExpanded={isExpanded}
      onToggle={onToggle}
      className="theme-card mb-4 overflow-hidden rounded-lg border border-border bg-bg-secondary"
      headerClassName="px-4 py-1"
      headingClassName="py-1.5 text-sm font-medium text-text-secondary"
      bodyClassName={`${dividerClass} border-border/60 pb-4 pl-12 pr-4 pt-2`}
    >
      <div className="space-y-3 text-sm text-text-secondary">
        <p>
          <strong className="text-text-primary">V2MOM</strong> stands for{' '}
          <strong className="text-text-primary">Vision, Values, Methods, Obstacles, and Measures</strong>.
          It&apos;s a Salesforce framework for creating alignment and strategic planning.
        </p>
        <div className="space-y-2">
          {[VISION_SECTION, ...LIST_SECTIONS].map(({ title, subtitle, definition }) => (
            <p key={title}>
              <strong className="text-text-primary">{title}:</strong> {definition ?? subtitle}.
            </p>
          ))}
        </div>
        <div className="pt-2 space-y-1">
          <p className="text-xs text-text-secondary/80">Learn more:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>
              <SmartLink href="https://quip.com/hPzhAP5Qe7a7" className={inlineLinkClass}>
                Quip V2MOM Template
              </SmartLink>
            </li>
            <li>
              <SmartLink href="https://github.com/SalesforceLabs/V2MOM/" className={inlineLinkClass}>
                Salesforce Labs V2MOM GitHub
              </SmartLink>
            </li>
            <li>
              <SmartLink href="https://www.salesforce.com/blog/how-to-create-alignment-within-your-company/" className={inlineLinkClass}>
                How to Create Alignment Within Your Company
              </SmartLink>
            </li>
          </ul>
        </div>
      </div>
    </CollapsiblePanel>
  )
}
