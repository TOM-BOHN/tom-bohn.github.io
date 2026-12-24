'use strict'

const fs = require('fs')
const path = require('path')
const { gzipSync } = require('zlib')

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
const gzipped = (file) => gzipSync(fs.readFileSync(file)).length

/**
 * What a first visit to `url` downloads from the export `root`, gzipped:
 * { html, js, css } in bytes, from the scripts and stylesheets its HTML names.
 * Code loaded later (Disco, Xanga applets) isn't counted.
 */
function pageWeight(root, url) {
  const file = path.join(root, url.endsWith('/') ? `${url}index.html` : url)
  const html = fs.readFileSync(file, 'utf8')
  const total = (pattern) =>
    [...new Set([...html.matchAll(pattern)].map((match) => match[1]))].reduce((sum, src) => sum + gzipped(path.join(root, src)), 0)
  return {
    html: gzipped(file),
    // Old browsers' polyfills (noModule) aren't downloaded by current ones.
    js: total(/<script(?![^>]*nomodule)[^>]*\ssrc="(\/[^"?]+)/gi),
    css: total(/<link(?=[^>]*rel="stylesheet")[^>]*\shref="(\/[^"?]+)/gi),
  }
}

module.exports = { kb, pageWeight }
