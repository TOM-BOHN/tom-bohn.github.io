'use client'

import { useEffect, useEffectEvent, useState, type AnimationEvent } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { between, type Range } from './random'

/**
 * A party flyer's schedule (the space alien, Santa): the first pass after
 * `first` seconds, then one every `next` seconds, each starting once the
 * last has crossed. `launch(pass)` sets up a pass and returns what it needs
 * to render (its flight); the flight ends when the flyer's `animation`
 * finishes (pass `onAnimationEnd` to its element). Never flies under
 * reduced motion, where `flight` stays null and the flyer parks instead.
 */
export function useFlyby<T>({ first, next, animation, launch }: { first: Range; next: Range; animation: string; launch: (pass: number) => T }) {
  const reducedMotion = usePrefersReducedMotion()
  const [flight, setFlight] = useState<T | null>(null)
  const [passes, setPasses] = useState(0)
  const takeOff = useEffectEvent((pass: number) => setFlight(launch(pass)))

  useEffect(() => {
    if (reducedMotion) return
    const timer = setTimeout(() => takeOff(passes), between(passes === 0 ? first : next) * 1000)
    return () => clearTimeout(timer)
  }, [passes, reducedMotion, first, next])

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== animation) return
    setFlight(null)
    setPasses((n) => n + 1)
  }

  return { flight, onAnimationEnd, reducedMotion }
}
