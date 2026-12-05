'use client'

import { useEffect, useMemo, useState } from 'react'
import { SmartLink } from '@/components/ui/SmartLink'
import { APPLET_LINK_CLASS } from './linkStyles'

type NowListeningShow = {
  id: string
  name: string
  siteUrl?: string
  latest?: { title?: string; link?: string; pubDate?: string }
  error?: string
}

type ItunesLookupEpisode = {
  wrapperType?: string
  kind?: string
  trackName?: string
  releaseDate?: string
  episodeUrl?: string
  trackViewUrl?: string
}

function jsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    // crypto.randomUUID() is used instead of Math.random() purely to avoid a
    // predictable/collidable global callback name on window - this value has
    // no security purpose beyond namespacing.
    const callbackName = `__jsonp_cb_${crypto.randomUUID().replace(/-/g, '_')}`
    const sep = url.includes('?') ? '&' : '?'
    const script = document.createElement('script')
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('JSONP timed out'))
    }, 10000)

    function cleanup() {
      window.clearTimeout(timeout)
      // @ts-expect-error - dynamic cleanup
      delete window[callbackName]
      script.remove()
    }

    // @ts-expect-error - JSONP callback
    window[callbackName] = (data: T) => {
      cleanup()
      resolve(data)
    }

    script.src = `${url}${sep}callback=${encodeURIComponent(callbackName)}`
    script.onerror = () => {
      cleanup()
      reject(new Error('JSONP failed to load'))
    }
    document.body.appendChild(script)
  })
}

// Episode links come from third-party RSS/iTunes responses (fetched via an
// external proxy for the RSS fallback), so they're untrusted input. Only
// allow http(s) URLs through to the DOM to prevent a compromised/malicious
// feed from injecting a javascript:/data: URL into an href.
function toSafeHttpUrl(url: string | undefined): string | undefined {
  if (!url) return undefined
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
  } catch {
    // Not a valid absolute URL.
  }
  return undefined
}

function formatDateMaybe(s: string | undefined): string | undefined {
  if (!s) return undefined
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return undefined
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

const SHOWS: Array<{
  id: string
  name: string
  collectionId: number
  feedUrl: string
  siteUrl?: string
}> = [
  {
    id: 'planet-money',
    name: 'Planet Money',
    collectionId: 290783428,
    feedUrl: 'https://feeds.npr.org/510289/podcast.xml',
    siteUrl: 'https://www.npr.org/podcasts/510289/planet-money',
  },
  {
    id: 'hard-fork',
    name: 'Hard Fork',
    collectionId: 1528594034,
    feedUrl: 'https://feeds.simplecast.com/6HKOhNgS',
    siteUrl: 'https://www.nytimes.com/column/hard-fork',
  },
  {
    id: 'search-engine',
    name: 'Search Engine',
    collectionId: 1614253637,
    feedUrl: 'https://feeds.megaphone.fm/search-engine',
    siteUrl: 'https://www.searchengine.show/',
  },
]

export function NowListeningApplet() {
  const [data, setData] = useState<{ shows: NowListeningShow[]; updatedAt: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setError(null)
        const shows = await Promise.all(
          SHOWS.map(async (show) => {
            try {
              // Prefer iTunes JSONP (fast, no CORS), but fall back to RSS via AllOrigins
              // for environments where JSONP is blocked (extensions/CSP).
              let episode: ItunesLookupEpisode | undefined
              try {
                const url = `https://itunes.apple.com/lookup?id=${show.collectionId}&entity=podcastEpisode&limit=1`
                const json = (await jsonp<any>(url)) as any
                const results = Array.isArray(json?.results)
                  ? (json.results as ItunesLookupEpisode[])
                  : []
                episode = results.find(
                  (r) =>
                    r.wrapperType === 'podcastEpisode' || r.kind === 'podcast-episode'
                )
              } catch {
                episode = undefined
              }

              if (!episode) {
                const rssProxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(show.feedUrl)}`
                const rssRes = await fetch(rssProxy)
                if (rssRes.ok) {
                  const xml = await rssRes.text()
                  const doc = new DOMParser().parseFromString(xml, 'text/xml')
                  const item = doc.querySelector('item')
                  const title = item?.querySelector('title')?.textContent ?? undefined
                  const link = item?.querySelector('link')?.textContent ?? undefined
                  const pubDate = item?.querySelector('pubDate')?.textContent ?? undefined

                  if (title || link || pubDate) {
                    return {
                      id: show.id,
                      name: show.name,
                      siteUrl: show.siteUrl,
                      latest: {
                        title,
                        link: link ?? show.siteUrl,
                        pubDate,
                      },
                    } satisfies NowListeningShow
                  }
                }
              }

              return {
                id: show.id,
                name: show.name,
                siteUrl: show.siteUrl,
                latest: episode
                  ? {
                      title: episode.trackName,
                      link: episode.episodeUrl ?? episode.trackViewUrl ?? show.siteUrl,
                      pubDate: episode.releaseDate,
                    }
                  : undefined,
              } satisfies NowListeningShow
            } catch (e) {
              return {
                id: show.id,
                name: show.name,
                siteUrl: show.siteUrl,
                error: e instanceof Error ? e.message : 'Unknown error',
              } satisfies NowListeningShow
            }
          })
        )

        if (!cancelled) setData({ shows, updatedAt: new Date().toISOString() })
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Podcasts failed')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const shows = useMemo(() => data?.shows ?? [], [data])

  if (error) {
    return <p className="text-sm text-text-secondary">Couldn’t load podcasts: {error}</p>
  }

  if (!data) {
    return <p className="text-sm text-text-secondary">Loading latest episodes…</p>
  }

  return (
    <div className="space-y-3">
      {shows.map((show) => {
        const title = show.latest?.title ?? 'Latest episode'
        const link = toSafeHttpUrl(show.latest?.link) ?? toSafeHttpUrl(show.siteUrl) ?? '#'
        const date = formatDateMaybe(show.latest?.pubDate)

        return (
          <div key={show.id} className="space-y-1">
            <p className="text-xs font-bold tracking-widest uppercase text-text-primary">
              {show.name}
            </p>
            {show.error ? (
              <p className="text-sm text-text-secondary">Feed error: {show.error}</p>
            ) : (
              <p className="text-sm text-text-secondary">
                {link === '#' ? (
                  <span>{title}</span>
                ) : (
                  <SmartLink href={link} className={APPLET_LINK_CLASS}>
                    {title}
                  </SmartLink>
                )}
                {date ? <span className="text-xs"> {' — '} {date}</span> : null}
              </p>
            )}
          </div>
        )
      })}
      <p className="text-[11px] text-text-secondary">
        Updated: {formatDateMaybe(data.updatedAt) ?? 'just now'}
      </p>
    </div>
  )
}

