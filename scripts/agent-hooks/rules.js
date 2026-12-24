'use strict'

/**
 * The repo's hard rules as functions, for the hooks in .claude/settings.json.
 * Each returns why something is refused, or null when it's fine.
 */

const path = require('path')
const GENERATED = require('./generated-files.json')

/** Why `file` can't be edited by hand: it's a script's output (generated-files.json). */
function refuseEdit(root, file) {
  const relative = path.relative(root, path.resolve(root, file)).split(path.sep).join('/')
  const how = GENERATED[relative]
  return how ? `${relative} is generated, so a hand edit would be lost. ${how}` : null
}

/** The commands in a shell line, as words. Good enough to find a `git push`; heredoc bodies are text, not commands. */
function commands(line) {
  return line
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, '$3')
    .replace(/\\\n/g, ' ')
    .split(/&&|\|\||[;|&\n()]/)
    .map((part) => (part.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((word) => word.replace(/^(['"])(.*)\1$/, '$2')))
    .filter((words) => words.length)
}

/** Git options before the subcommand that take a value (`git -C dir push`). */
const GIT_VALUE_OPTIONS = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace'])
/** `git push` options that take a value as their own word. */
const PUSH_VALUE_OPTIONS = new Set(['-o', '--push-option', '--receive-pack', '--exec'])
const PROTECTED = 'main'

/** The words after `git push`, or null when these words aren't a push. */
function pushArguments(words) {
  // Skip leading VAR=value settings.
  let i = words.findIndex((word) => !/^\w+=/.test(word))
  if (words[i] !== 'git') return null
  for (i++; words[i]?.startsWith('-'); i++) if (GIT_VALUE_OPTIONS.has(words[i])) i++
  return words[i] === 'push' ? words.slice(i + 1) : null
}

/** Why a shell line can't run: it pushes to main. `currentBranch` is called only when the push names no branch. */
function refuseCommand(line, currentBranch) {
  const pushesToMain = commands(line).some((words) => {
    const args = pushArguments(words)
    if (!args) return false
    if (args.includes('--all') || args.includes('--mirror')) return true
    const names = args.filter((word, i) => !word.startsWith('-') && !PUSH_VALUE_OPTIONS.has(args[i - 1]))
    const refspecs = names.slice(1)
    if (refspecs.length === 0) return currentBranch() === PROTECTED
    return refspecs.some((refspec) => {
      const target = refspec.replace(/^\+/, '').split(':').pop().replace(/^refs\/heads\//, '')
      return (target === 'HEAD' || target === '@' ? currentBranch() : target) === PROTECTED
    })
  })
  return pushesToMain
    ? 'Nothing is pushed straight to main. Push a branch and open a pull request to sandbox; main changes only through the promotion pull request (.cursor/skills/deploy/SKILL.md).'
    : null
}

module.exports = { refuseEdit, refuseCommand }
