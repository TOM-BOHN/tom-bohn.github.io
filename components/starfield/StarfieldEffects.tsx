'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { FEATURES } from '@/lib/features'
import { STAR_ATTRIBUTE_NAMES, STAR_SETTINGS, isDefaultStars, starAttributes, starCssVars } from '@/lib/starfieldModel'
import { DiscoBall } from './DiscoBall'
import { DjStand } from './DjStand'
import { useStarControls } from './useStarControls'

/** What Lights only hides and makes inert: the page content column, the footer and Back to top. */
const LIGHTS_ONLY_HIDDEN = '[data-page-content], body footer, [data-back-to-top]'

/**
 * Applies the visitor's star settings to <html> as CSS variables and data
 * attributes, which app/starfield.css reacts to. The only code that writes
 * these: while star controls are enabled and the settings differ from the
 * defaults. Everything is removed otherwise. Also runs Disco mode (only in
 * the dark theme, so leaving it skips the exits): the mirror ball and the
 * DJ stand, plus the stand's Lights only switch, which isn't saved and turns
 * off whenever Disco ends.
 */
export function StarfieldEffects() {
  const { enabled, disco, settings } = useStarControls()
  const active = enabled && !isDefaultStars(settings)
  const stand = disco && FEATURES.djStand
  const [lightsOnly, setLightsOnly] = useState(false)
  if (lightsOnly && !stand) setLightsOnly(false)
  const pathname = usePathname()

  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    for (const [name, value] of Object.entries(starCssVars(settings))) root.style.setProperty(name, value)
    for (const [name, value] of Object.entries(starAttributes(settings))) {
      if (value === null) root.removeAttribute(name)
      else root.setAttribute(name, value)
    }

    return () => {
      for (const setting of STAR_SETTINGS) root.style.removeProperty(setting.cssVar)
      for (const name of STAR_ATTRIBUTE_NAMES) root.removeAttribute(name)
    }
  }, [active, settings])

  // While the stand is up, the page leaves room for it (app/dj-stand.css).
  useEffect(() => {
    if (!stand) return
    document.documentElement.toggleAttribute('data-disco', true)
    return () => document.documentElement.removeAttribute('data-disco')
  }, [stand])

  // Lights only: fade the page out and take it out of the tab order. Re-run
  // per page, since navigating swaps the content column.
  useEffect(() => {
    if (!lightsOnly) return
    const root = document.documentElement
    const hidden = [...document.querySelectorAll<HTMLElement>(LIGHTS_ONLY_HIDDEN)]
    root.toggleAttribute('data-lights-only', true)
    for (const el of hidden) el.inert = true
    return () => {
      root.removeAttribute('data-lights-only')
      for (const el of hidden) el.inert = false
    }
  }, [lightsOnly, pathname])

  if (!enabled) return null
  return (
    <>
      <DiscoBall show={disco} />
      {FEATURES.djStand && <DjStand show={disco} lightsOnly={lightsOnly} onLightsOnlyChange={setLightsOnly} />}
    </>
  )
}
