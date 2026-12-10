# Spec: URL deep-link state & Share

Status: **PR3 settings scope** · Owner: Tom Bohn · Plan:
`plans/url-deep-link-state.plan.md` (project store)

## 1. Goal

Visitors can share a clean link to a page, its layout, or the full look
(including Disco). Share-only settings apply on landing with all-or-nothing
conflict handling and dismissible banners. Canonical URLs stay path-only.
V2ME is never shared.

## 2. Scopes

| Scope | User idea | Includes |
|-------|-----------|----------|
| `page` | Little | Path only |
| `setup` | Some | Path + hash + filters/layout + theme + Xanga panel |
| `settings` | All | Setup + Disco / season / lights / stars / hide text / hat / track |

## 3. Keys

See `lib/urlState.ts`. Hybrid: live `replaceState` for path/hash/filters/`x`;
theme and party toys are Share-only (strip after apply).

Stars: `p=` preset and/or `stars=` slider pack (`lib/starsUrl.ts`). Party
persistence: `disco-party`, `disco-track` (`lib/discoPartyModel.ts`).

## 4. Conflicts & banners

Illegal Share-only values and incoherent toys fail the whole Share-only
bundle. Matrix includes: non-dark + Disco toys; `x` + non-Xanga theme;
feature flags off; cross-season lights; hat without Winter disco cues;
unknown track; illegal `stars=` pack. Unknown light ids in an otherwise
valid same-season list are dropped. A lone `s=` on a light or Xanga link is
ignored, not refused. The keys that imply dark are `DARK_ONLY_SHARE_KEYS`
(`lib/theme.ts`), shared with the first-paint script. Copy: `lib/shareMessages.ts`
(`dismissMs: 10000`, pause on hover/focus).

## 5. Share UI

- Header: page + setup + settings rows.
- Detail: `ShareButton` → same menu.
- DJ stand: skinned settings-only control, no dropdown.
- Each of those links is one `useShareLink(scope)` (`lib/useShareLinks.ts`),
  with its own copied / failed status. Never V2ME.
- **Every link it builds must land.** The builder writes only what's on screen
  and what the validator accepts: stars in the dark theme (`p=default`
  included), party toys during Disco, each toy only in its own season. The
  "settings links always land" tests in `lib/__tests__/urlState.test.ts` cover
  every theme, season, Disco, hat and track combination.

## 6. PR slices

1. PR1 foundation · 2. PR2 setup · 3. **PR3 (this):** settings apply, conflict
   matrix, persist, menu row 3, DJ stand Share.
