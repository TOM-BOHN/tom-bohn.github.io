'use client'

import { useEffect } from 'react'
import { applyShare, stripShareOnlyFromLocation } from '@/lib/applyUrlState'
import { pageScene, sceneLinkKeys } from '@/lib/sceneModel'
import { announceShareValidation } from '@/lib/urlStateBanner'
import { validateShareSearch } from '@/lib/urlState'
import { UrlStateBanner } from './UrlStateBanner'

/**
 * Applies a Share link on landing and mounts the banner that says how it
 * went. A link whose settings conflict is skipped whole: the page keeps the
 * visitor's own look, and plain page keys (filters, views) stay in the URL.
 * A page with a scene (lib/sceneModel.ts, the holiday card) sets its own
 * look, so there a link's look is dropped quietly, like the first-paint
 * script already does; only the photo's look stays when the scene takes it
 * from the link (a sent card in the sender's outfit).
 */
export function UrlStateHost() {
  useEffect(() => {
    const scene = pageScene(window.location.pathname)
    if (scene) {
      stripShareOnlyFromLocation(sceneLinkKeys(scene))
      return
    }
    const result = validateShareSearch(window.location.search)
    if (!result.ok) stripShareOnlyFromLocation()
    else if (result.kind !== 'none') applyShare(result.state)
    announceShareValidation(result)
  }, [])

  return <UrlStateBanner />
}
