# Cloud Agent Instructions

For agents making changes in a cloud session. The main rule: the site must
build after every change. Architecture, shared parts and data ownership are in
[`AGENTS.md`](./AGENTS.md).

## Required checks

Install with `npm install` (or `npm ci`), then run the four checks in
[CONTRIBUTING.md → Required checks](./CONTRIBUTING.md#required-checks): build,
lint, tests and `docs:check`. Content-only and link-only changes still need
the build. Target PRs at **`sandbox`**, never `main`.

### When the build fails

Read the whole build output, fix the cause in code or config, and run
`npm run build` again. Repeat until it passes; don't stop on a failed build.

## Screenshots of a UI change

Take them after the build passes, from the static export in `out/`, with the
same helpers the Release Notes and refactoring checks use
(`scripts/_shared/capture.js`, which serves `out/` through
`scripts/_shared/static-server.js`). They set the theme the way the site saves
it (localStorage `theme`), block outside requests (fonts, SoundCloud, live
widgets), turn animations off and wait for images, so a shot shows the page
and nothing else. Widths are 1280 (desktop) and 390 (phone).

```bash
mkdir -p .cache/screenshots
node -e "
const path = require('path')
const { launchBrowser, captureShots } = require('./scripts/_shared/capture')
const pages = ['/', '/about/']               // the pages the change touches
const themes = ['dark', 'light', 'xanga']
const shots = pages.flatMap((p) => themes.map((theme) => ({ path: p, theme })))
;(async () => {
  const browser = await launchBrowser()
  await captureShots(browser, path.resolve('out'), shots, {
    fileFor: (s, v) => path.resolve('.cache/screenshots', (s.path.replace(/\//g, '') || 'home') + '-' + s.theme + '-' + v.id + '.png'),
  })
  await browser.close()
})()
"
```

`.cache/` is git-ignored. Don't save screenshots under `public/`: everything
there is deployed. Open the PNGs with the Read tool to check them, and share
the ones that show the change with the user.

To check that a change alters nothing visible (a refactor), use
`npm run refactor:check` instead: it compares every route in every theme
against `origin/sandbox` ([`scripts/refactor/README.md`](./scripts/refactor/README.md)).

### Which pages

| Change | Capture |
|--------|---------|
| Any visible change | `/` and each page the change touches |
| Shared chrome, theme tokens, `components/ui/` | Every page, all three themes, both widths (Full review tier in `AGENTS.md`) |
| Header, nav, responsive layout | Phone width too |
| Blog post or project page layout | A sample `/blog/<slug>/` or `/projects/<slug>/` |
| Medium sync | `/` (the Medium module) and each newly synced `/blog/<slug>/`: check its title, date and "Read on Medium" link |

How deep to review each change, and when screenshots are enough, is the review
tier table in [`AGENTS.md`](./AGENTS.md) ("Session economy"); the UX checks are
`.cursor/skills/ux-design-review/SKILL.md`.

## Troubleshooting

- **No browser**: `launchBrowser()` tries the installed Chrome, then
  Playwright's Chromium; set `CHROMIUM_PATH` to point it at another binary.
- **A shot is blank or shows the 404 page**: the path is wrong or `out/` is
  stale; run `npm run build` again. Paths end in `/` (`/about/`).
- **A widget is empty**: outside requests are blocked on purpose; check those
  widgets in the dev server (`npm run dev`) instead.
