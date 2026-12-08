'use client'

import { useEffect } from 'react'
import { UrlStateBanner } from '@/components/ui/UrlStateBanner'
import { announceShareValidation } from '@/lib/urlStateBanner'
import { stripShareOnlyParams, validateShareSearch } from '@/lib/urlState'

/**
 * Mounts the URL-state banner and runs the Share-only conflict check on
 * landing. PR1: illegal Share-only values → conflict banner + strip those
 * keys (all-or-nothing). Valid setup/settings bundles are left for PR2/PR3
 * to apply; live nav params are untouched.
 */
export function UrlStateHost() {
  useEffect(() => {
    const { search, pathname, hash } = window.location
    if (!search) return

    const result = validateShareSearch(search)
    if (result.ok) return

    announceShareValidation(result)
    const nextSearch = stripShareOnlyParams(search)
    const url = `${pathname}${nextSearch}${hash}`
    window.history.replaceState(null, '', url)
  }, [])

  return <UrlStateBanner />
}
