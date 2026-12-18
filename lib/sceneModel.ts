import { DISCO_SEASON_STORAGE_KEY } from '@/lib/discoPartyModel'
import type { DiscoSeasonId } from '@/lib/discoSeasonModel'
import { GREETING_PATH } from '@/lib/nav'
import { quickOutfit, type QuickOutfitId } from '@/lib/outfitModel'
import { ACCESSORY_KEY, parseAccessories, serializeAccessories, type AccessoryId } from '@/lib/photoAccessoryModel'
import { PARTY_SETTING_KEYS } from '@/lib/siteSettings'
import { THEME_STORAGE_KEY, themeInitScript, type Theme } from '@/lib/theme'
import { URL_STATE_KEYS } from '@/lib/urlState'
import { WINTER_HAT_IDS, WINTER_HAT_KEY, type WinterHatId } from '@/lib/winterHatModel'

/**
 * Page scenes: a page that always shows one look, whatever the visitor has
 * saved. While it's open, the look's settings live in memory
 * (lib/localStore.ts), so playing with them there (lights, outfit, track)
 * changes nothing on other pages; "keep" saves them. Entered by path from
 * the layout (components/scene/SceneHost.tsx), so a theme change that swaps
 * the layout can't end it. Client-safe (no React, no DOM). Spec:
 * docs/specs/greeting-card.md.
 */
export interface PageScene {
  theme: Theme
  season: DiscoSeasonId
  /** The bio picture's look: a quick outfit (lib/outfitModel.ts), so its tile shows picked. */
  outfit: QuickOutfitId
  /** A link may dress the photo instead (`h`, `a`, as in Share links): a sent card in the sender's outfit. */
  dressedByLink: boolean
}

export const PAGE_SCENES: Readonly<Record<string, PageScene>> = {
  /** The holiday card: dark sky, Winter, Tom in the Santa outfit, or the one the sender picked. Its party starts when the card opens. */
  [GREETING_PATH]: { theme: 'dark', season: 'winter', outfit: 'santa', dressedByLink: true },
}

/** The bio picture's hat and accessories. */
export interface PhotoLook {
  hat: WinterHatId
  accessories: readonly AccessoryId[]
}

/** The link keys that carry a look; a scene page dressed by its link keeps them in the address bar. */
export const LOOK_KEYS = [URL_STATE_KEYS.h, URL_STATE_KEYS.a] as const

/** The Share keys a scene page keeps (its look, if a link can set it); it drops the rest. */
export const sceneLinkKeys = (scene: PageScene): readonly string[] => (scene.dressedByLink ? LOOK_KEYS : [])

/** The look a link carries, or null when it carries no valid hat or accessory (unknown ids are dropped). */
export function linkLook(search: string): PhotoLook | null {
  const params = new URLSearchParams(search)
  const rawHat = params.get(URL_STATE_KEYS.h)
  const hat = WINTER_HAT_IDS.find((id) => id === rawHat) ?? null
  const accessories = parseAccessories(params.get(URL_STATE_KEYS.a))
  return hat || accessories.length ? { hat: hat ?? 'none', accessories } : null
}

/** The look a scene opens in when no link dresses it: its quick outfit's. */
const ownLook = (scene: PageScene): PhotoLook => quickOutfit(scene.outfit)

/**
 * The link keys that send a look to a scene page dressed by its link: none
 * when it's the scene's own look (the link stays short), else the hat (`none`
 * included) and the accessories.
 */
export function lookParams(scene: PageScene, look: PhotoLook): Record<string, string> {
  if (!scene.dressedByLink) return {}
  const own = ownLook(scene)
  const worn = serializeAccessories(look.accessories)
  if (look.hat === own.hat && worn === serializeAccessories(own.accessories)) return {}
  return { [URL_STATE_KEYS.h]: look.hat, ...(worn ? { [URL_STATE_KEYS.a]: worn } : {}) }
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
 * the scene. Stars, lights and the track start from nothing (no party). The
 * photo wears `look` (a link's, see linkLook) or else the scene's outfit.
 */
export const sceneStorage = (scene: PageScene, look: PhotoLook | null = null): Record<string, string | null> => {
  const { hat, accessories } = (scene.dressedByLink && look) || ownLook(scene)
  return {
    ...Object.fromEntries(PARTY_SETTING_KEYS.map((key) => [key, null])),
    [THEME_STORAGE_KEY]: scene.theme,
    [DISCO_SEASON_STORAGE_KEY]: scene.season,
    [WINTER_HAT_KEY]: hat,
    [ACCESSORY_KEY]: serializeAccessories(accessories),
  }
}

/** The <head> script that paints the theme before hydration, scene pages included (app/layout.tsx, app/global-error.tsx). */
export const THEME_INIT_SCRIPT = themeInitScript(PAGE_THEMES)
