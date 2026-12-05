'use strict'

const https = require('https')
const http = require('http')
const fs = require('fs')

const TIMEOUT_MS = 10000
/** Enough for an http→https hop plus a CDN redirect; more is a loop. */
const MAX_REDIRECTS = 5
const REDIRECTS = new Set([301, 302, 307, 308])

/** File extension for each image content type the scripts save. */
const IMAGE_EXT_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
}

/** A Content-Type header's media type, without parameters ('' when missing). */
const mediaType = (header) => (header || '').split(';')[0].trim()

/**
 * Fetch a remote image into memory: { buffer, type, ext } (ext from
 * IMAGE_EXT_BY_TYPE, or undefined for other types). Throws on an HTTP error.
 */
async function fetchImage(url, { userAgent, ...init } = {}) {
  const response = await fetch(url, { ...init, headers: userAgent ? { 'user-agent': userAgent } : undefined })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`)
  const type = mediaType(response.headers.get('content-type'))
  return { buffer: Buffer.from(await response.arrayBuffer()), type, ext: IMAGE_EXT_BY_TYPE[type] }
}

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
  IMAGE_EXT_BY_TYPE,
  mediaType,
  fetchImage,
  downloadImage,
  sanitizeFilename,
}
