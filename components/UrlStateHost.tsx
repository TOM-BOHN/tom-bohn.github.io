'use client'

import { useEffect } from 'react'
import { UrlStateBanner } from '@/components/ui/UrlStateBanner'
import { applySetupShare, stripShareOnlyFromLocation } from '@/lib/applyUrlState'
import { announceShareValidation } from '@/lib/urlStateBanner'
import { SHARE_ONLY_KEYS, URL_STATE_KEYS, validateShareSearch } from '@/lib/urlState'

/**
 * Mounts the URL-state banner and applies Share-only setup on landing.
 * Conflicts → conflict banner + strip Share-only keys (live nav kept).
 * Valid setup → persist theme/Xanga, strip Share-only keys, success banner.
 * Valid settings → apply theme/Xanga now, strip only `t=`, leave party keys
 * for PR3 (no settings success banner yet).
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

    // settings (PR3 will finish party apply + successSettings banner)
    applySetupShare(result.state, [URL_STATE_KEYS.t])
  }, [])

  return <UrlStateBanner />
}
