'use client'

import { useState } from 'react'
import { THUMB_SIZE, type ReleaseScreenshot } from '@/lib/releaseModel'
import { plural } from '@/lib/format'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { CardSection } from './CardSection'
import { eyebrowClass } from '@/components/ui/textStyles'

const percent = (share: number) => `${Math.max(1, Math.round(share * 100))}%`

const FRAME = 'w-full rounded-md border border-border'
/** Both frames keep the thumbnails' shape, so a missing Before lines up with its After. */
const FRAME_STYLE = { aspectRatio: `${THUMB_SIZE.width} / ${THUMB_SIZE.height}` }
const CAPTION = `mt-1 ${eyebrowClass} text-text-secondary`

function Shot({ src, label, caption }: { src: string | null; label: string; caption: string }) {
  return (
    <figure className="min-w-0">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${label}, ${caption.toLowerCase()} this release`}
          width={THUMB_SIZE.width}
          height={THUMB_SIZE.height}
          loading="lazy"
          decoding="async"
          className={`${FRAME} bg-bg-primary object-cover object-top`}
          style={FRAME_STYLE}
        />
      ) : (
        <div className={`${FRAME} flex items-center justify-center border-dashed text-xs text-text-secondary`} style={FRAME_STYLE}>
          Didn&apos;t exist yet
        </div>
      )}
      <figcaption className={CAPTION}>{caption}</figcaption>
    </figure>
  )
}

/**
 * The site before and after a release, from `npm run releases:shots`, all in
 * dark mode except Xanga-mode shots. Every card follows the same pattern
 * (spec: "Screenshot display rules"), whether its pages are all new, some
 * new, or none:
 * - one collapsed row, "Before & after (N pages[, K new])";
 * - a page button for every shot, even a single one; new pages' buttons are
 *   tagged "new"; new pages first, then biggest change;
 * - Before | After side by side; a new page's Before is the dashed
 *   "Didn't exist yet" box.
 * Only new pages and pages that changed by 5% or more are listed.
 */
export function BeforeAfter({ shots }: { shots: ReleaseScreenshot[] }) {
  const [pick, setPick] = useState(0)
  const shot = shots[pick] ?? shots[0]
  if (!shot) return null
  const added = shots.filter((s) => s.new).length
  const options = shots.map((s, i) => ({
    id: String(i),
    label: (
      <>
        {s.label}
        {s.new && <span className="ml-1 font-mono text-[0.6rem] uppercase text-accent">new</span>}
      </>
    ),
  }))
  return (
    <CardSection title={`Before & after (${plural(shots.length, 'page')}${added ? `, ${added} new` : ''})`}>
      <div className="rounded-md border border-border bg-bg-primary/40 p-2.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-text-secondary">
            <span className="font-semibold text-text-primary">{shot.label}</span>:{' '}
            {shot.new ? 'new in this release' : `${percent(shot.change)} of the page changed`}
          </p>
          <SegmentedControl
            options={options}
            value={String(pick)}
            onChange={(id) => setPick(Number(id))}
            ariaLabel="Page"
            size="sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Shot src={shot.new ? null : shot.before} label={shot.label} caption="Before" />
          <Shot src={shot.after} label={shot.label} caption="After" />
        </div>
      </div>
    </CardSection>
  )
}
