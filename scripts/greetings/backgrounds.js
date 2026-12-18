#!/usr/bin/env node
'use strict'

/**
 * Video-call backgrounds from the Winter Disco sky (public/backgrounds/): a
 * 1920 × 1080 JPEG still and a seamless MP4 loop of Santa's whole pass, with
 * the string lights twinkling, snow falling, trees on both sides and elves
 * parachuting in. Captured from the static export with the page's text, the
 * header and the DJ stand hidden, so only the scene is left.
 *
 * The scene is stepped frame by frame, not filmed live: Playwright's fake clock
 * runs the page's timers (when Santa and the elves set off), and every CSS animation is
 * paused and set to the same clock each frame, so the video is smooth at any
 * capture speed and the same on every run (Math.random is seeded). The loop
 * starts as Santa takes off and fades its last FADE_S seconds into its first.
 *
 * Needs `npm run build` first (out/) and ffmpeg on the PATH.
 * Usage: npm run greetings:backgrounds [-- --still-only]
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')
const { flag } = require('../_shared/cli')
const { fromRoot, readJson } = require('../_shared/fs-json')
const { serve } = require('../_shared/static-server')
const { launchBrowser, onlyLocal, seedRandom } = require('../_shared/capture')

const GREETINGS = readJson(fromRoot('data/greetings.json'))
/** Where the files go: the hrefs the card links to (`backgrounds` in data/greetings.json). */
const STILL = fromRoot('public', GREETINGS.backgrounds.picture.href)
const VIDEO = fromRoot('public', GREETINGS.backgrounds.loop.href)
const OUT_DIR = path.dirname(STILL)
const SIZE = { width: 1920, height: 1080 }
const FPS = 30
/** The loop's length: Santa's pass (FLIGHT_S in Santa.tsx, 16s) with room either side. */
const LOOP_S = 20
/** The seam: the loop's last seconds fade into its first. */
const FADE_S = 1.5
/** The still is the frame where Santa's sleigh is this far across the screen (clear of a head in the middle). */
const STILL_SANTA_AT = 0.3
/** Santa passes to let go by first, so the trees, aurora and lights have settled and elves are about. */
const WARMUP_PASSES = 1
/** A Share link for the look (lib/urlState.ts keys): dark, Winter Disco, text hidden, the card's own lights plus the aurora for colour behind them. */
const LOOK = `/?t=dark&d=1&s=winter&l=${['aurora', ...GREETINGS.openLights].join(',')}&hide=1`
/** Santa's flight (app/santa.css). */
const SANTA_FLY = 'santa-fly'
/** Everything but the sky: the header, the "look applied" banner, the DJ stand, Back to top. */
const HIDE = '.site-header, [data-url-state-banner], .dj-stand, [data-back-to-top] { visibility: hidden !important; }'

/**
 * In the page: a clock that holds every animation paused and sets it to
 * `t` ms since the animation was first seen (plus where it was then).
 */
function installClock() {
  const clock = { t: 0, seen: new Map() }
  window.__sceneTick = (dt) => {
    clock.t += dt
    for (const animation of document.getAnimations()) {
      if (!clock.seen.has(animation)) {
        animation.pause()
        clock.seen.set(animation, { from: Number(animation.currentTime ?? 0), at: clock.t - dt })
      }
      const { from, at } = clock.seen.get(animation)
      animation.currentTime = from + (clock.t - at)
    }
  }
  /** Santa's flight: running, and his sleigh's centre across the screen (0–1), or null. */
  window.__santa = (name) => {
    const flight = document.getAnimations().find((a) => a.animationName === name)
    if (!flight) return null
    const box = flight.effect.target.getBoundingClientRect()
    return (box.left + box.width / 2) / window.innerWidth
  }
}

async function main() {
  const stillOnly = flag('--still-only')
  const server = await serve(fromRoot('out'))
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await launchBrowser()
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'winter-bg-'))
  try {
    const page = await browser.newPage({ viewport: SIZE })
    await onlyLocal(page, origin)
    await page.addInitScript(seedRandom)
    await page.clock.install()
    await page.goto(`${origin}${LOOK}`, { waitUntil: 'load' })
    await page.addStyleTag({ content: HIDE })
    await page.evaluate(installClock)
    const frameMs = 1000 / FPS
    const step = async () => {
      await page.clock.runFor(frameMs)
      await page.evaluate((dt) => window.__sceneTick(dt), frameMs)
    }
    const santa = () => page.evaluate((name) => window.__santa(name), SANTA_FLY)

    // Let WARMUP_PASSES passes go by, then start as the next one takes off.
    let passes = 0
    let flying = false
    for (let f = 0; ; f++) {
      if (f > FPS * 120) throw new Error('Santa never took off; is the Santa light on in LOOK?')
      await step()
      const now = (await santa()) != null
      if (now && !flying) {
        if (passes === WARMUP_PASSES) break
        passes++
      }
      flying = now
    }

    const total = Math.round((LOOP_S + FADE_S) * FPS)
    let still = { frame: 0, off: Infinity }
    for (let f = 0; f < total; f++) {
      if (f > 0) await step()
      const file = path.join(frames, `${String(f).padStart(5, '0')}.jpg`)
      await page.screenshot({ path: file, type: 'jpeg', quality: 92, animations: 'allow' })
      const at = await santa()
      if (at != null && Math.abs(at - STILL_SANTA_AT) < still.off) still = { frame: f, off: Math.abs(at - STILL_SANTA_AT), file }
      if (stillOnly && still.off < 0.02) break
      if (f % FPS === 0) process.stdout.write(`\r  ${f / FPS}s of ${LOOP_S + FADE_S}s`)
    }
    process.stdout.write('\n')

    fs.mkdirSync(OUT_DIR, { recursive: true })
    fs.copyFileSync(still.file, STILL)
    console.log(`Wrote ${path.relative(process.cwd(), STILL)}`)
    if (stillOnly) return

    // The loop: the tail (LOOP_S..LOOP_S+FADE_S) fades into the head (0..FADE_S), then the middle runs on.
    const filter = [
      `[0:v]split=3[a][b][c]`,
      `[a]trim=start=${FADE_S}:end=${LOOP_S},setpts=PTS-STARTPTS[middle]`,
      `[b]trim=start=${LOOP_S},setpts=PTS-STARTPTS[tail]`,
      `[c]trim=end=${FADE_S},setpts=PTS-STARTPTS[head]`,
      `[tail][head]xfade=transition=fade:duration=${FADE_S}:offset=0[seam]`,
      `[seam][middle]concat=n=2:v=1[out]`,
    ].join(';')
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-framerate', String(FPS), '-i', path.join(frames, '%05d.jpg'),
      '-filter_complex', filter, '-map', '[out]',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
      VIDEO,
    ], { stdio: 'inherit' })
    console.log(`Wrote ${path.relative(process.cwd(), VIDEO)} (${(fs.statSync(VIDEO).size / 1e6).toFixed(1)} MB)`)
  } finally {
    await browser.close()
    server.close()
    fs.rmSync(frames, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
