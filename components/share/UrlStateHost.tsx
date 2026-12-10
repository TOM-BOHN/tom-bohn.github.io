'use client'

import { useEffect } from 'react'
import { applyShare, stripShareOnlyFromLocation } from '@/lib/applyUrlState'
import { announceShareValidation } from '@/lib/urlStateBanner'
import { validateShareSearch } from '@/lib/urlState'
import { UrlStateBanner } from './UrlStateBanner'

/**
 * Applies a Share link on landing and mounts the banner that says how it
 * went. A link whose settings conflict is skipped whole: the page keeps the
 * visitor's own look, and plain page keys (filters, views) stay in the URL.
 */
export function UrlStateHost() {
  useEffect(() => {
    const result = validateShareSearch(window.location.search)
    if (!result.ok) stripShareOnlyFromLocation()
    else if (result.kind !== 'none') applyShare(result.state)
    announceShareValidation(result)
  }, [])

  return <UrlStateBanner />
}
