'use client'

import { useTheme } from '@/components/ThemeProvider'
import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { ThemeIcon } from '@/components/ui/ThemeIcon'
import { focusRingInsetClass } from '@/components/ui/buttonStyles'
import { THEMES, THEME_LABEL } from '@/lib/theme'

// Shows only the active theme's icon. Clicking it opens a small tray with all
// the themes; picking one applies it, closes the tray, and swaps the trigger
// icon to match.
export function ThemeMenu() {
  const { theme, setTheme } = useTheme()
  const label = THEME_LABEL[theme]
  return (
    <HeaderPopover
      icon={<ThemeIcon theme={theme} />}
      label={`Theme: ${label}. Open theme menu`}
      title={`Theme: ${label}`}
      popupRole="group"
      popupLabel="Choose theme"
      popupClassName="min-w-[140px]"
      triggerProps={{ 'data-theme-toggle': true }}
    >
      {(close) =>
        THEMES.map((option) => {
          const isActive = theme === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setTheme(option)
                close()
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm transition-colors ${focusRingInsetClass} ${
                isActive
                  ? 'bg-bg-secondary text-accent font-semibold'
                  : 'text-text-primary hover:bg-bg-secondary'
              }`}
            >
              <ThemeIcon theme={option} />
              {THEME_LABEL[option]}
            </button>
          )
        })
      }
    </HeaderPopover>
  )
}
