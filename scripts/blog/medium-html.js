// Converts the HTML inside a Medium RSS <content:encoded> block into
// structured Markdown blocks. Medium's feed HTML uses a small, predictable
// tag set (h3/h4, p, ul/ol/li, blockquote, figure/img/figcaption, pre/code,
// strong/em/a, br, hr), so a tiny tokenizer + tree walk is enough and keeps
// the sync script dependency-free.

const { decodeHtmlEntities } = require('./text')

const VOID_TAGS = new Set(['img', 'br', 'hr', 'source', 'meta', 'link', 'input'])
const BLOCK_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'blockquote', 'figure', 'pre', 'hr', 'div',
])

function parseAttributes(raw) {
  const attrs = {}
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g
  let match = pattern.exec(raw)
  while (match) {
    attrs[match[1].toLowerCase()] = decodeHtmlEntities(match[3] ?? match[4] ?? match[5] ?? '')
    match = pattern.exec(raw)
  }
  return attrs
}

/** Parse HTML into a minimal { tag, attrs, children } / { text } tree. */
function parseHtml(html) {
  const root = { tag: 'root', attrs: {}, children: [] }
  const stack = [root]
  const tokenPattern = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g
  let match = tokenPattern.exec(html)

  while (match) {
    const [token, tagName, rawAttrs, text] = match
    const parent = stack[stack.length - 1]

    if (text !== undefined) {
      parent.children.push({ text: decodeHtmlEntities(text) })
    } else if (tagName) {
      const tag = tagName.toLowerCase()
      if (token.startsWith('</')) {
        // Pop back to the matching open tag (tolerates unclosed inline tags).
        const index = stack.map((node) => node.tag).lastIndexOf(tag)
        if (index > 0) stack.length = index
      } else {
        const node = { tag, attrs: parseAttributes(rawAttrs || ''), children: [] }
        parent.children.push(node)
        if (!VOID_TAGS.has(tag) && !rawAttrs.trim().endsWith('/')) {
          stack.push(node)
        }
      }
    }
    match = tokenPattern.exec(html)
  }

  return root
}

function textOf(node) {
  if (node.text !== undefined) return node.text
  if (node.tag === 'br') return ' '
  return node.children.map(textOf).join('')
}

function cleanUrl(href) {
  if (!href) return ''
  try {
    const parsed = new URL(href)
    if (parsed.hostname === 'medium.com' || parsed.hostname.endsWith('.medium.com')) {
      parsed.searchParams.delete('source')
    }
    return parsed.toString()
  } catch {
    return href
  }
}

function escapeMarkdown(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/([*_`[\]])/g, '\\$1')
    .replace(/^(\s*)([#>+-])(\s)/, '$1\\$2$3')
    .replace(/^(\s*\d+)\.(\s)/, '$1\\.$2')
}

/** Wrap inline content in a marker, keeping edge whitespace outside it. */
function wrapInline(inner, marker) {
  const match = inner.match(/^(\s*)([\s\S]*?)(\s*)$/)
  if (!match || !match[2]) return inner
  return `${match[1]}${marker}${match[2]}${marker}${match[3]}`
}

function renderInline(nodes) {
  let out = ''
  for (const node of nodes) {
    if (node.text !== undefined) {
      out += escapeMarkdown(node.text.replace(/\s+/g, ' '))
      continue
    }
    const inner = renderInline(node.children)
    switch (node.tag) {
      case 'strong':
      case 'b':
        out += wrapInline(inner, '**')
        break
      case 'em':
      case 'i':
        out += wrapInline(inner, '*')
        break
      case 'code':
        out += `\`${textOf(node).replace(/`/g, '')}\``
        break
      case 'a': {
        const href = cleanUrl(node.attrs.href)
        out += href && inner.trim() ? `[${inner.trim()}](${href})` : inner
        break
      }
      case 'br':
        out += '  \n'
        break
      default:
        out += inner
    }
  }
  return out
}

function tidyInline(markdown) {
  return markdown
    .replace(/[ \t]+/g, ' ')
    // Drop empty emphasis pairs Medium leaves behind (e.g. <strong> </strong>).
    .replace(/\*\*\s*\*\*/g, '')
    .replace(/ +([,.;:!?])/g, '$1')
    .trim()
}

