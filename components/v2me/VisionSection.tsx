'use client'

import { useState } from 'react'
import { useExpandCollapseTokens, type ExpandCollapseTokens } from '@/lib/useExpandCollapseTokens'
import { VISION_SECTION, type V2MeVision } from '@/lib/v2meModel'
import { MarkdownItemCard } from './MarkdownItemCard'
import { V2MeSection } from './V2MeSection'

interface VisionSectionProps {
  vision: V2MeVision
  isExpanded: boolean
  onToggle: () => void
  onUpdate: (vision: V2MeVision) => void
  /** Page-level expand/collapse all. */
  itemTokens: ExpandCollapseTokens
}

/** The plan's single vision: one item card, open by default, never reordered or removed. */
export function VisionSection({ vision, isExpanded, onToggle, onUpdate, itemTokens }: VisionSectionProps) {
  const [isItemExpanded, setIsItemExpanded] = useState(true)
  useExpandCollapseTokens(
    itemTokens,
    () => setIsItemExpanded(true),
    () => setIsItemExpanded(false)
  )

  return (
    <V2MeSection title={VISION_SECTION.title} subtitle={VISION_SECTION.subtitle} isExpanded={isExpanded} onToggle={onToggle}>
      <MarkdownItemCard
        item={vision}
        noun="vision"
        isExpanded={isItemExpanded}
        onToggle={() => setIsItemExpanded((open) => !open)}
        onExpand={() => setIsItemExpanded(true)}
        onSave={(fields) => onUpdate({ ...vision, ...fields })}
      />
    </V2MeSection>
  )
}
