'use client'

import { useEffect } from 'react'
import { UrlStateBanner } from '@/components/ui/UrlStateBanner'
import { applySettingsShare, applySetupShare, stripShareOnlyFromLocation } from '@/lib/applyUrlState'
import { announceShareValidation } from '@/lib/urlStateBanner'
import { SHARE_ONLY_KEYS, validateShareSearch } from '@/lib/urlState'

/**
 * Mounts the URL-state banner and applies Share-only setup/settings on landing.
 * Conflicts → conflict banner + strip Share-only keys (live nav kept).
 * Setup → persist theme/Xanga, strip Share-only keys, success banner.
 * Settings → full party apply + strip + successSettings banner.
 */
export function UrlStateHost() {
  useEffect(() => {
    const { search } = window.location
    if (!search) return

    const result = validateShareSearch(search)
    if (!result.ok) {
      announceShareValidation(result)
      stripShareOnlyFromLocation()
      return
    }

    if (result.kind === 'none') return

    if (result.kind === 'setup') {
      applySetupShare(result.state, SHARE_ONLY_KEYS)
      announceShareValidation(result)
      return
    }

    applySettingsShare(result.state)
    announceShareValidation(result)
  }, [])

  return <UrlStateBanner />
}
