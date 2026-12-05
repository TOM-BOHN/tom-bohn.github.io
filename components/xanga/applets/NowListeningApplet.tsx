'use client'

import { SmartLink } from '@/components/ui/SmartLink'
import { formatTimestamp } from '@/lib/dates'
import { loadPodcasts, toSafeHttpUrl, type ShowStatus } from '@/lib/podcasts'
import { useFetched } from '@/lib/useFetched'
import { APPLET_LABEL_CLASS, APPLET_LINK_CLASS, APPLET_NOTE_CLASS } from './appletStyles'

/** One show: its name, then its latest episode (linked when there's a safe link) and date. */
function ShowRow({ show, latest, failed }: ShowStatus) {
  const title = latest?.title ?? 'Latest episode'
  const link = latest ? latest.link : toSafeHttpUrl(show.siteUrl)
  const date = formatTimestamp(latest?.pubDate)
  return (
    <div className="space-y-1">
      <p className={APPLET_LABEL_CLASS}>{show.name}</p>
      <p className="text-sm text-text-secondary">
        {failed ? (
          'Couldn’t load the latest episode.'
        ) : (
          <>
            {link ? (
              <SmartLink href={link} className={APPLET_LINK_CLASS}>
                {title}
              </SmartLink>
            ) : (
              <span>{title}</span>
            )}
            {date ? <span className="text-xs"> {' — '} {date}</span> : null}
          </>
        )}
      </p>
    </div>
  )
}

/** Xanga's Now Listening applet: the latest episode of each show in data/podcasts.json. */
export function NowListeningApplet() {
  const { data, failed } = useFetched(loadPodcasts)

  if (!data) {
    return (
      <p className="text-sm text-text-secondary">
        {failed ? 'Couldn’t load podcasts right now.' : 'Loading latest episodes…'}
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {data.shows.map((status) => (
        <ShowRow key={status.show.id} {...status} />
      ))}
      <p className={APPLET_NOTE_CLASS}>Updated: {formatTimestamp(data.updatedAt) ?? 'just now'}</p>
    </div>
  )
}
