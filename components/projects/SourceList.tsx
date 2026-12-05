import type { ProjectLink } from '@/lib/projectPages'
import { publisherOf, waybackDate } from '@/lib/sources'
import { ArchiveIcon, ExternalIcon } from '@/components/ui/icons'
import { HEADER_SCROLL_MT } from '@/components/ui/scrollOffsets'
import { SmartLink } from '@/components/ui/SmartLink'

/** A project page's Sources: each link with its publisher, the original, and an archived copy. */
export function SourceList({ links }: { links: ProjectLink[] }) {
  if (links.length === 0) return null
  return (
    <section className="mt-14" aria-labelledby="sources-heading">
      <h2 id="sources-heading" className={`text-2xl font-semibold text-text-primary mb-1 ${HEADER_SCROLL_MT}`}>
        Sources
      </h2>
      <p className="text-sm text-text-secondary mb-5">
        The public material this page is based on.
        {links.some((link) => link.archived) &&
          ' Sources with an Archived button also have a saved copy on the Internet Archive, in case the original changes or disappears.'}
      </p>
      <ol className="source-list">
        {links.map((link) => {
          const archivedOn = waybackDate(link.archived)
          return (
            <li key={link.url} className="source-item">
              <div className="min-w-0">
                <p className="source-publisher">{publisherOf(link.url)}</p>
                <p className="source-title">{link.label}</p>
              </div>
              <div className="source-actions">
                {link.offline ? (
                  <span className="source-btn source-btn-disabled">Original offline</span>
                ) : (
                  <SmartLink href={link.url} className="source-btn">
                    Read original<span className="sr-only">: {link.label}</span>
                    <ExternalIcon />
                  </SmartLink>
                )}
                {link.archived && (
                  <SmartLink
                    href={link.archived}
                    className="source-btn source-btn-archive"
                    title="Saved copy on the Internet Archive (web.archive.org)"
                  >
                    <ArchiveIcon />
                    {archivedOn ? `Archived ${archivedOn}` : 'Archived copy'}
                    <span className="sr-only"> of {link.label} on the Internet Archive</span>
                  </SmartLink>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
