/** The sanitizer is the only barrier between Markdown files and dangerouslySetInnerHTML. */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderMarkdown, sanitizeContentHtml } from '../markdown'

/** Every tag, and every attribute as `tag.attribute`, in some HTML. */
function vocabulary(html: string): string[] {
  const found = new Set<string>()
  for (const [, tag, attributes] of html.matchAll(/<([a-z][a-z0-9]*)((?:\s+[^<>]*)?)\/?>/gi)) {
    found.add(tag)
    for (const [, name] of attributes.matchAll(/([a-z-]+)(?==|\s|$)(?:="[^"]*")?/gi)) found.add(`${tag}.${name}`)
  }
  return [...found].sort()
}

describe('renderMarkdown', () => {
  it('renders GitHub-flavored Markdown', () => {
    const html = renderMarkdown('## Title\n\n| a | b |\n|---|---|\n| 1 | ~~2~~ |\n\n**bold**')
    for (const part of ['<h2>Title</h2>', '<table>', '<td>1</td>', '<del>2</del>', '<strong>bold</strong>']) {
      assert.ok(html.includes(part), `${part} in ${html}`)
    }
  })

  it('drops raw HTML', () => {
    assert.doesNotMatch(renderMarkdown('before <b onclick="x">b</b>\n\n<script>alert(1)</script>'), /<b|<script|onclick/)
  })
})

describe('sanitizeContentHtml', () => {
  it('removes scripts, styles, frames, forms and drawings', () => {
    const hostile = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'svg', 'math', 'link', 'meta', 'base', 'template']
    for (const tag of hostile) {
      const html = sanitizeContentHtml(`<p>before</p><p>after</p><${tag} src="https://evil.example/x">alert(1)</${tag}>`)
      assert.ok(!html.includes(`<${tag}`), `${tag} survived: ${html}`)
      assert.ok(html.includes('before') && html.includes('after'))
    }
  })

  it('removes event handlers, inline styles, ids and classes', () => {
    const html = sanitizeContentHtml('<img src="/a.png" onerror="alert(1)" style="x" id="y" class="z"><a href="/b" onclick="alert(1)">b</a>')
    assert.deepEqual(vocabulary(html), ['a', 'a.href', 'a.rel', 'img', 'img.decoding', 'img.loading', 'img.src'])
  })

  it('removes links and images with a script or data address, however they are written', () => {
    const addresses = ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java&#10;script:alert(1)', 'vbscript:x', 'data:text/html;base64,AAAA']
    for (const address of addresses) {
      const html = renderMarkdown(`[link](<${address}>)`) + sanitizeContentHtml(`<a href="${address}">raw</a><img src="${address}">`)
      assert.doesNotMatch(html, /(href|src)=/i, address)
    }
  })

  it('keeps web, mail and on-site addresses, and marks links and images', () => {
    for (const address of ['https://example.com/', 'mailto:a@example.com', '/projects/', '#part']) {
      assert.ok(renderMarkdown(`[x](${address})`).includes(`<a href="${address}" rel="noopener noreferrer">`), address)
    }
    assert.match(renderMarkdown('![A chart](/a.png)'), /<img src="\/a\.png" alt="A chart" loading="lazy" decoding="async" \/>/)
  })
})
