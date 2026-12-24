'use client'

import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { RangeSlider } from '@/components/ui/RangeSlider'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { SparklesIcon } from '@/components/ui/icons'
import { eyebrowClass } from '@/components/ui/textStyles'
import { DISCO_SEASONS, discoSeason, type DiscoSeason } from '@/lib/discoSeasonModel'
import { FEATURES } from '@/lib/features'
import {
  DISCO_THRESHOLD,
  STAR_PRESETS,
  STAR_SETTINGS,
  formatStarSetting,
  isDisco,
  matchingPreset,
  type StarPresetId,
  type StarSettingId,
  type StarSettings,
} from '@/lib/starfieldModel'
import { STAR_MESSAGES, announce, useAnnouncement } from './announcement'
import { STAR_TRIGGER_ID } from './ids'
import { ResetStarsButton } from './ResetStarsButton'
import { useStarControls } from './useStarControls'

/** The popover's small headings (Stars, Disco mode, Disco season). */
const LABEL_CLASS = `${eyebrowClass} font-semibold`

const PRESET_OPTIONS = STAR_PRESETS.map(({ id, label }) => ({ id, label }))
const SEASON_OPTIONS = DISCO_SEASONS.map(({ id, emoji, label }) => ({
  id,
  label: (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true">{emoji}</span>
      {label}
    </span>
  ),
}))

/** Under the sliders: what pushing them all the way up does in this season, so the music never comes as a surprise. */
const discoNote = ({ arrival, music, dressUp }: DiscoSeason) =>
  `Turn the sliders up, past about ${Math.round(DISCO_THRESHOLD * 100)}% on average, and the stars throw a party: ${arrival}, and a DJ stand starts playing ${music}.${dressUp ? ' The bio photo on Home and About can be dressed up too.' : ''}`

/**
 * ✨ header button (dark theme only) opening the star presets (Default /
 * Medium / High, STAR_PRESETS) and the sliders, one per row of
 * STAR_SETTINGS, for fine-tuning, and (while FEATURES.seasonPicker is on)
 * the Disco season picker. During Disco a power button beside it ends
 * the party in one click. The sliders write settings; StarfieldEffects
 * applies them. The `.star-controls` wrapper is hidden by CSS outside the dark
 * theme, so the buttons never flash in light or Xanga before hydration.
 */
export function StarControls() {
  const { enabled, disco, settings, setSetting, setAll, season, setSeason } = useStarControls()
  const announcement = useAnnouncement()
  if (!enabled) return null

  const announceDiscoChange = (next: StarSettings) => {
    const nextDisco = isDisco(next)
    if (nextDisco !== disco) announce(nextDisco ? STAR_MESSAGES.discoOn : STAR_MESSAGES.discoOff)
  }
  const change = (id: StarSettingId, value: number) => {
    announceDiscoChange({ ...settings, [id]: value })
    setSetting(id, value)
  }
  const choosePreset = (id: StarPresetId) => {
    const preset = STAR_PRESETS.find((p) => p.id === id)!
    if (id === 'default') announce(disco ? STAR_MESSAGES.resetDisco : STAR_MESSAGES.reset)
    else announce(`${STAR_MESSAGES.preset(preset.label)}${disco ? ` ${STAR_MESSAGES.discoOff}` : ''}`)
    setAll(preset.settings)
  }
  const chooseSeason = (id: DiscoSeason['id']) => {
    announce(STAR_MESSAGES.season(discoSeason(id).label))
    setSeason(id)
  }

  return (
    <div className="star-controls">
      <span role="status" className="sr-only">
        {announcement}
      </span>
      {disco && <ResetStarsButton variant="header" />}
      <HeaderPopover
        icon={<SparklesIcon />}
        label="Star settings"
        popupRole="dialog"
        popupLabel="Star settings"
        popupClassName="w-64 p-4"
        triggerProps={{ id: STAR_TRIGGER_ID }}
      >
        {() => (
          <div className="space-y-4">
            <div className={`flex items-baseline justify-between ${LABEL_CLASS}`}>
              <p className="text-accent">Stars</p>
              {disco && (
                <p className="inline-flex items-center gap-1.5 text-accent-orange-text">
                  <span aria-hidden="true">{season.emoji}</span>
                  Disco mode
                </p>
              )}
            </div>
            <SegmentedControl
              options={PRESET_OPTIONS}
              value={matchingPreset(settings)?.id ?? null}
              onChange={choosePreset}
              ariaLabel="Star presets"
              className="w-full [&>button]:flex-1"
            />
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
            <p className="text-xs text-text-secondary">{discoNote(season)}</p>
            {FEATURES.seasonPicker && (
              <div className="space-y-2">
                <p className={`${LABEL_CLASS} text-accent`}>Disco season</p>
                <SegmentedControl
                  options={SEASON_OPTIONS}
                  value={season.id}
                  onChange={chooseSeason}
                  ariaLabel="Disco season"
                  className="w-full [&>button]:flex-1"
                />
              </div>
            )}
          </div>
        )}
      </HeaderPopover>
    </div>
  )
}