function renderList(node, depth = 0) {
  const ordered = node.tag === 'ol'
  const indent = '   '.repeat(depth)
  const lines = []
  let index = 1
  for (const child of node.children) {
    if (child.tag !== 'li') continue
    const inlineChildren = child.children.filter((c) => c.tag !== 'ul' && c.tag !== 'ol')
    const nested = child.children.filter((c) => c.tag === 'ul' || c.tag === 'ol')
    const bullet = ordered ? `${index}.` : '-'
    lines.push(`${indent}${bullet} ${tidyInline(renderInline(inlineChildren))}`)
    for (const sub of nested) lines.push(renderList(sub, depth + 1))
    index += 1
  }
  return lines.join('\n')
}

/**
 * Flatten the parsed tree into typed blocks:
 *   { type: 'heading', level, text, markdown }
 *   { type: 'paragraph' | 'list' | 'quote' | 'code' | 'rule', markdown, text }
 *   { type: 'image', src, alt, caption }
 */
function toBlocks(root) {
  const blocks = []

  const visit = (node) => {
    if (node.text !== undefined) {
      const text = node.text.trim()
      if (text) blocks.push({ type: 'paragraph', text, markdown: escapeMarkdown(text) })
      return
    }

    switch (node.tag) {
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        const text = textOf(node).replace(/\s+/g, ' ').trim()
        if (text) {
          // Medium h3 = section, h4 = subsection.
          const level = node.tag === 'h4' || node.tag === 'h5' || node.tag === 'h6' ? 3 : 2
          blocks.push({ type: 'heading', level, text, markdown: escapeMarkdown(text) })
        }
        return
      }
      case 'p': {
        const markdown = tidyInline(renderInline(node.children))
        const text = textOf(node).replace(/\s+/g, ' ').trim()
        if (!text) return
        const onlyEmphasis =
          node.children.filter((c) => c.text === undefined || c.text.trim()).length === 1 &&
          (node.children.find((c) => c.tag)?.tag === 'em' || node.children.find((c) => c.tag)?.tag === 'i')
        blocks.push({ type: 'paragraph', text, markdown, onlyEmphasis })
        return
      }
      case 'ul':
      case 'ol':
        blocks.push({ type: 'list', text: textOf(node), markdown: renderList(node) })
        return
      case 'blockquote': {
        const markdown = tidyInline(renderInline(node.children))
        if (markdown) {
          blocks.push({ type: 'quote', text: textOf(node), markdown: `> ${markdown}` })
        }
        return
      }
      case 'pre':
        blocks.push({ type: 'code', text: textOf(node), markdown: `\`\`\`\n${textOf(node).trim()}\n\`\`\`` })
        return
      case 'hr':
        blocks.push({ type: 'rule', text: '', markdown: '---' })
        return
      case 'figure': {
        const findImg = (n) => (n.tag === 'img' ? n : (n.children || []).map(findImg).find(Boolean))
        const img = findImg(node)
        const figcaption = node.children.find((c) => c.tag === 'figcaption')
        if (img && img.attrs.src) {
          blocks.push({
            type: 'image',
            src: img.attrs.src,
            alt: (img.attrs.alt || '').trim(),
            caption: figcaption ? textOf(figcaption).replace(/\s+/g, ' ').trim() : '',
            text: '',
          })
        }
        return
      }
      case 'img':
        // Tracking pixels (Medium appends a 1x1 stat image) are dropped.
        if (node.attrs.src && !/stat\?event|\/_\/stat/.test(node.attrs.src) && node.attrs.width !== '1') {
          blocks.push({ type: 'image', src: node.attrs.src, alt: node.attrs.alt || '', caption: '', text: '' })
        }
        return
      default:
        if (BLOCK_TAGS.has(node.tag) || node.tag === 'root' || node.tag === 'section') {
          node.children.forEach(visit)
        } else {
          // Stray inline content at block level becomes its own paragraph.
          const markdown = tidyInline(renderInline([node]))
          const text = textOf(node).trim()
          if (text) blocks.push({ type: 'paragraph', text, markdown })
        }
    }
  }

  visit(root)
  return blocks
}

function htmlToBlocks(html) {
  return toBlocks(parseHtml(html || ''))
}

module.exports = { htmlToBlocks, parseHtml, cleanUrl }
