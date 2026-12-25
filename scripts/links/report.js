'use strict'

/** The tracking issue's text: links that failed twice, and links due to be opened by hand. */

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

function reportFor(broken, due, runUrl) {
  return (
    `From ${runUrl ? `[this check](${runUrl})` : 'this check'}. Ask Claude to "review the links" to be walked through it (the link-review skill).\n\n` +
    section('Images that no longer load', broken.filter(({ image }) => image)) +
    section('Dead links', broken.filter(({ image }) => !image)) +
    section('Open these by hand', due) +
    'Broken links failed twice: update or remove each one, or point it at the saved copy. The links to open by hand refuse scripts, so only ' +
    'a person can tell; record the ones that work with `npm run links:confirm`. The next weekly check closes this issue once nothing is left.\n'
  )
}

module.exports = { reportFor }
