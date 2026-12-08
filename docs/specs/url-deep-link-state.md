# Spec: URL deep-link state & Share

Status: **PR1 foundation** · Owner: Tom Bohn · Plan:
`plans/url-deep-link-state.plan.md` (project store)

## 1. Goal

Visitors can share a clean link to a page (and, later, the page’s layout or
full look). Share-only settings apply on landing with all-or-nothing conflict
handling and dismissible banners. Canonical URLs stay path-only.

## 2. Scopes

| Scope | User idea | Includes |
|-------|-----------|----------|
| `page` | Little | Path only |
| `setup` | Some | Path + hash + filters/layout + theme + Xanga panel |
| `settings` | All | Setup + Disco / season / lights / stars / hide text / hat / track |

`settings ⊃ setup ⊃ page`. V2ME and accordion open-sets are never shared.

## 3. Keys

Short keys + allowlisted readable values; defaults omitted. See
`lib/urlState.ts` (`URL_STATE_KEYS`, `LIVE_NAV_KEYS`, `SHARE_ONLY_KEYS`,
`URL_VALUE_ALLOWLISTS`).

Hybrid policy: live `replaceState` for path/hash/filters/`x`; theme and party
toys are Share-only (strip after apply).

## 4. Conflicts & banners

Illegal Share-only values (or incoherent bundles) fail the **whole** Share-only
bundle. Live nav params may still apply. Copy lives in `lib/shareMessages.ts`;
UI is `UrlStateBanner` via `UrlStateHost`.

## 5. Share UI

- Header: `HeaderShareMenu` / `ShareMenu variant="header"` (always visible).
- Detail pages: `ShareButton` → `ShareMenu variant="button"`.
- DJ stand (PR3): `ShareMenu variant="stand"` / `useStandShareLink` (settings
  only, no menu). The stand hook and variant ship in PR1 so the stand can
  call the same wiring later; the header does not show settings until PR3.
- Shared wiring: `lib/useShareLinks.ts` (+ `HeaderPopover` viewport clamp).

Scope rows are config-driven (`shareScopeOptions.enabled` + `variants`); PR1
enables **page** only for header/button.

## 6. PR slices

1. **PR1 (this):** parse/serialize foundation, messages, banner, Share menu
   (page), conflict strip on illegal Share-only keys, unit tests.
2. **PR2:** setup serialize/apply, live Xanga `x`, theme init peek, menu row 2.
3. **PR3:** settings serialize/apply + conflict matrix, DJ stand Share, menu
   row 3.
