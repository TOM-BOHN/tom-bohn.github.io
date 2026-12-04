'use strict'

/** Files and helpers shared by build-releases.js and capture-screenshots.js. */

const { execFileSync } = require('child_process')
const { fromRoot, readYaml } = require('../_shared/fs-json')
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

/** The GitHub repository's web URL, from the `origin` remote (https or ssh form). */
function repoUrl() {
  const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: fromRoot(), encoding: 'utf8' }).trim()
  return remote.replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '')
}

module.exports = { VOCAB, RELEASES_FILE, OVERRIDES_FILE, VISUAL_FILE, readOverrides, round3, mean, repoUrl }
