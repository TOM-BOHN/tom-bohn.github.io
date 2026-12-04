'use client'

import { useEffect } from 'react'
import { STAR_ATTRIBUTE_NAMES, STAR_SETTINGS, isDefaultStars, starAttributes, starCssVars } from '@/lib/starfieldModel'
import { useStarControls } from './useStarControls'

/**
 * Applies the visitor's star settings to <html> as CSS variables and data
 * attributes, which app/starfield.css reacts to. The only code that writes
 * these: while star controls are enabled and the settings differ from the
 * defaults. Everything is removed otherwise. Renders nothing.
 */
export function StarfieldEffects() {
  const { enabled, settings } = useStarControls()
  const active = enabled && !isDefaultStars(settings)

  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    for (const [name, value] of Object.entries(starCssVars(settings))) root.style.setProperty(name, value)
    for (const [name, on] of Object.entries(starAttributes(settings))) root.toggleAttribute(name, on)

    return () => {
      for (const setting of STAR_SETTINGS) root.style.removeProperty(setting.cssVar)
      for (const name of STAR_ATTRIBUTE_NAMES) root.removeAttribute(name)
    }
  }, [active, settings])

  return null
}
