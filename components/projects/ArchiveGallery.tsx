import type { ArchivedAsset } from '@/lib/projectPages'
import { formatContentDate } from '@/lib/dates'
import { hostOf } from '@/lib/sources'
import { NewTabHint } from '@/components/ui/icons'

/** Images and screenshots captured into the repo by `npm run projects:archive`. */
export function ArchiveGallery({ assets, title }: { assets: ArchivedAsset[]; title: string }) {
  if (assets.length === 0) return null
  return (
    <section className="mt-12" aria-labelledby="archive-heading">
      <h2 id="archive-heading" className="text-xl font-semibold text-text-primary mb-1">
        Archive
      </h2>
      <p className="text-sm text-text-secondary mb-4">
        Images and screenshots captured into this site, so they outlive the original source.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {assets.map((asset) => (
          <li key={asset.sha256}>
            <figure className="h-full overflow-hidden rounded-xl border border-border bg-bg-secondary flex flex-col">
              <a href={asset.src} target="_blank" rel="noopener noreferrer" className="block bg-bg-primary">
                <NewTabHint />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.src}
                  alt={asset.caption || `${asset.kind} of ${title}`}
                  loading="lazy"
                  className="w-full aspect-video object-contain"
                />
              </a>
              <figcaption className="p-3 text-sm text-text-secondary border-t border-border">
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
    </section>
  )
}
