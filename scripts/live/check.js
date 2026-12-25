#!/usr/bin/env node
/**
 * Is the live site up, with valid certificates, and is V2ME still locked?
 *
 *   npm run live:check                       # exit 1 if anything is wrong
 *   npm run live:check -- --retry-after 300  # seconds before the second try
 *   npm run live:check -- --report out.md    # write the problems there, exit 0
 *
 * A problem counts only when it shows twice. .github/workflows/live-check.yml
 * runs this daily and keeps one tracking issue. What to do about each problem
 * is in DEPLOYMENT.md, "Daily live check".
 */
const { execFile } = require('child_process')
const fs = require('fs')
const path = require('path')
const tls = require('tls')
const { setTimeout: sleep } = require('timers/promises')
const { promisify } = require('util')
const { option } = require('../_shared/cli')
const { certificateProblem, lockProblem, pageProblem } = require('./judge')

const run = promisify(execFile)
const DOMAIN = fs.readFileSync(path.join(__dirname, '../../public/CNAME'), 'utf8').trim()
/** A GitHub Pages address: Cloudflare stands in front, so only asking GitHub itself shows its certificate. */
const GITHUB_PAGES = '185.199.108.153'
const TIMEOUT_MS = 20_000

/** Asks through curl, by name: Cloudflare's bot protection stops Node's own requests with a "Just a moment..." page. */
async function ask(pathname) {
  const args = ['-sS', '-A', 'live-check/1.0', '--max-time', `${TIMEOUT_MS / 1000}`, '-w', '\n%{http_code} %header{cf-mitigated} %{redirect_url}']
  try {
    const { stdout } = await run('curl', [...args, `https://${DOMAIN}${pathname}`], { maxBuffer: 20_000_000 })
    const end = stdout.lastIndexOf('\n')
    const [status, mitigated, location] = stdout.slice(end + 1).split(' ')
    return { status: Number(status), challenged: mitigated === 'challenge', location, body: stdout.slice(0, end) }
  } catch (error) {
    return { code: error.stderr?.trim() || error.message }
  }
}

/** The certificate `host` shows for the domain, even one a browser would refuse. */
const certificateFrom = (host) =>
  new Promise((resolve) => {
    const socket = tls.connect({ host, port: 443, servername: DOMAIN, rejectUnauthorized: false, timeout: TIMEOUT_MS })
    const done = (answer) => {
      socket.destroy()
      resolve(answer)
    }
    socket.once('secureConnect', () =>
      done({ expires: socket.getPeerCertificate().valid_to, error: socket.authorized ? undefined : String(socket.authorizationError) }),
    )
    socket.once('timeout', () => done({ code: 'timeout' }))
    socket.once('error', (error) => done({ code: error.code || error.message }))
  })

const page = (pathname, expected) => ({
  name: `https://${DOMAIN}${pathname}`,
  look: async () => pageProblem(await ask(pathname), expected),
})
const certificate = (name, host) => ({
  name,
  look: async () => {
    const found = await certificateFrom(host)
    if (found.expires) console.log(`  ${name}: until ${found.expires}`)
    return certificateProblem(found)
  },
})

const CHECKS = [
  page('/', 'Thomas Bohn'),
  page('/projects/', 'Thomas Bohn'),
  { name: `https://${DOMAIN}/v2me/`, look: async () => lockProblem(await ask('/v2me/')) },
  certificate("Cloudflare's certificate (the one visitors get)", DOMAIN),
  certificate("GitHub's certificate (behind Cloudflare)", GITHUB_PAGES),
]

/** The checks that fail, each with its `problem`. */
async function failing(checks) {
  const results = await Promise.all(checks.map(async (check) => ({ ...check, problem: await check.look() })))
  return results.filter(({ problem }) => problem)
}

const reportFor = (problems, runUrl) =>
  `From ${runUrl ? `[this check](${runUrl})` : 'this check'}; each problem showed twice.\n\n` +
  problems.map(({ name, problem }) => `- **${name}** ${problem}`).join('\n') +
  '\n\nWhat to do is in `DEPLOYMENT.md`, "Daily live check". The next daily check closes this issue once everything is fine.\n'

async function main() {
  let problems = await failing(CHECKS)
  if (problems.length) {
    const wait = Number(option('--retry-after', 5))
    console.log(`${problems.length} failed; trying again in ${wait}s`)
    await sleep(wait * 1000)
    problems = await failing(problems)
  }
  for (const { name, problem } of problems) console.log(`✗ ${name} ${problem}`)
  console.log(`\n${CHECKS.length - problems.length} of ${CHECKS.length} checks are fine.`)

  const report = option('--report')
  if (report && problems.length) fs.writeFileSync(report, reportFor(problems, process.env.RUN_URL))
  if (!report && problems.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
