'use strict'

/** Minimal local static server for a Next.js export (trailingSlash: dir/index.html). */

const fs = require('fs')
const path = require('path')
const http = require('http')

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml',
}

/** Serve `root` on a free port of 127.0.0.1; resolves to the listening server. Unknown paths get the export's 404 page. */
function serve(root) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const candidates = [urlPath, path.join(urlPath, 'index.html'), `${urlPath.replace(/\/$/, '')}.html`]
    for (const candidate of candidates) {
      const file = path.join(root, candidate)
      if (!file.startsWith(root)) break
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
        fs.createReadStream(file).pipe(res)
        return
      }
    }
    const notFound = path.join(root, '404.html')
    res.writeHead(404, { 'content-type': 'text/html' })
    if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res)
    else res.end('Not found')
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

module.exports = { serve }
