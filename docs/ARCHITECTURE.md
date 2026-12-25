# Architecture

How the site is put together, and where a change belongs. For what each page
shows, see [SITE.md](../SITE.md). The shared parts to reuse are in
[SHARED-PARTS.md](./SHARED-PARTS.md), and the repo's rules in
[AGENTS.md](../AGENTS.md).

## The short version

- A **static export**: Next.js builds every page to HTML in `out/`, and GitHub
  Pages serves it. There is no server, database or login.
- Content is **files in the repo** (JSON and Markdown), read at build time.
- Anything a visitor changes is saved in **their own browser** and nowhere else.
- What a page needs from outside (SoundCloud, weather, podcasts, a hit
  counter) is called from the browser, and every page works without it.

## Layers

```
data/  content/                 facts: JSON, Markdown
   │
lib/<name>.ts                   loaders: read files at build time (Node)
   │        uses
   ├──────────────▶ lib/*Model.ts   types, labels, validation, pure helpers (no Node, no React)
   ▼                    ▲
app/<route>/page.tsx    │       routes: load data, pass it down as props
   │                    │
components/             │       render; get types and helpers from models
   └────────────────────┘
lib/use*.ts                     hooks: saved state, URL, effects
```

| Rule | Enforced by |
|------|-------------|
| `components/` never import a loader | lint (`eslint.config.mjs`) |
| `lib/` never imports a component | lint |
| `target="_blank"` only in `SmartLink` | lint |
| Generated files are never hand-edited | in Claude Code, a hook (`scripts/agent-hooks/`) |
| Nothing is pushed straight to `main` | the same hook |

A hook that needs a component's context (the theme, the Xanga layout) lives in
that feature's folder, not in `lib/`. `components/share/useShareLink.ts` is one.

## Build, promotion and deploy

```
PR ──▶ sandbox ──▶ promotion PR ──▶ main ──▶ GitHub Pages
 │         │             │            │
 │         │             │            └─ deploy.yml: build and publish
 │         │             └─ a person reviews and merges
 │         └─ promote-sandbox-to-main.yml: build + tests, then opens the PR
 └─ ci.yml: build, lint, tests, docs check   (project-pages.yml when a project page changes)
```

All four workflows install through `.github/actions/setup` (Node from
`.nvmrc`). When the promotion build or its PR fails, the workflow opens a tracking issue. Details:
[sandbox-to-main-promotion.mdc](../.cursor/rules/sandbox-to-main-promotion.mdc).

Switches in `lib/features.ts` are read at build time, so flipping one takes a
PR and a deploy.

## What a page load does

1. The HTML arrives with the default theme (dark) and all content in it.
2. An inline script in `<head>` (`themeInitScript`, `lib/theme.ts`) sets the
   theme before the first paint: the page's own theme when it has a scene,
   else a Share link's, else the saved choice.
3. React hydrates. Saved settings are read through `lib/localStore.ts`.
4. `SceneHost` puts on the page's scene, if it has one (see below).
5. `UrlStateHost` checks the address for a Share link and applies it.
6. `StarField` draws the sky at the saved star settings, and
   `StarfieldEffects` starts the party past the Disco threshold.

### Code downloaded on first use

Three parts, with their CSS, aren't in the first download. `onDemand`
(`lib/onDemand.ts`) wraps each `import()`, and `useOnDemand` fetches it when wanted:

| Part | Wrapped in | Downloaded when |
|------|------------|-----------------|
| Disco's visuals (`DiscoParty`, `app/party.css`) | `components/starfield/parts.ts` | a party starts, or the holiday card is waiting to be opened |
| The dress-up (`PhotoDress`, `app/winter-hat.css`) | same, shown through `PhotoDressSlot` | the photo can be dressed, or the card is waiting |
| Xanga's sidebar applets | `components/XangaShell.tsx` | the theme is Xanga (before hydration when it's saved) |

Import these files only there: one ordinary import anywhere puts them back in
every page. A failed download shows nothing and is tried again on the next use.
The page weight limits (`scripts/site/budget.json`) hold the saving.

The server can't know what a browser has saved, so every stored value renders
its default first and the real one just after. Only the theme is worth an
inline script, because the wrong theme flashes.

## Saved state

All of it is `localStorage`, through `lib/localStore.ts`. That store keeps
components and tabs in step, and falls back to memory when the browser blocks
storage.

