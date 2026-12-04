'use client'

import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { RangeSlider } from '@/components/ui/RangeSlider'
import { SparklesIcon } from '@/components/ui/icons'
import { disabledControlClass, secondaryButtonSmClass } from '@/components/ui/buttonStyles'
import { STAR_SETTINGS, formatStarSetting, isDefaultStars } from '@/lib/starfieldModel'
import { useStarControls } from './useStarControls'

/**
 * ✨ header button (dark theme only) opening the star sliders, one per row
 * of STAR_SETTINGS, plus Reset. The sliders write settings; StarfieldEffects
 * applies them. The `.star-controls` wrapper is hidden by CSS outside the dark
 * theme, so the button never flashes in light or Xanga before hydration.
 */
export function StarControls() {
  const { enabled, settings, setSetting, reset } = useStarControls()
  if (!enabled) return null
  const atDefaults = isDefaultStars(settings)

  return (
    <div className="star-controls">
      <HeaderPopover
        icon={<SparklesIcon />}
        label="Star settings"
        popupRole="dialog"
        popupLabel="Star settings"
        popupClassName="w-64 p-4"
      >
        {() => (
          <div className="space-y-4">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-accent">Stars</p>
            {STAR_SETTINGS.map((setting) => (
              <RangeSlider
                key={setting.id}
                label={setting.label}
                value={settings[setting.id]}
                min={setting.min}
                max={setting.max}
                step={setting.step}
                valueText={formatStarSetting(setting, settings[setting.id])}
                onChange={(value) => setSetting(setting.id, value)}
              />
            ))}
            {/* aria-disabled (not disabled) keeps keyboard focus on the button
                after a reset instead of dropping it to the page. */}
            <button
              type="button"
              onClick={atDefaults ? undefined : reset}
              aria-disabled={atDefaults}
              className={`${secondaryButtonSmClass} ${disabledControlClass} w-full justify-center`}
            >
              Reset to defaults
            </button>
          </div>
        )}
      </HeaderPopover>
    </div>
  )
}
