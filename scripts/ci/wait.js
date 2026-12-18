#!/usr/bin/env node
'use strict'

/**
 * Wait for CI, through the GitHub REST API only (`gh api`), so it also works
 * where `gh pr checks --watch` and `gh run watch` don't. Used by the deploy
 * skill (.cursor/skills/deploy/SKILL.md).
 *
 *   npm run ci:wait -- --pr 327                      # every check run on the PR's head commit
 *   npm run ci:wait -- --sha <commit>                # every check run on a commit
 *   npm run ci:wait -- --workflow deploy.yml --branch main --after <ISO time>
 *                                                    # the first run of a workflow started after a time
 *
 * Options: --timeout <seconds> (default 900), --interval <seconds> (default 15),
 * --repo <owner/name> (default: from the origin remote).
 *
 * Check runs appear one by one as workflows start, so "all done" counts only
 * once the set has stopped growing for two polls in a row.
 * Exit codes: 0 all passed, 1 something failed, 2 timed out.
 */

const { sh, git } = require('../_shared/sh')
const { option } = require('../_shared/cli')

const PASSED = new Set(['success', 'neutral', 'skipped'])
const timeoutMs = Number(option('--timeout', '900')) * 1000
const intervalMs = Number(option('--interval', '15')) * 1000

function repoSlug() {
  const given = option('--repo')
  if (given) return given
  const match = git('remote', 'get-url', 'origin').trim().match(/([^/:]+)\/([^/]+?)(?:\.git)?$/)
  if (!match) throw new Error('Could not read owner/name from the origin remote; pass --repo owner/name.')
  return `${match[1]}/${match[2]}`
}

const api = (route) => JSON.parse(sh('gh', ['api', route]))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Pending, failed and passed check runs, each as "name: conclusion". */
function summarize(runs) {
  const label = (run) => `${run.name}: ${run.conclusion ?? run.status}`
  return {
    pending: runs.filter((run) => run.status !== 'completed').map(label),
    failed: runs.filter((run) => run.status === 'completed' && !PASSED.has(run.conclusion)).map(label),
    passed: runs.filter((run) => run.status === 'completed' && PASSED.has(run.conclusion)).map(label),
  }
}

/** Polls `read` until it returns a result or time runs out. */
async function poll(read) {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const result = read()
    if (result) return result
    if (Date.now() > deadline) {
      console.error(`Timed out after ${timeoutMs / 1000}s.`)
      process.exit(2)
    }
    await sleep(intervalMs)
  }
}

async function waitForChecks(repo, sha) {
  console.log(`Waiting for check runs on ${repo}@${sha.slice(0, 7)}…`)
  let lastCount = -1
  let steady = 0
  const runs = await poll(() => {
    const all = api(`repos/${repo}/commits/${sha}/check-runs?per_page=100`).check_runs
    steady = all.length === lastCount ? steady + 1 : 0
    lastCount = all.length
    const done = all.length > 0 && all.every((run) => run.status === 'completed')
    return done && steady >= 1 ? all : null
  })
  return summarize(runs)
}

async function waitForWorkflow(repo, workflow, branch, after) {
  const since = after ? new Date(after).getTime() : 0
  console.log(`Waiting for ${workflow} on ${branch}${after ? ` started after ${after}` : ''}…`)
  const run = await poll(() => {
    const runs = api(`repos/${repo}/actions/workflows/${workflow}/runs?branch=${branch}&per_page=10`).workflow_runs
    const found = runs
      .filter((r) => new Date(r.created_at).getTime() >= since)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0]
    return found && found.status === 'completed' ? found : null
  })
  console.log(`Run ${run.id} (${run.head_sha.slice(0, 7)}): ${run.html_url}`)
  const label = `${run.name}: ${run.conclusion}`
  return PASSED.has(run.conclusion) ? { pending: [], failed: [], passed: [label] } : { pending: [], failed: [label], passed: [] }
}

async function main() {
  const repo = repoSlug()
  const pr = option('--pr')
  const workflow = option('--workflow')
  let result
  if (workflow) result = await waitForWorkflow(repo, workflow, option('--branch', 'main'), option('--after'))
  else {
    const sha = pr ? api(`repos/${repo}/pulls/${pr}`).head.sha : option('--sha')
    if (!sha) throw new Error('Pass --pr <number>, --sha <commit>, or --workflow <file> --branch <name>.')
    result = await waitForChecks(repo, sha)
  }
  for (const line of result.passed) console.log(`  ✓ ${line}`)
  for (const line of result.failed) console.log(`  ✗ ${line}`)
  process.exit(result.failed.length ? 1 : 0)
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
