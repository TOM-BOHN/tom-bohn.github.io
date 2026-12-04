'use client'

import { useEffect } from 'react'
import { STAR_ATTRIBUTE_NAMES, STAR_SETTINGS, isDefaultStars, starAttributes, starCssVars } from '@/lib/starfieldModel'
import { DiscoBall } from './DiscoBall'
import { useStarControls } from './useStarControls'

/**
 * Applies the visitor's star settings to <html> as CSS variables and data
 * attributes, which app/starfield.css reacts to. The only code that writes
 * these: while star controls are enabled and the settings differ from the
 * defaults. Everything is removed otherwise. Also hangs the disco ball while
 * Disco mode is on (only in the dark theme, so leaving it skips the exit).
 */
export function StarfieldEffects() {
  const { enabled, disco, settings } = useStarControls()
  const active = enabled && !isDefaultStars(settings)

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

  return enabled ? <DiscoBall show={disco} /> : null
}
