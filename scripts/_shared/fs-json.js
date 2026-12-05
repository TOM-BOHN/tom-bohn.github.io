'use strict'

const fs = require('fs')
const path = require('path')

/** Repository root (two levels up from scripts/_shared). */
const workspaceRoot = path.resolve(__dirname, '../..')

/**
 * @param {...string} segments
 * @returns {string}
 */
function fromRoot(...segments) {
  return path.join(workspaceRoot, ...segments)
}

/**
 * @param {string} filePath
 * @param {*} fallback
 * @returns {*}
 */
function readJson(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) {
    return fallback
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

/**
 * A YAML file (gray-matter's parser, as for frontmatter), or `fallback` when
 * the file is missing or empty.
 * @param {string} filePath
 * @param {*} fallback
 * @returns {*}
 */
function readYaml(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) {
    return fallback
  }
  const matter = require('gray-matter')
  return matter.engines.yaml.parse(fs.readFileSync(filePath, 'utf8')) || fallback
}

/** Pretty JSON with a trailing newline, creating the folder if needed. */
function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n')
}

module.exports = { fromRoot, readJson, readYaml, writeJson }
