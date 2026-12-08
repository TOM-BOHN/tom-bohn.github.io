'use client'

import { useCallback, useMemo } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { useStarControls } from '@/components/starfield/useStarControls'
import { useXangaLayoutOptional } from '@/components/xanga/XangaLayoutContext'
import { DISCO_TRACK_STORAGE_KEY } from '@/lib/discoPartyModel'
import {
  shareMessages,
  shareScopeOptions,
  enabledShareScopes,
  type ShareVariant,
} from '@/lib/shareMessages'
import { SITE } from '@/lib/site'
import { starsShareFields } from '@/lib/starsUrl'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'
import { useDiscoParty } from '@/lib/useDiscoParty'
import { useLocalStorageChoice } from '@/lib/useLocalStorageChoice'
import { useStoredString } from '@/lib/useStoredString'
import {
  buildShareUrl,
  type ShareScope,
  type ShareSnapshot,
} from '@/lib/urlState'
import { WINTER_HAT_IDS, WINTER_HAT_KEY } from '@/lib/winterHatModel'

export type { ShareVariant }

export type ShareSnapshotInput = Omit<ShareSnapshot, 'origin' | 'pathname' | 'search' | 'hash'> & {
  /** Override path; defaults to the current location. */
  pathname?: string
}

const EMPTY_SNAPSHOT: ShareSnapshotInput = {}

function readLocationSnapshot(extra: ShareSnapshotInput = EMPTY_SNAPSHOT): ShareSnapshot {
  const { pathname: pathOverride, ...rest } = extra
  if (typeof window === 'undefined') {
    return {
      origin: SITE.url,
      pathname: pathOverride ?? '/',
      ...rest,
    }
  }
  return {
    origin: window.location.origin,
    pathname: pathOverride ?? window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
    ...rest,
  }
}

/** Live theme, layout, and Disco look for setup/settings Share URLs. Never includes V2ME. */
export function useShareSnapshot(): ShareSnapshotInput {
  const { theme } = useTheme()
  const xanga = useXangaLayoutOptional()
  const { settings, disco, season } = useStarControls()
  const { party } = useDiscoParty()
  const [hat] = useLocalStorageChoice(WINTER_HAT_KEY, WINTER_HAT_IDS, 'none')
  const [trackId] = useStoredString(DISCO_TRACK_STORAGE_KEY)
  const starFields = useMemo(() => starsShareFields(settings), [settings])

  return useMemo(
    () => ({
      theme,
      ...(xanga ? { xangaPanel: xanga.sidebarSide } : {}),
      disco: disco || starFields.disco,
      season: season.id,
      lights: party.lights.length > 0 ? [...party.lights] : undefined,
      hat,
      trackId: trackId ?? undefined,
      preset: starFields.preset,
      stars: starFields.stars,
      hideText: party.hideText || undefined,
    }),
    [theme, xanga, disco, season.id, party.lights, party.hideText, hat, trackId, starFields],
  )
}

async function shareOrCopy({
  title,
  url,
  copy,
}: {
  title: string
  url: string
  copy: (text: string) => Promise<void>
}): Promise<'shared' | 'copied' | 'aborted'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, url })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'aborted'
    }
  }
  await copy(url)
  return 'copied'
}

/**
 * Shared Share wiring for the header menu, detail-page button, and the DJ
 * stand one-shot control. Builds scoped URLs, copies, opens the native share
 * sheet when available, and builds a mailto link.
 */
export function useShareLinks(
  title: string,
  variant: ShareVariant = 'header',
  snapshotExtra: ShareSnapshotInput = EMPTY_SNAPSHOT,
) {
  const { status, copy } = useCopyToClipboard(2000)
  const liveSnapshot = useShareSnapshot()
  const scopes = useMemo(() => enabledShareScopes(variant), [variant])
  const mergedExtra = useMemo(
    () => ({ ...liveSnapshot, ...snapshotExtra }),
    [liveSnapshot, snapshotExtra],
  )

  const urlFor = useCallback(
    (scope: ShareScope) => buildShareUrl(scope, readLocationSnapshot(mergedExtra)),
    [mergedExtra],
  )

  const copyScope = useCallback(
    async (scope: ShareScope) => {
      await copy(urlFor(scope))
    },
    [copy, urlFor],
  )

  const nativeShare = useCallback(
    async (scope: ShareScope) => shareOrCopy({ title, url: urlFor(scope), copy }),
    [copy, title, urlFor],
  )

  const emailHref = useCallback(
    (scope: ShareScope) => {
      const url = urlFor(scope)
      const subject = `${shareMessages.emailSubjectPrefix} ${SITE.name}: ${title}`
      const body = `${title}\n\n${url}`
      return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    },
    [title, urlFor],
  )

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const options = useMemo(
    () => shareScopeOptions.filter((option) => scopes.includes(option.id)),
    [scopes],
  )

  return {
    status,
    copyScope,
    nativeShare,
    emailHref,
    urlFor,
    canNativeShare,
    options,
    messages: shareMessages,
  }
}

/** Stand variant: settings URL only (no menu). */
export function useStandShareLink(title: string, snapshotExtra: ShareSnapshotInput = EMPTY_SNAPSHOT) {
  const { status, copy } = useCopyToClipboard(2000)
  const liveSnapshot = useShareSnapshot()
  const mergedExtra = useMemo(
    () => ({ ...liveSnapshot, ...snapshotExtra }),
    [liveSnapshot, snapshotExtra],
  )

  const settingsUrl = useCallback(
    () => buildShareUrl('settings', readLocationSnapshot(mergedExtra)),
    [mergedExtra],
  )

  const shareSettings = useCallback(
    async () => shareOrCopy({ title, url: settingsUrl(), copy }),
    [copy, settingsUrl, title],
  )

  return { status, settingsUrl, shareSettings, messages: shareMessages }
}
