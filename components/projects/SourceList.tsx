import type { ProjectLink } from '@/lib/projectModel'
import { publisherOf, waybackDate } from '@/lib/sources'
import { secondaryButtonSmClass } from '@/components/ui/buttonStyles'
import { DetailSection } from '@/components/ui/DetailPage'
import { ArchiveIcon, ExternalIcon } from '@/components/ui/icons'
import { SmartLink } from '@/components/ui/SmartLink'
import { eyebrowClass } from '@/components/ui/textStyles'
import { dividerClass } from '@/components/ui/cardStyles'

/*
 * Laid out by the list's own width (a container query), so Xanga's narrower
 * boxes and its sidebar get the same treatment as a phone. Source buttons
 * share fixed widths so every row's buttons line up. Under 36rem they stack
 * in one column (still on the right), so the title keeps its room; under
 * 20rem that column moves under the title.
 */
const sourceButtonClass = `${secondaryButtonSmClass} justify-center @max-xl:w-full`
const originalWidth = 'w-34'
const archiveWidth = 'w-47'
/** The stacked column is as wide as the archive button (Tailwind needs `w-47` written out, not built from archiveWidth). */
const actionsClass = 'flex max-w-full flex-wrap gap-2 @xs:justify-end @max-xl:w-47 @max-xl:flex-col'

/** A project page's Sources: each link with its publisher, the original, and an archived copy. */
export function SourceList({ links }: { links: ProjectLink[] }) {
  if (links.length === 0) return null
  return (
    <DetailSection
      id="sources-heading"
      title="Sources"
      intro={
        <>
          The public material this page is based on.
          {links.some((link) => link.archived) &&
            ' Sources with an Archived button also have a saved copy on the Internet Archive, in case the original changes or disappears.'}
        </>
      }
    >
      <ol className={`${dividerClass} @container border-border`}>
        {links.map((link) => {
          const archivedOn = waybackDate(link.archived)
          return (
            <li
              key={link.url}
              className="grid @xs:grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 border-b border-border py-3.5"
            >
              <div className="min-w-0">
                <p className={`${eyebrowClass} text-accent-orange-text`}>{publisherOf(link.url)}</p>
                <p className="mt-0.5 font-semibold leading-snug text-text-primary">{link.label}</p>
              </div>
              <div className={actionsClass}>
                {link.offline ? (
                  <span className={`${sourceButtonClass} ${originalWidth} pointer-events-none line-through opacity-60`}>
                    Original offline
                  </span>
                ) : (
                  <SmartLink href={link.url} className={`${sourceButtonClass} ${originalWidth}`}>
                    Read original<span className="sr-only">: {link.label}</span>
                    <ExternalIcon />
                  </SmartLink>
                )}
                {link.archived && (
                  <SmartLink
                    href={link.archived}
                    className={`${sourceButtonClass} ${archiveWidth}`}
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
    </DetailSection>
  )
}
