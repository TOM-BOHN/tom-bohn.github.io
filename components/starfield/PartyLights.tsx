'use client'

import { useId } from 'react'
import type { PartyLightId } from './party'

/** Club-light colors on the ship's rim, chasing around it. */
const SHIP_LIGHTS = ['#ff4fa3', '#ffd23f', '#3ddcff', '#7cff6b', '#b06bff', '#ff8a3d', '#3ddcff', '#ff4fa3', '#ffd23f']

/** A flying saucer with a glass dome, a ring of club lights and a colored beam. */
function Spaceship() {
  const id = useId()
  const hull = `${id}-hull`
  const dome = `${id}-dome`
  const beam = `${id}-beam`
  return (
    <div className="party-ship">
      <svg viewBox="0 0 200 150" className="party-ship-art">
        <defs>
          <linearGradient id={hull} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9eef5" />
            <stop offset="0.45" stopColor="#8d9aac" />
            <stop offset="0.55" stopColor="#5b6778" />
            <stop offset="1" stopColor="#262e3a" />
          </linearGradient>
          <radialGradient id={dome} cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#e6fbff" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#7fd6ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#1b4f8a" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8f3ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#b06bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="82,72 118,72 168,150 32,150" fill={`url(#${beam})`} className="party-ship-beam" />
        <line x1="100" y1="10" x2="100" y2="24" stroke="#9aa7b8" strokeWidth="1.5" />
        <circle cx="100" cy="9" r="3" fill="#ff4fa3" className="party-ship-tip" />
        <path d="M66 52 A34 30 0 0 1 134 52 Z" fill={`url(#${dome})`} stroke="#cfe9ff" strokeOpacity="0.5" />
        <path d="M78 36 Q88 28 100 27" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="100" cy="58" rx="84" ry="16" fill={`url(#${hull})`} />
        <ellipse cx="100" cy="54" rx="84" ry="9" fill="none" stroke="#fff" strokeOpacity="0.35" />
        <ellipse cx="100" cy="66" rx="40" ry="7" fill="#1a2029" />
        {SHIP_LIGHTS.map((color, i) => {
          const angle = Math.PI * (0.08 + (0.84 * i) / (SHIP_LIGHTS.length - 1))
          return (
            <circle
              key={i}
              cx={100 - 72 * Math.cos(angle)}
              cy={60 + 9 * Math.sin(angle)}
              r="4"
              fill={color}
              className="party-ship-light"
              style={{ animationDelay: `${-i * 0.18}s`, color }}
            />
          )
        })}
      </svg>
    </div>
  )
}

/** Fans of thin laser beams from the bottom corners, sweeping slowly. */
function Lasers() {
  return (
    <div className="party-lasers">
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={`party-laser-fan party-laser-${side}`}>
          {[-24, -12, 0, 12, 24].map((angle) => (
            <span key={angle} style={{ rotate: `${angle}deg` }} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Two soft searchlight cones from the top, crossing back and forth. */
function Spotlights() {
  return (
    <div className="party-spots">
      <span className="party-spot party-spot-left" />
      <span className="party-spot party-spot-right" />
    </div>
  )
}

const EFFECTS: Record<PartyLightId, () => React.JSX.Element> = { ship: Spaceship, lasers: Lasers, spots: Spotlights }

/**
 * The party lights switched on from the DJ stand. Decorative: behind the
 * page content, no pointer events, hidden from assistive tech. Slow motion
 * only (nothing flashes), and still under reduced motion. Look:
 * app/party-lights.css.
 */
export function PartyLights({ on }: { on: readonly PartyLightId[] }) {
  if (on.length === 0) return null
  return (
    <div className="party-lights" aria-hidden="true">
      {on.map((id) => {
        const Effect = EFFECTS[id]
        return <Effect key={id} />
      })}
    </div>
  )
}
