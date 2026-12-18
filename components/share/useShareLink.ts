'use client'

import { useMemo } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { useStarControls } from '@/components/starfield/useStarControls'
import { useXangaLayoutOptional } from '@/components/xanga/XangaLayoutContext'
import { DISCO_TRACK_STORAGE_KEY } from '@/lib/discoPartyModel'
import { shareMessages } from '@/lib/shareMessages'
import { SITE } from '@/lib/site'
import { starsShareFields } from '@/lib/starsUrl'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'
import { useDiscoParty } from '@/lib/useDiscoParty'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { usePhotoAccessories } from '@/lib/usePhotoAccessories'
import { useStoredString } from '@/lib/useStoredString'
import { buildShareUrl, type ShareScope, type ShareSnapshot } from '@/lib/urlState'
import { WINTER_HAT_IDS, WINTER_HAT_KEY } from '@/lib/winterHatModel'

/** The visitor's look, without where they are (read from `location` when the link is made). */
type LookSnapshot = Omit<ShareSnapshot, 'origin' | 'pathname' | 'search' | 'hash'>

/** Live theme, layout, and Disco look for setup/settings Share URLs. Never includes V2ME. */
function useShareSnapshot(): LookSnapshot {
  const { theme } = useTheme()
  const xanga = useXangaLayoutOptional()
  const { settings, disco, season } = useStarControls()
  const { party } = useDiscoParty()
  const [hat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const { worn: accessories } = usePhotoAccessories()
  const [trackId] = useStoredString(DISCO_TRACK_STORAGE_KEY)
  const starFields = useMemo(() => starsShareFields(settings), [settings])

  return useMemo(
    () => ({
      theme,
      ...(xanga ? { xangaPanel: xanga.sidebarSide } : {}),
      disco,
      season: season.id,
      lights: party.lights.length > 0 ? [...party.lights] : undefined,
      hat,
      accessories,
      trackId: trackId ?? undefined,
      preset: starFields.preset,
      stars: starFields.stars,
      hideText: party.hideText || undefined,
    }),
    [theme, xanga, disco, season.id, party.lights, party.hideText, hat, accessories, trackId, starFields],
  )
}

/** The open page's title without the site name in front; empty on the Home page. */
function pageTitle() {
  return document.title.replace(SITE.name, '').replace(/^ - /, '')
}

/**
 * One Share link: copy it, hand it to the native share sheet (copying instead
 * where there isn't one), or email it. `status` is this link's own, so two
 * rows in a menu never both say "copied". Client only: links read the address
 * bar, so call these from handlers or UI that opens after load.
 */
export function useShareLink(scope: ShareScope, title?: string) {
  const { status, copy } = useCopyToClipboard()
  const look = useShareSnapshot()

  const url = () => {
    const { origin, pathname, search, hash } = window.location
    return buildShareUrl(scope, { origin, pathname, search, hash, ...look })
  }
  const copyLink = () => copy(url())
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const shareOrCopy = async () => {
    if (canNativeShare) {
      try {
        return await navigator.share({ title: title ?? document.title, url: url() })
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copyLink()
  }

  const emailHref = () => {
    const name = title ?? pageTitle()
    const from = `${shareMessages.emailSubjectPrefix} ${SITE.name}`
    const subject = name ? `${from}: ${name}` : from
    const body = name ? `${name}\n\n${url()}` : url()
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return { status, copyLink, shareOrCopy, emailHref, canNativeShare }
}
