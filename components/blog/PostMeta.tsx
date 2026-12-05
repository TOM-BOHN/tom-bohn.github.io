import type { BlogPost } from '@/lib/blogModel'
import { formatContentDate } from '@/lib/dates'

type PostMetaProps = Pick<BlogPost, 'date' | 'readingTimeMinutes' | 'fullReadingTimeMinutes'> & {
  className?: string
}

/** "January 6, 2026 · 2 min summary · 14 min full article", shared by blog cards and post pages. */
export function PostMeta({ date, readingTimeMinutes, fullReadingTimeMinutes, className = '' }: PostMetaProps) {
  return (
    <p className={`text-text-secondary text-sm flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <time dateTime={date}>{formatContentDate(date)}</time>
      <span aria-hidden="true">&middot;</span>
      <span>{readingTimeMinutes} min summary</span>
      {fullReadingTimeMinutes && (
        <>
          <span aria-hidden="true">&middot;</span>
          <span>{fullReadingTimeMinutes} min full article</span>
        </>
      )}
    </p>
  )
}
