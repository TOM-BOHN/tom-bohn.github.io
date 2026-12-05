'use client'

import Link from 'next/link'
import { projectPath, type ProjectPageCard } from '@/lib/projectModel'
import { cardLinkClass } from '@/components/ui/cardStyles'
import { eyebrowClass } from '@/components/ui/textStyles'
import { ProjectStatusLine } from './ProjectStatusLine'

const hide = (img: HTMLImageElement) => {
  img.style.display = 'none'
}

/**
 * A project's list thumbnail; it hides itself if the image fails to load,
 * including a failure before hydration, which onError never hears about.
 */
export function ProjectThumbnail({ src, className }: { src: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(img) => {
        // A lazy image not yet requested has no currentSrc; only a finished, empty load is a failure.
        if (img?.complete && img.currentSrc && img.naturalWidth === 0) hide(img)
      }}
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(event) => hide(event.currentTarget)}
      className={`shrink-0 rounded-md border border-border object-cover bg-bg-secondary ${className}`}
    />
  )
}

/**
 * Where the card sits. `grid`: a theme panel's two-column grid, thumbnail
 * above the text on phones and left of it from `sm`. `timeline`: a work entry
 * on the timeline, sized by its own width (a container query): thumbnail above
 * the text when narrow, right of it from 24rem.
 */
const LAYOUT = {
  grid: {
    link: 'flex w-full',
    row: 'flex w-full flex-col gap-3 sm:flex-row sm:gap-4',
    thumb: 'aspect-video w-full sm:aspect-auto sm:h-20 sm:w-28',
    title: 'text-lg',
    summary: '',
  },
  timeline: {
    link: '@container block min-w-0 sm:p-4',
    row: 'flex flex-col gap-3 @sm:flex-row-reverse @sm:items-start @lg:gap-4',
    thumb: 'h-16 w-28 @sm:h-14 @sm:w-20 @lg:h-20 @lg:w-32',
    title: 'text-balance text-base @xs:text-lg leading-snug',
    summary: 'mt-1',
  },
} as const

/** A project page as a card link: status and period, title, summary, and (on the timeline) its theme. */
export function ProjectCard({
  page,
  layout,
  themeTitle,
}: {
  page: ProjectPageCard
  layout: keyof typeof LAYOUT
  themeTitle?: string
}) {
  const style = LAYOUT[layout]
  return (
    <Link href={projectPath(page.slug)} className={`${cardLinkClass} ${style.link}`}>
      <span className={style.row}>
        {page.hero && <ProjectThumbnail src={page.hero} className={style.thumb} />}
        <span className="min-w-0 flex-1">
          <ProjectStatusLine status={page.status} period={page.period} />
          <span
            className={`mt-1 block font-semibold text-text-primary group-hover:text-accent transition-colors ${style.title}`}
          >
            {page.title}
            {/* A no-break space keeps the arrow with the last word. */}
            <span aria-hidden="true">{'\u00a0'}→</span>
          </span>
          <span className={`text-sm text-text-secondary line-clamp-2 ${style.summary}`}>{page.summary}</span>
          {themeTitle && <span className={`mt-1 block ${eyebrowClass} text-text-secondary/80`}>{themeTitle}</span>}
        </span>
      </span>
    </Link>
  )
}
