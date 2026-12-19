# Spec: URL deep-link state & Share

Status: **live** · Owner: Tom Bohn · UI: `components/share/` · Model: `lib/urlState.ts`

## 1. Goal

Visitors can share a clean link to a page, its layout, or the full look
(including Disco). The look applies on landing, all or nothing, and a banner
says how it went. Canonical URLs stay path-only. V2ME is never shared.

## 2. Scopes

| Scope | Menu row | Includes |
|-------|----------------|----------|
| `page` | This page | Path only |
| `setup` | Page & layout | Path, hash, filters and layout, theme, Xanga panel |
| `settings` | Everything you see | Setup, plus stars and Disco |

## 3. Keys

**Live keys** change as the visitor browses and stay in the address bar.

| Key | Page | Values |
|-----|------|--------|
| `q` | Blog, Links, Projects, Release Notes | Filter text |
| `topic` | Blog, Links, Projects, Release Notes | A keyword |
| `view` | Projects | `cards`, `timeline` |
| `side` | Projects | `show`, `hide` |
| `show` | Release Notes | `highlights`, `notable`, `all` |
| `x` | Any, in Xanga | `left`, `right`, `hide` (`right` is the default and left out) |
| `dress` | Home, About, holiday card, with the bio-picture dress-up showing (Winter Disco) | `full`: the dress-up in focus mode on phones and tablets (`PhotoDressFocus`); on desktop, which has no focus mode, the panel scrolls into view and the key comes off. It's in the address bar while focus mode is open; Back closes it. Ignored where the dress-up isn't showing, so a link for anyone also turns Winter Disco on: `/?d=1&s=winter&dress=full` |
| `to` | Holiday card (`/greetings/`) | The recipient's name: up to 4 words and 32 characters, screened for profanity and non-name words; anything else shows the generic greeting ([greeting-card.md](./greeting-card.md)) |

**Share-only keys** are written by Share, applied once, then removed from the
address bar. On a page scene they're dropped unapplied, except the keys in
the scene's `linkKeys` (`PAGE_SCENES`, `lib/sceneModel.ts`): the holiday card
takes `h` and `a`, which dress its photo and stay (the card sent in the
sender's outfit; [greeting-card.md](./greeting-card.md)).

| Key | Sets | Values | Implies dark |
|-----|------|--------|:---:|
| `t` | Theme | `light`, `dark`, `xanga` | |
| `s` | Disco season | `space`, `winter` | |
| `d` | Disco on | `1` | ✓ |
| `l` | Party lights | Light ids, comma-separated | ✓ |
| `hide` | Hide text | `1` | ✓ |
| `h` | Bio-picture hat | `none`, `santa`, `elf`, `winter`, `reindeer`, `trapper`, `tree`, `viking-helmet`, `pirate`, `wizard`, `top-hat`, `earmuffs` | ✓ |
| `a` | Bio-picture beard, eyewear and shirt | Accessory ids, comma-separated, at most one per row (`lib/photoAccessoryModel.ts`) | ✓ |
| `m` | Track on the DJ stand | A track id from the season's playlist | ✓ |
| `p` | Star preset | A preset id, `default` included | ✓ |
| `stars` | Star sliders | A slider pack (`lib/starsUrl.ts`) | ✓ |

The "implies dark" list is `DARK_ONLY_SHARE_KEYS` (`lib/theme.ts`). The
first-paint script uses it too, so the page never flashes another theme.

Values left out of a Disco link have a meaning: no `s` is the deployed season,
and no `h` is no hat, no `a` no accessories.

## 4. When a link is refused

Any of these rejects **all** Share-only keys in the link. Nothing changes, the
keys are removed, and the banner says the settings couldn't be applied.

- A value that isn't in its list, or a `stars` pack that doesn't parse.
- A Light or Xanga theme with any key that implies dark.
- `x` with a theme other than Xanga.
- Lights from another season than the link's.
- A hat or accessories in a season without hats, or with no sign of Disco.
- An `a` with no known accessory in it (unknown ids beside known ones are dropped).
- A track that isn't in the season's playlist.
- Stars or Disco while their feature flag is off.

These are harmless and ignored:

- Unknown keys.
- An unknown light id beside known ones.
- `s` on a Light or Xanga link.

## 5. Share UI

- Header: a menu with a row per scope.
- Blog posts and project pages: `ShareButton`, the same menu.
- DJ stand: one button for `settings`, no menu.
- Each link is one `useShareLink(scope)` (`components/share/useShareLink.ts`),
  with its own copied / failed status.
- Banner words: `lib/shareMessages.ts`. It closes after 10 seconds and waits
  while hovered or focused.

**Every link it builds must land.** The builder writes only what's on screen
and what the validator accepts: stars in the dark theme, party toys during
Disco, each toy only in its own season. The "settings links always land" tests
in `lib/__tests__/urlState.test.ts` cover every theme, season, Disco, hat and
track combination.
