# Spec: URL deep-link state & Share

Status: **PR2 setup scope** · Owner: Tom Bohn · Plan:
`plans/url-deep-link-state.plan.md` (project store)

## 1. Goal

Visitors can share a clean link to a page (and the page’s layout). Share-only
settings apply on landing with all-or-nothing conflict handling and dismissible
banners. Canonical URLs stay path-only.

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
toys are Share-only (strip after apply). Xanga panel `x` mirrors
`useUrlState` (default `right` omitted) via `XangaLayoutWrapper`.

## 4. Conflicts & banners

Illegal Share-only values (or incoherent bundles such as `t=light&x=left` or
Disco toys on a non-dark theme) fail the **whole** Share-only bundle. Live nav
params may still apply. Copy lives in `lib/shareMessages.ts`; UI is
`UrlStateBanner` via `UrlStateHost`.

Banner auto-dismiss: `shareMessages.dismissMs` (**10000**). Manual dismiss and
Escape remain. Timer pauses while the banner is hovered or focused
(`lib/bannerDismiss.ts`). Reduced motion skips opacity transition; dismiss
budget is unchanged.

`THEME_INIT_SCRIPT` peeks safe `t=` and forces dark for Disco-implying keys
when `t` is not a conflicting light/Xanga theme.

## 5. Share UI

- Header: `HeaderShareMenu` / `ShareMenu variant="header"` (always visible).
- Detail pages: `ShareButton` → `ShareMenu variant="button"`.
- DJ stand (PR3): `ShareMenu variant="stand"` / `useStandShareLink`.
- Shared wiring: `lib/useShareLinks.ts` (+ live theme/Xanga snapshot).

Scope rows are config-driven (`shareScopeOptions.enabled` + `variants`); PR2
enables **page** and **setup** for header/button.

## 6. PR slices

1. **PR1:** parse/serialize foundation, messages, banner, Share menu (page),
   conflict strip, unit tests.
2. **PR2 (this):** setup apply, live Xanga `x`, theme-init peek, menu row 2,
   10s banner dismiss with pause.
3. **PR3:** settings serialize/apply + conflict matrix, DJ stand Share, menu
   row 3.
