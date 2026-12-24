#!/usr/bin/env node
'use strict'

/**
 * Claude Code hooks (.claude/settings.json). Reads the tool call on stdin.
 *
 *   before  refuses hand edits to generated files and pushes to main (rules.js)
 *   after   lints the file that was just edited
 *
 * Exit 2 sends stderr back to the agent; anything else lets the work go on. A
 * fault in the hook itself never blocks anyone: CI and review still stand behind it.
 */

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const { refuseCommand, refuseEdit } = require('./rules')

const ROOT = path.resolve(__dirname, '../..')
const LINTED = /\.(tsx?|jsx?|mjs|cjs)$/

function before({ tool_input: input = {}, cwd = ROOT }) {
  const file = input.file_path ?? input.notebook_path
  if (file) return refuseEdit(ROOT, file)
  const currentBranch = () => spawnSync('git', ['branch', '--show-current'], { cwd, encoding: 'utf8' }).stdout.trim()
  return input.command ? refuseCommand(input.command, currentBranch) : null
}

function after({ tool_input: input = {} }) {
  const file = input.file_path
  const inside = file && !path.relative(ROOT, file).startsWith('..')
  const eslint = path.join(ROOT, 'node_modules/eslint/bin/eslint.js')
  if (!inside || !LINTED.test(file) || !fs.existsSync(file) || !fs.existsSync(eslint)) return null
  const { status, stdout } = spawnSync(process.execPath, [eslint, '--no-warn-ignored', file], { cwd: ROOT, encoding: 'utf8' })
  // 1: the file breaks a rule. 2: ESLint itself failed, which isn't this edit's fault.
  return status === 1 ? `Lint problems in the file you just edited:\n${stdout.trim()}` : null
}

try {
  const call = JSON.parse(fs.readFileSync(0, 'utf8'))
  const problem = process.argv[2] === 'after' ? after(call) : before(call)
  if (problem) {
    console.error(problem)
    process.exitCode = 2
  }
} catch (error) {
  console.error(`agent hook skipped: ${error.message}`)
  process.exitCode = 1
}
