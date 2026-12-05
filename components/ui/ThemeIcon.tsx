import type { Theme } from '@/lib/theme'
import { MoonIcon, StarIcon, SunIcon } from './icons'

const THEME_ICON: Record<Theme, typeof SunIcon> = {
  light: SunIcon,
  dark: MoonIcon,
  xanga: StarIcon,
}

/** The theme's 18px glyph, shared by the header's theme menu and the Home page's theme card. */
export function ThemeIcon({ theme, className }: { theme: Theme; className?: string }) {
  const Icon = THEME_ICON[theme]
  return <Icon className={className} />
}
