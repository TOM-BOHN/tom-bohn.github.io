/**
 * The one Markdown → HTML pipeline for content pages (blog posts, project
 * pages): GitHub-flavored Markdown, then an allowlist sanitizer. remark-html
 * does not sanitize, so raw HTML in a Markdown file (<script>, event handlers,
 * <iframe>) would otherwise reach the page through dangerouslySetInnerHTML.
 */
import { remark } from 'remark'
import html from 'remark-html'
import gfm from 'remark-gfm'
import sanitizeHtml from 'sanitize-html'

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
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

export function renderMarkdown(markdown: string): string {
  return sanitizeHtml(processor.processSync(markdown).toString(), SANITIZE_OPTIONS)
}
