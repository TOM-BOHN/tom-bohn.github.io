/** The agent hooks refuse hand edits to generated files and pushes to main, and nothing else. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { it } from 'node:test'
import generated from '../../scripts/agent-hooks/generated-files.json'
import { refuseCommand, refuseEdit } from '../../scripts/agent-hooks/rules'

const root = process.cwd()
const on = (branch: string) => () => branch

it('refuses hand edits to generated files, and says what to do instead', () => {
  for (const file of Object.keys(generated)) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} no longer exists`)
    assert.match(refuseEdit(root, path.join(root, file)) ?? '', /npm run/)
    assert.ok(refuseEdit(root, `./${file}`))
  }
  assert.equal(refuseEdit(root, path.join(root, 'data/starfield.json')), null)
  assert.equal(refuseEdit(root, '/elsewhere/data/releases.json'), null)
})

it('refuses every way of pushing to main', () => {
  for (const command of [
    'git push origin main',
    'git push -u origin main',
    'git push origin HEAD:main',
    'git push --force origin +work:refs/heads/main',
    'git push origin :main',
    'git push origin work main',
    'git push --all origin',
    'npm test && git -C /repo push origin "main"',
    'GIT_TRACE=1 git push -o ci.skip origin main',
    'git push \\\n  origin main',
  ]) {
    assert.ok(refuseCommand(command, on('work')), command)
  }
  for (const command of ['git push', 'git push origin', 'git push origin HEAD']) {
    assert.ok(refuseCommand(command, on('main')), command)
    assert.equal(refuseCommand(command, on('work')), null, command)
  }
})

it('lets everything else run', () => {
  for (const command of [
    'git push -u origin claude/some-work',
    'git push origin main:claude/copy',
    'git push origin maintenance',
    'git fetch origin main',
    'git log origin/main..origin/sandbox',
    'echo "git push origin main"',
    "cat > notes.md <<'EOF'\ngit push origin main\nEOF\ngit status",
    'npm run build',
  ]) {
    assert.equal(refuseCommand(command, on('work')), null, command)
  }
})
