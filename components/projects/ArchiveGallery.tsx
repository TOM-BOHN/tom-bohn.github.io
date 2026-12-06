import type { ArchivedAsset } from '@/lib/projectModel'
import { formatContentDate } from '@/lib/dates'
import { hostOf } from '@/lib/sources'
import { DetailSection } from '@/components/ui/DetailPage'
import { SmartLink } from '@/components/ui/SmartLink'
import { dividerClass } from '@/components/ui/cardStyles'

/** Images and screenshots captured into the repo by `npm run projects:archive`. */
export function ArchiveGallery({ assets, title }: { assets: ArchivedAsset[]; title: string }) {
  if (assets.length === 0) return null
  return (
    <DetailSection
      id="archive-heading"
      title="Archive"
      intro="Images and screenshots captured into this site, so they outlive the original source."
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {assets.map((asset) => (
          <li key={asset.sha256}>
            <figure className="h-full overflow-hidden rounded-xl border border-border bg-bg-secondary flex flex-col">
              <SmartLink href={asset.src} newTab className="block bg-bg-primary">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.src}
                  alt={asset.caption || `${asset.kind} of ${title}`}
                  loading="lazy"
                  className="w-full aspect-video object-contain"
                />
              </SmartLink>
              <figcaption className={`${dividerClass} border-border p-3 text-sm text-text-secondary`}>
                {asset.caption && <span className="block text-text-primary">{asset.caption}</span>}
                <span className="font-mono text-xs">
                  {asset.kind === 'screenshot' ? 'Screenshot' : 'Image'} · captured{' '}
                  {formatContentDate(asset.capturedAt, 'short')}
                  {/^https?:/.test(asset.sourceUrl) && <> · from {hostOf(asset.sourceUrl)}</>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </DetailSection>
  )
}
