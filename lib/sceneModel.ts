import { DISCO_SEASON_STORAGE_KEY } from '@/lib/discoPartyModel'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { GREETING_PATH } from '@/lib/nav'
import { ACCESSORY_KEY, serializeAccessories, type AccessoryId } from '@/lib/photoAccessoryModel'
import { PARTY_SETTING_KEYS } from '@/lib/siteSettings'
import { THEME_STORAGE_KEY, themeInitScript, type Theme } from '@/lib/theme'
import { WINTER_HAT_KEY, type WinterHatId } from '@/lib/winterHatModel'

/**
 * Page scenes: a page that always shows one look, whatever the visitor has
 * saved. While it's open, the look's settings live in memory
 * (lib/localStore.ts), so playing with them there (lights, hat, track)
 * changes nothing on other pages; "keep" saves them. Entered by path from
 * the layout (components/scene/SceneHost.tsx), so a theme change that swaps
 * the layout can't end it. Client-safe (no React, no DOM). Spec:
 * docs/specs/greeting-card.md.
 */
export interface PageScene {
  theme: Theme
  season: DiscoSeasonId
  hat: WinterHatId
  /** Beard, eyewear and shirt (lib/photoAccessoryModel.ts). */
  accessories: readonly AccessoryId[]
}

export const PAGE_SCENES: Readonly<Record<string, PageScene>> = {
  /** The holiday card: dark sky, Winter, Tom in a Santa hat and suit. Its party starts when the card opens. */
  [GREETING_PATH]: { theme: 'dark', season: 'winter', hat: 'santa', accessories: ['santa-suit'] },
}

/** The path with the site's trailing slash. */
const withSlash = (pathname: string) => (pathname.endsWith('/') ? pathname : `${pathname}/`)

/** The scene for a page, or null for the many pages without one. */
export const pageScene = (pathname: string | null): PageScene | null =>
  pathname ? (PAGE_SCENES[withSlash(pathname)] ?? null) : null

/** Each scene page's theme, for the head script that paints it before hydration (lib/theme.ts). */
export const PAGE_THEMES: Readonly<Record<string, Theme>> = Object.fromEntries(
  Object.entries(PAGE_SCENES).map(([path, scene]) => [path, scene.theme]),
)

/**
 * The storage values a scene shows: the theme and every party setting
 * (PARTY_SETTING_KEYS), so whatever the page or the visitor turns on stays in
 * the scene. Stars, lights and the track start from nothing (no party).
 */
export const sceneStorage = (scene: PageScene): Record<string, string | null> => ({
  ...Object.fromEntries(PARTY_SETTING_KEYS.map((key) => [key, null])),
  [THEME_STORAGE_KEY]: scene.theme,
  [DISCO_SEASON_STORAGE_KEY]: scene.season,
  [WINTER_HAT_KEY]: scene.hat,
  [ACCESSORY_KEY]: serializeAccessories(scene.accessories),
})

/** The <head> script that paints the theme before hydration, scene pages included (app/layout.tsx, app/global-error.tsx). */
export const THEME_INIT_SCRIPT = themeInitScript(PAGE_THEMES)