| Key | Holds | Owner | In Share links | Reset by |
|-----|-------|-------|----------------|----------|
| `theme` | light, dark or xanga | `lib/theme.ts`, `ThemeProvider` | `t` | site reset |
| `xangaSidebarSide` | Xanga panel: left, right, hide | `lib/urlState.ts`, `XangaLayoutWrapper` | `x` | site reset |
| `xangaSidebarLastVisibleSide` | Where "restore" puts the panel back | same | no | site reset |
| `starfield` | The five star sliders | `lib/useStarfield.ts` | `p` or `stars` | Default preset, "Party's over", either reset |
| `disco-season` | Space or Winter | `useStarControls` | `s` | either reset |
| `disco-party` | Party lights, Hide text | `lib/useDiscoParty.ts` | `l`, `hide` | Disco ending, either reset |
| `disco-track` | The track on the DJ stand | `lib/usePlaylist.ts` | `m` | Disco ending, either reset |
| `winter-bio-hat` | Hat on the profile photo | `PhotoDress.tsx`, `lib/useWinterHat.ts` | `h` | either reset |
| `winter-bio-accessories` | Beard, eyewear and shirt on the profile photo (comma list) | `PhotoDress.tsx`, `lib/usePhotoAccessories.ts` | `a` | either reset |
| `v2me-plan` | The visitor's V2ME plan | `lib/v2meModel.ts`, `V2MePageWrapper` | **never** | the page's own controls only, its crash screen included (`app/v2me/error.tsx`) |

`site:last-error` (`sessionStorage`) holds the last crash for bug reports.
`greeting-opened` (`sessionStorage`, `lib/useSessionFlag.ts`) remembers that
the holiday card was opened in this tab.

**Page scenes.** A page can show a look without saving it: `PAGE_SCENES` in
`lib/sceneModel.ts` maps a path to a theme, season, hat and accessories. While the visitor
is on that path, `SceneHost` (in the layout) has `lib/localStore.ts` read and
write those keys, plus stars, lights and track, in memory instead of
`localStorage`. Every hook works unchanged, and leaving the page puts the
visitor's own settings back. `keepScene()` saves what the scene shows. The
holiday card (`/greetings/`) is the only scene today:
[greeting-card.md](./specs/greeting-card.md).

The two resets are in `lib/siteSettings.ts`: **party** (stars and Disco) and
**site** (everything but V2ME). A new setting must join one of those lists, or
a bad value could keep crashing the page after a reset.

## URL state and Share

| Kind | Keys | Behavior |
|------|------|----------|
| Live | `q` `topic` `view` `side` `show` `dress` `x` `to` | Change as you browse; stay in the address bar |
| Share-only | `t` `d` `s` `l` `h` `a` `m` `p` `stars` `hide` | Written by Share, applied once on arrival, then removed |

```
Share menu ─ useShareLink ─▶ buildShareUrl ─▶ link
                                               │
landing ─▶ validateShareSearch ─▶ applyShare ─▶ localStorage ─▶ hooks re-render
                │                                  └▶ banner: applied
                └ conflict ─▶ keys removed, nothing changed ─▶ banner: skipped
```

Links are **untrusted input**: every value is checked against a fixed list or
a parser, and one bad value rejects the whole link. The builder writes only
what the validator accepts, and tests hold the two together. Keys and rules:
[url-deep-link-state.md](./specs/url-deep-link-state.md).

## Themes and CSS

- Colors, borders and spacing are tokens in `app/globals.css`, set per
  `html[data-theme]`. Components use the tokens, never raw colors.
- Xanga is the theme that also changes layout: `XangaShell` adds the page box
  and sidebar, and `app/xanga.css` restyles shared parts through the `theme-*`
  hook classes listed at its top.
- Each visual feature has its own file in `app/`, imported by `globals.css`, or
  by the component that needs it when only some visitors do (`app/party.css`,
  `app/winter-hat.css`, `app/greetings.css`). `app/xanga.css` stays global: the
  saved theme paints before any script runs.

### Stacking order

Front to back. Set a new layer's place here first.

| z-index | Layer | Set in |
|---------|-------|--------|
| top layer | Share, Theme and Stars trays (native popovers) | `HeaderPopover.tsx` |
| top layer | Dress-up focus mode (native modal dialog; covers everything, the DJ stand included) | `PhotoDressFocus.tsx` |
| 100 | Skip link, when focused | `app/layout.tsx` |
| 60 | Blog reading progress | `ReadingProgressBar.tsx` |
| 55 | Pull-to-refresh badge (home-screen app only) | `PullToRefresh.tsx` |
| 50 | Header; star-crash notice | `Header.tsx`, `StarfieldErrorBoundary.tsx` |
| 45 | DJ stand | `app/dj-stand.css` |
| 40 | Back to top (steps aside from anything marked `data-keep-clear`, e.g. the dress-up tiles); Share banner | `BackToTop.tsx`, `UrlStateBanner.tsx` |
| 39 | Holiday lights | `--header-decor-z`, `app/party-lights.css` |
| 38 | Frost between the header and a stuck "On this page" bar | `app/winter.css` |
| 10 | Page content | `PageShell.tsx` |
| 5 | Mirror ball, moon | `app/disco.css` |
| 3 | Party lights (inside: snow 1, trees 2, Santa 3, elves 4) | `app/party-lights.css`, `app/snow.css` |
| 1 / 0 | Stars / nebula | `app/starfield.css`, `app/globals.css` |

