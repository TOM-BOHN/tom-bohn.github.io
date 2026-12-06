'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { BadgeImage, CertificationGroupData } from '@/lib/hubModel'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { ArrowRightIcon } from '@/components/ui/icons'
import { focusRingClass, textLinkSmClass } from '@/components/ui/buttonStyles'

const CERTIFICATION_KEYWORDS = ['CERTIFIED', 'CERTIFICATE', 'SPECIALIST', 'ARCHITECT', 'CONSULTANT', 'ASSOCIATE', 'CERTIFICATION']
const isCertification = (badge: BadgeImage) => CERTIFICATION_KEYWORDS.some((keyword) => badge.alt.toUpperCase().includes(keyword))

/** Certifications first, then other badges, each keeping the data file's order. */
function sortBadges(badges: BadgeImage[]) {
  return [...badges].sort((a, b) => Number(isCertification(b)) - Number(isCertification(a)))
}

function BadgeImageView({ badge }: { badge: BadgeImage }) {
  const [imageError, setImageError] = useState(false)

  const content = (
    <div
      className="theme-card relative aspect-square w-full rounded-lg overflow-hidden border-2 border-border hover:border-accent transition-all motion-reduce:transition-none group bg-bg-secondary"
      title={badge.alt}
    >
      {imageError ? (
        <div className="flex items-center justify-center h-full text-text-secondary text-xs text-center p-2">{badge.alt}</div>
      ) : (
        <Image
          src={badge.src}
          alt={badge.alt}
          fill
          className="object-contain p-2 group-hover:scale-110 transition-transform motion-reduce:transition-none"
          sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 14vw"
          onError={() => setImageError(true)}
        />
      )}
    </div>
  )

  if (!badge.url) return content
  return (
    <SmartLink href={badge.url} className={`theme-square block rounded-lg ${focusRingClass}`}>
      {content}
    </SmartLink>
  )
}


/** A program's outbound links, in display order; the screen-reader suffix names the program. */
const GROUP_LINKS = [
  { key: 'learnMoreUrl', label: 'Learn more', srPrefix: 'about' },
  { key: 'viewCertsUrl', label: 'View certifications', srPrefix: 'for' },
] as const

interface CertificationGroupProps {
  group: CertificationGroupData
  isExpanded: boolean
  onToggle: () => void
}

export function CertificationGroup({ group, isExpanded, onToggle }: CertificationGroupProps) {
  const links = GROUP_LINKS.flatMap(({ key, label, srPrefix }) => {
    const href = group[key]
    return href ? [{ href, label, srPrefix }] : []
  })
  const actions =
    links.length > 0 ? (
      <span className="flex flex-wrap gap-x-4 sm:flex-col sm:items-end">
        {links.map(({ href, label, srPrefix }) => (
          <SmartLink key={label} href={href} className={`${textLinkSmClass} whitespace-nowrap py-1.5`}>
            {label}
            <span className="sr-only">{` ${srPrefix} ${group.title}`}</span>
            <ArrowRightIcon />
          </SmartLink>
        ))}
      </span>
    ) : undefined

  return (
    <CollapsiblePanel
      variant="item"
      headingLevel={3}
      title={group.title}
      isExpanded={isExpanded}
      onToggle={onToggle}
      actions={actions}
      actionsPlacement="below-on-phone"
      subtitle={
        group.metadata &&
        group.metadata.length > 0 && (
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {group.metadata.map((meta) => (
              <span key={meta.label} className="flex items-center gap-2">
                <span className="text-text-secondary font-medium">{meta.label}:</span>
                <span className="text-accent font-semibold">{meta.value}</span>
              </span>
            ))}
          </span>
        )
      }
    >
      {group.description && <p className="text-text-secondary mb-4">{group.description}</p>}
      {group.badgeImages.length > 0 ? (
        <ul className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2">
          {sortBadges(group.badgeImages).map((badge) => (
            // The padding insets each badge to 80% of its cell, so the hover border and focus ring stay inside it.
            <li key={badge.src} className="p-[10%]">
              <BadgeImageView badge={badge} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState variant="inline" title="No badge images yet." />
      )}
    </CollapsiblePanel>
  )
}
