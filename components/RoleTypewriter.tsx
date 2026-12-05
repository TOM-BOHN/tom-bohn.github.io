'use client'

import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'

// Cycles through prior roles before settling permanently on the final,
// current role. The blinking cursor itself is rendered by the parent's
// `typewriter-cursor` CSS class (see globals.css), so this component only
// needs to manage the animated text.
const ROLES = [
  'PRODUCT MANAGER',
  'PROGRAM MANAGER',
  'SOFTWARE ENGINEER',
  'SOLUTION ARCHITECT',
  'PRODUCT MANAGER & SOFTWARE DESIGNER',
] as const

const FINAL_ROLE = ROLES[ROLES.length - 1]

/** The widest the line gets, so Disco's mirror ball can stay clear of it (components/starfield/useDiscoPlacement.ts). */
const LONGEST_ROLE = ROLES.reduce((longest, role) => (role.length > longest.length ? role : longest))

const TYPE_SPEED_MS = 55
const DELETE_SPEED_MS = 32
const PAUSE_AFTER_TYPE_MS = 1400
const PAUSE_AFTER_DELETE_MS = 250

type Phase = 'typing' | 'deleting'

/** The monospace role line above a page's title, with its blinking cursor. */
export function RoleLine({ className }: { className?: string }) {
  return (
    <p className={`text-sm text-accent mb-4 font-mono typewriter-cursor${className ? ` ${className}` : ''}`}>
      <RoleTypewriter />
    </p>
  )
}

function RoleTypewriter() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<Phase>('typing')
  // Respect users who've asked for less motion - show the final role only.
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return

    const isFinalRole = roleIndex === ROLES.length - 1
    const currentRole = ROLES[roleIndex]

    if (phase === 'typing') {
      if (text.length < currentRole.length) {
        const timer = setTimeout(
          () => setText(currentRole.slice(0, text.length + 1)),
          TYPE_SPEED_MS
        )
        return () => clearTimeout(timer)
      }
      // Fully typed. The final role stays on screen forever; earlier roles
      // pause briefly, then get deleted to make room for the next one.
      if (isFinalRole) return
      const timer = setTimeout(() => setPhase('deleting'), PAUSE_AFTER_TYPE_MS)
      return () => clearTimeout(timer)
    }

    // phase === 'deleting'
    if (text.length > 0) {
      const timer = setTimeout(
        () => setText(currentRole.slice(0, text.length - 1)),
        DELETE_SPEED_MS
      )
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => {
      setRoleIndex((index) => index + 1)
      setPhase('typing')
    }, PAUSE_AFTER_DELETE_MS)
    return () => clearTimeout(timer)
  }, [text, phase, roleIndex, reducedMotion])

  if (reducedMotion) {
    return <span data-disco-clear={LONGEST_ROLE}>{FINAL_ROLE}</span>
  }

  return (
    <span data-disco-clear={LONGEST_ROLE}>
      {/* Animated text is decorative; screen readers get the stable final role below. */}
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{FINAL_ROLE}</span>
    </span>
  )
}
