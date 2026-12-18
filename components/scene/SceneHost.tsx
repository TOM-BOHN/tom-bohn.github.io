'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { enterScene, leaveScene } from '@/lib/localStore'
import { pageScene, sceneStorage } from '@/lib/sceneModel'

/**
 * Puts on the current page's scene (lib/sceneModel.ts), and takes it off
 * when the visitor moves on. Mounted once, in the layout, so it outlives
 * a theme change that swaps the page layout.
 */
export function SceneHost() {
  const scene = pageScene(usePathname())

  useLayoutEffect(() => {
    if (!scene) return
    enterScene(sceneStorage(scene))
    return leaveScene
  }, [scene])

  return null
}
