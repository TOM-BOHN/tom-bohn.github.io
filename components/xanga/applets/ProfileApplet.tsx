'use client'

import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import { APPLET_LABEL_CLASS, APPLET_NOTE_CLASS } from './appletStyles'

export function ProfileApplet() {
  return (
    <div className="space-y-3 text-sm text-text-secondary">
      <div className="flex gap-3">
        <div className="relative h-20 w-20 border-4 border-border bg-black">
          <Image
            src={SITE.photo}
            alt="Profile photo"
            fill
            sizes="80px"
            className="object-cover"
            priority={false}
          />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-text-primary truncate">{SITE.name}</p>
          <p className="text-xs">Mood: building cool stuff</p>
          <p className="text-xs">Location: Chicago-ish</p>
        </div>
      </div>

      <div className="space-y-1">
        <p className={APPLET_LABEL_CLASS}>About</p>
        <p className="text-sm">
          Product manager + software designer. Data + AI + Salesforce. Nostalgia enthusiast.
        </p>
      </div>

      <div className="space-y-1">
        <p className={APPLET_LABEL_CLASS}>Interests</p>
        <p className="text-sm">
          post-rock • podcasts • building products • clean code • late-90s internet
        </p>
      </div>

      <p className={APPLET_NOTE_CLASS}>Member since: 2003 (emotionally)</p>
    </div>
  )
}

