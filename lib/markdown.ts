/**
 * The one Markdown → HTML pipeline for content pages (blog posts, project
 * pages): GitHub-flavored Markdown, then an allowlist sanitizer. remark-html
 * drops raw HTML by default; the sanitizer is the site's own guard for what
 * reaches the page through dangerouslySetInnerHTML, whatever that default does.
 */
import { remark } from 'remark'
import html from 'remark-html'
import gfm from 'remark-gfm'
import sanitizeHtml from 'sanitize-html'

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'del']),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
    img: sanitizeHtml.simpleTransform('img', { loading: 'lazy', decoding: 'async' }, true),
  },
}

const processor = remark().use(gfm).use(html)

/** Only the tags, attributes and address schemes content may use. */
export const sanitizeContentHtml = (markup: string): string => sanitizeHtml(markup, SANITIZE_OPTIONS)

export function renderMarkdown(markdown: string): string {
  return sanitizeContentHtml(processor.processSync(markdown).toString())
}
