'use client'

import { useState } from 'react'
import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { RangeSlider } from '@/components/ui/RangeSlider'
import { SparklesIcon } from '@/components/ui/icons'
import { STAR_SETTINGS, formatStarSetting, isDisco, type StarSettingId } from '@/lib/starfieldModel'
import { ResetStarsButton } from './ResetStarsButton'
import { useStarControls } from './useStarControls'

/** The ✨ trigger's id (StarControls mounts once, in the header), so a reset from a disappearing button can focus it. */
const TRIGGER_ID = 'star-controls-trigger'

const DISCO_LABEL = '🪩 Disco mode'

/** Status messages (no emoji: screen readers read it aloud), announced only for the visitor's own changes, never on page load. */
const MESSAGES = {
  discoOn: 'Disco mode on.',
  discoOff: 'Disco mode off.',
  reset: 'Stars reset.',
  resetDisco: 'Stars reset. Disco off.',
} as const

/**
 * ✨ header button (dark theme only) opening the star sliders, one per row
 * of STAR_SETTINGS, plus Reset. During Disco a power button beside it ends
 * the party in one click. The sliders write settings; StarfieldEffects
 * applies them. The `.star-controls` wrapper is hidden by CSS outside the dark
 * theme, so the buttons never flash in light or Xanga before hydration.
 */
export function StarControls() {
  const { enabled, disco, settings, setSetting } = useStarControls()
  const [announcement, setAnnouncement] = useState('')
  if (!enabled) return null

  const change = (id: StarSettingId, value: number) => {
    const nextDisco = isDisco({ ...settings, [id]: value })
    if (nextDisco !== disco) setAnnouncement(nextDisco ? MESSAGES.discoOn : MESSAGES.discoOff)
    setSetting(id, value)
  }
  const announceReset = () => setAnnouncement(disco ? MESSAGES.resetDisco : MESSAGES.reset)

  return (
    <div className="star-controls">
      <span role="status" className="sr-only">
        {announcement}
      </span>
      {disco && (
        <ResetStarsButton
          variant="icon"
          onReset={() => {
            announceReset()
            document.getElementById(TRIGGER_ID)?.focus()
          }}
        />
      )}
      <HeaderPopover
        icon={<SparklesIcon />}
        label="Star settings"
        popupRole="dialog"
        popupLabel="Star settings"
        popupClassName="w-64 p-4"
        triggerProps={{ id: TRIGGER_ID }}
      >
        {() => (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between text-xs font-mono font-semibold uppercase tracking-wider">
              <p className="text-accent">Stars</p>
              {disco && <p className="text-accent-orange">{DISCO_LABEL}</p>}
            </div>
            {STAR_SETTINGS.map((setting) => (
              <RangeSlider
                key={setting.id}
                label={setting.label}
                value={settings[setting.id]}
                min={setting.min}
                max={setting.max}
                step={setting.step}
                valueText={formatStarSetting(setting, settings[setting.id])}
                onChange={(value) => change(setting.id, value)}
              />
            ))}
            <ResetStarsButton variant="full" onReset={announceReset} />
          </div>
        )}
      </HeaderPopover>
    </div>
  )
}
