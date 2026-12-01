'use client'

import { XangaAppletFrame } from '@/components/xanga/XangaAppletFrame'
import { XANGA_APPLETS } from '@/components/xanga/applets/registry'

export function XangaSidebar() {
  return (
    <div className="flex flex-col gap-2">
      {XANGA_APPLETS.filter((a) => a.enabled !== false).map((applet) => (
        <XangaAppletFrame key={applet.id} title={applet.title}>
          <applet.Component />
        </XangaAppletFrame>
      ))}
    </div>
  )
}
