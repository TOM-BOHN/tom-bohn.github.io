'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { BadgeImage, CertificationGroupData } from '@/lib/hub'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { NewTabHint } from '@/components/ui/icons'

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
      className="relative aspect-square w-full rounded-lg overflow-hidden border-2 border-border hover:border-accent transition-all group bg-bg-secondary scale-[0.8] origin-center"
      title={badge.alt}
    >
      {imageError ? (
        <div className="flex items-center justify-center h-full text-text-secondary text-xs text-center p-2">{badge.alt}</div>
      ) : (
        <Image
          src={badge.src}
          alt={badge.alt}
          fill
          className="object-contain p-2 group-hover:scale-110 transition-transform"
          sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 14vw"
          onError={() => setImageError(true)}
        />
      )}
    </div>
  )

  if (!badge.url) return content
  return (
    <a href={badge.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-accent">
      {content}
      <NewTabHint />
    </a>
  )
}

const ACTION_LINK = 'text-link hover:text-link-hover underline text-sm font-medium whitespace-nowrap'

interface CertificationGroupProps {
  group: CertificationGroupData
  isExpanded: boolean
  onToggle: () => void
}

export function CertificationGroup({ group, isExpanded, onToggle }: CertificationGroupProps) {
  const actions =
    group.learnMoreUrl || group.viewCertsUrl ? (
      <span className="flex flex-col items-end gap-1">
        {group.learnMoreUrl && (
          <a href={group.learnMoreUrl} target="_blank" rel="noopener noreferrer" className={ACTION_LINK}>
            Learn more<span className="sr-only"> about {group.title}</span> →<NewTabHint />
          </a>
        )}
        {group.viewCertsUrl && (
          <a href={group.viewCertsUrl} target="_blank" rel="noopener noreferrer" className={ACTION_LINK}>
            View certifications<span className="sr-only"> for {group.title}</span> →<NewTabHint />
          </a>
        )}
      </span>
    ) : undefined

  return (
    <CollapsiblePanel
      headingLevel={3}
      title={group.title}
      isExpanded={isExpanded}
      onToggle={onToggle}
      actions={actions}
      className="border border-border/60 rounded-lg bg-bg-primary mb-3 last:mb-0 overflow-hidden"
      headingClassName="text-xl sm:text-2xl font-semibold text-text-primary"
      bodyClassName="pr-4 pb-4 pl-12"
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
            <li key={badge.src}>
              <BadgeImageView badge={badge} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-text-secondary italic text-sm">No badge images yet.</p>
      )}
    </CollapsiblePanel>
  )
}
