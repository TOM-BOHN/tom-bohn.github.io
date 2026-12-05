'use client'

import type { ComponentType } from 'react'
import { ProfileApplet } from './ProfileApplet'
import { MusicPlayerApplet } from './MusicPlayerApplet'
import { ChicagoWeatherApplet } from './ChicagoWeatherApplet'
import { NowListeningApplet } from './NowListeningApplet'
import { XangaHistoryApplet } from './XangaHistoryApplet'
import { HitCounterApplet } from './HitCounterApplet'

export type XangaAppletDefinition = {
  id: string
  title: string
  Component: ComponentType
}

export const XANGA_APPLETS: XangaAppletDefinition[] = [
  { id: 'profile', title: 'Profile', Component: ProfileApplet },
  { id: 'music', title: 'Vibe Tunes', Component: MusicPlayerApplet },
  { id: 'weather', title: 'Weather', Component: ChicagoWeatherApplet },
  { id: 'now-listening', title: 'Now Listening', Component: NowListeningApplet },
  { id: 'xanga-history', title: 'Xanga History', Component: XangaHistoryApplet },
  { id: 'hit-counter', title: 'Hit Counter', Component: HitCounterApplet },
]

