import { scriptJson } from '@/lib/format'

/**
 * Structured data for search engines, escaped (`scriptJson`) so text from
 * content files can never close the script tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: scriptJson({ '@context': 'https://schema.org', ...data }) }}
    />
  )
}
