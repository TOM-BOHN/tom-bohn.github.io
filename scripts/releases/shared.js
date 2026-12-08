'use strict'

/** Files and helpers shared by build-releases.js and capture-screenshots.js. */

const { fromRoot, readYaml } = require('../_shared/fs-json')
const { git } = require('../_shared/sh')
/** Tier and area names, shared with lib/releaseModel.ts. */
const VOCAB = require('../../lib/releaseVocab.json')

const RELEASES_FILE = fromRoot('data/releases.json')
const OVERRIDES_FILE = fromRoot('content/releases/releases.yml')
const VISUAL_FILE = fromRoot('content/releases/visual.json')

/** content/releases/releases.yml, parsed ({} when missing). */
const readOverrides = () => readYaml(OVERRIDES_FILE, {})

/** Round to three decimals (scores and shares in the generated JSON). */
const round3 = (x) => Math.round(x * 1000) / 1000

const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0)

/** A commit's short id: the folder its release thumbnails live in. */
const shortSha = (sha) => sha.slice(0, 7)

/** A release thumbnail's site URL and its file under public/. */
const thumbUrl = (sha, shotId) => `/images/releases/${shortSha(sha)}/${shotId}.webp`
const thumbFile = (sha, shotId) => fromRoot('public', thumbUrl(sha, shotId).slice(1))

/** The GitHub repository's web URL, from the `origin` remote (https or ssh form). */
function repoUrl() {
  const remote = git('remote', 'get-url', 'origin').trim()
  // Cloud Agents often put an installation token in the remote URL; never write that into data/.
  return remote
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/^https?:\/\/[^@/\s]+@/, 'https://')
    .replace(/\.git$/, '')
}

module.exports = {
  VOCAB,
  RELEASES_FILE,
  OVERRIDES_FILE,
  VISUAL_FILE,
  readOverrides,
  round3,
  mean,
  shortSha,
  thumbUrl,
  thumbFile,
  repoUrl,
}
