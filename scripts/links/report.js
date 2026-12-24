'use strict'

/** The tracking issue's text for the links that failed twice. */

const lineFor = ({ url, label, reason, files, archived }) =>
  [
    `- [ ] **${label || new URL(url).hostname}**: ${reason}`,
    `  - ${url}`,
    `  - In ${files.map((file) => `\`${file}\``).join(', ')}`,
    archived && `  - Saved copy: ${archived}`,
  ]
    .filter(Boolean)
    .join('\n')

const section = (title, links) => (links.length ? `### ${title}\n\n${links.map(lineFor).join('\n')}\n\n` : '')

function reportFor(broken, runUrl) {
  return (
    `These addresses failed twice in ${runUrl ? `[this check](${runUrl})` : 'this check'}.\n\n` +
    section('Images that no longer load', broken.filter(({ image }) => image)) +
    section('Dead links', broken.filter(({ image }) => !image)) +
    'Update or remove each one, or point it at the saved copy. The next weekly check closes this issue once they all work; ' +
    'to check sooner, run the "Link check" workflow or `npm run links:check`.\n'
  )
}

module.exports = { reportFor }