`PageShell` starts its own stacking context, so a z-index inside the page (the
"On this page" bar's 40) only competes with other page content. That's why the
bar leaves room for the holiday lights instead of covering them.

## Outside services

All but Cloudflare are called from the visitor's browser. None gets personal
data from the site, though each sees the visitor's IP address, as any web request does.

| Service | Used for | When | If it fails |
|---------|----------|------|-------------|
| Cloudflare (in front of GitHub Pages) | Serves the domain; signs in VIP + Beta visitors by email ([DEPLOYMENT.md](../DEPLOYMENT.md)) | Every page; the sign-in on `/v2me` | The site is down until DNS goes back to GitHub |
| SoundCloud (`w.soundcloud.com`) | DJ stand and Vibe Tunes players | Disco mode, Xanga | The stand stays; no music |
| Open-Meteo | Chicago weather applet | Xanga | The applet says so |
| iTunes Lookup, AllOrigins | Now Listening podcasts | Xanga | The applet says so |
| Abacus | Hit counter | Xanga | The applet says so |
| GoatCounter (`lib/visitCounter.ts`) | Visit counts: path, title, referring site, screen size | Every page view on the live site, once `GOATCOUNTER_CODE` is set | Nothing shows; the view isn't counted |
| Credly, publishers' image hosts | Badge art, project figures | Pages that show them | The page still reads: alt text, caption and source link stay. `link-check.yml` reports the loss within a week |

The **Content Security Policy** in `app/layout.tsx` lists every allowed host.
A new service needs a line there, or the browser blocks it. Its limits are in
[SECURITY.md](../SECURITY.md#content-security-policy).

## When something crashes

| Where | Caught by | What the visitor gets |
|-------|-----------|-----------------------|
| Stars or Disco | `StarfieldErrorBoundary` | The page stays up; party settings reset; a small notice |
| A page | `app/error.tsx` | Try again, or reset theme and Disco settings |
| V2ME | `app/v2me/error.tsx` | The same, plus download the saved plan or start over |
| The whole layout | `app/global-error.tsx` | The same, without site chrome |
| Unknown address | `app/not-found.tsx` | The 404 page |

## How to add…

**A page.** Create `app/<route>/page.tsx` with `PageShell`, `PageHeader` and
`metadata = pageMetadata({ … })`. Add it once to `NAV_SECTIONS` in
`lib/nav.ts` (the sitemap follows it) and to the table in `SITE.md`.

**A theme.** Add it to `THEMES` and `THEME_LABEL` (`lib/theme.ts`), give it an
icon in `ThemeIcon`, and set its tokens in `app/globals.css`.

**A Disco season or party light.** See
[disco-seasons.md](./specs/disco-seasons.md#add-a-season-or-a-light).

**A saved setting.** Store it with a `lib/use*` hook built on `useStoredString`,
add its key to `lib/siteSettings.ts`, and add a row to
[Saved state](#saved-state).

**A shared setting.** Do the above, then in `lib/urlState.ts` add a key to
`URL_STATE_KEYS` and `SHARE_ONLY_KEYS`, its allowed values, and its line in
the builder and the validator. If it only makes sense in dark, add it to
`DARK_ONLY_SHARE_KEYS` (`lib/theme.ts`). Save it in `applyShare`, read it in
`useShareLink`, and extend the "settings links always land" tests.

**An outside service.** Fetch through `lib/useFetched.ts`, show a plain
message when it fails, add the host to the CSP, and add a row above.

## Feature specs

| Feature | Spec |
|---------|------|
| Stars, Disco mode, DJ stand, ink style | [star-controls.md](./specs/star-controls.md) |
| Disco seasons (Space, Winter) | [disco-seasons.md](./specs/disco-seasons.md) |
| Share links and URL state | [url-deep-link-state.md](./specs/url-deep-link-state.md) |
| Holiday card, page scenes | [greeting-card.md](./specs/greeting-card.md) |
| Release Notes | [release-notes-timeline.md](./specs/release-notes-timeline.md) |
