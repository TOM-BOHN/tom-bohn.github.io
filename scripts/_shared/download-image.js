'use strict'

const https = require('https')
const http = require('http')
const fs = require('fs')

const TIMEOUT_MS = 10000
/** Enough for an http→https hop plus a CDN redirect; more is a loop. */
const MAX_REDIRECTS = 5
const REDIRECTS = new Set([301, 302, 307, 308])

/**
 * Download a remote image to `filepath`, following up to MAX_REDIRECTS redirects.
 * @param {string} url
 * @param {string} filepath
 * @returns {Promise<string>}
 */
function downloadImage(url, filepath, redirectsLeft = MAX_REDIRECTS) {
  return new Promise((resolve, reject) => {
    if (!url || !url.startsWith('http')) {
      reject(new Error('Invalid URL'))
      return
    }

    const protocol = url.startsWith('https') ? https : http

    const request = protocol.get(url, (response) => {
      if (response.statusCode === 200) {
        const fileStream = fs.createWriteStream(filepath)
        response.pipe(fileStream)
        fileStream.on('finish', () => {
          fileStream.close()
          resolve(filepath)
        })
        fileStream.on('error', reject)
      } else if (REDIRECTS.has(response.statusCode)) {
        const location = response.headers.location
        if (!location || redirectsLeft === 0) {
          reject(new Error(`${location ? 'Too many redirects' : 'Redirect without location'}: ${response.statusCode}`))
          return
        }
        downloadImage(location, filepath, redirectsLeft - 1).then(resolve).catch(reject)
      } else {
        reject(new Error(`Failed to download: ${response.statusCode}`))
      }
    })

    request.on('error', reject)

    request.setTimeout(TIMEOUT_MS, () => {
      request.destroy()
      reject(new Error('Download timeout'))
    })
  })
}

/**
 * Sanitize a display name into a safe filename stem.
 * @param {string} name
 * @param {{ separator?: '_' | '-', maxLength?: number }} [options]
 * @returns {string}
 */
function sanitizeFilename(name, options = {}) {
  const separator = options.separator ?? '_'
  const maxLength = options.maxLength ?? 100
  const escaped = separator === '-' ? '-' : '_'

  return String(name || 'badge')
    .replace(/[^a-z0-9]/gi, escaped)
    .toLowerCase()
    .replace(new RegExp(`${escaped}+`, 'g'), escaped)
    .replace(new RegExp(`^${escaped}|${escaped}$`, 'g'), '')
    .substring(0, maxLength)
}

module.exports = {
  downloadImage,
  sanitizeFilename,
}
