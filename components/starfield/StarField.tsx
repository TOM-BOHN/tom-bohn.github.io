'use client'

import { useLayoutEffect, useRef } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { DEFAULT_STARS } from '@/lib/starfieldModel'
import { makeSky, starLight, starLook, starsShown, type Dot, type Star, type StarLook } from '@/lib/starSky'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { useStarControls } from './useStarControls'

/** Redraws per second: plenty for fades of a second or longer, and a third of the work of every frame. */
const FPS = 24
/** Sharper than this costs memory and can't be seen in a 2px dot. */
const MAX_PIXEL_RATIO = 2
const FADE_IN_MS = 600

let sky: Star[] | null = null
/** The first sky of a visit fades in; later pages draw it before they show. */
let seen = false

/** A soft dot around (0, 0), as a reusable fill. */
function dotFill(context: CanvasRenderingContext2D, { h, s, l }: StarLook, { radius, alpha }: Dot) {
  const fill = context.createRadialGradient(0, 0, 0, 0, 0, radius)
  fill.addColorStop(0, `hsl(${h} ${s}% ${l}% / ${alpha})`)
  fill.addColorStop(1, `hsl(${h} ${s}% ${l}% / 0)`)
  return { fill, radius }
}

/**
 * Dark-theme star field: one canvas behind the page, drawn from lib/starSky.ts
 * at the visitor's star settings. Draws nothing in the other themes, rests
 * while the tab is hidden, and holds still for reduced motion.
 */
export function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const { enabled, settings: saved } = useStarControls()
  const still = usePrefersReducedMotion()
  const settings = enabled ? saved : DEFAULT_STARS

  // Before paint, so moving to another page never shows an empty sky.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (theme !== 'dark' || !canvas || !context) return
    sky ??= makeSky()
    const all = sky.map((star) => {
      const look = starLook(star, settings)
      return { star, dots: [look.glow, look.core].filter((dot) => dot !== null).map((dot) => dotFill(context, look, dot)) }
    })
    let shown: typeof all = []
    let ratio = 1

    const draw = () => {
      const { width, height } = canvas
      const seconds = still ? null : performance.now() / 1000
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, width, height)
      for (const { star, dots } of shown) {
        // Whole pixels, so small stars stay crisp.
        context.setTransform(ratio, 0, 0, ratio, Math.round(star.x * width), Math.round(star.y * height))
        context.globalAlpha = starLight(star, settings, seconds)
        for (const { fill, radius } of dots) {
          context.fillStyle = fill
          context.fillRect(-radius, -radius, 2 * radius, 2 * radius)
        }
      }
    }

    const fit = () => {
      ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      shown = all.slice(0, starsShown(window.innerWidth, settings))
      draw()
    }
    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(canvas)
    if (!seen && !still) canvas.animate({ opacity: [0, 1] }, FADE_IN_MS)
    seen = true
    if (still) return () => resize.disconnect()

    // A timer sets the pace; the frame request rests while the tab is hidden.
    let timer = 0
    let frame = 0
    const tick = () => {
      draw()
      timer = window.setTimeout(() => (frame = requestAnimationFrame(tick)), 1000 / FPS)
    }
    tick()
    return () => {
      resize.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [theme, settings, still])

  return <canvas ref={canvasRef} className="stars-bg" aria-hidden="true" />
}
