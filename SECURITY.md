# Security Policy

## Supported versions

This repository publishes a static site to GitHub Pages. Security fixes land on the `sandbox` branch first, then promote to `main` for production deploy.

| Branch | Status |
|--------|--------|
| `main` | Production (GitHub Pages) |
| `sandbox` | Integration / pre-production |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security-sensitive reports.

Email **bohn.tl@gmail.com** with:

- A short description of the issue and impact
- Steps to reproduce (or a proof of concept if available)
- Affected URL(s) or repository paths, if known

You should receive an acknowledgment within a few days. Please allow reasonable time for investigation and a fix before any public disclosure.

## Scope notes

- This is a **static** Next.js export (`output: 'export'`). There is no server-side application runtime or database in production.
- Visitors' settings and V2ME plans stay in their own browser. The site has no accounts and collects no personal data.
- Visit counts use GoatCounter, without cookies or its script (`lib/visitCounter.ts`; off until `GOATCOUNTER_CODE` is set). Each page view sends the page's path and title, the referring site and the screen size.
- Dependency updates are managed with Dependabot (`.github/dependabot.yml`), targeting `sandbox`. After bumps, run `npm audit` and `npm run build`.
- Failed upgrades are tracked as migrations, not permanent freezes (`.cursor/skills/dependabot-upgrade/SKILL.md`). Every temporary ignore cites an open issue; the current ones are listed in "Dependency upgrades" in [AGENTS.md](./AGENTS.md).

## Untrusted input

| Input | How it's handled |
|-------|------------------|
| Share links (query string) | Every value is checked against a fixed list or a strict parser (`lib/urlState.ts`); one bad value rejects all the settings in the link. Values are never written into HTML. |
| Saved settings (`localStorage`) | Parsed and validated on every read; bad values fall back to defaults. |
| V2ME file uploads | Parsed as JSON and checked down to each item by `lib/v2meModel.ts` (unreadable items are left out); stays in the browser. |
| Markdown content | Rendered at build time through `sanitize-html` (`lib/markdown.ts`). |
| Podcast feeds, weather, hit counter | Shown as text, never as HTML; links must be http(s). |

A change that adds an input needs the same: a list or parser, and a test that bad values are refused.

## Content Security Policy

GitHub Pages can't send custom response headers, so the policy is a `<meta>` tag (`app/layout.tsx`). It limits scripts, images, frames, fonts and requests to the site and the services it uses.

What it can't do here:

- **Inline scripts are allowed** (`'unsafe-inline'`), because the static export embeds page data in them. The policy won't stop injected inline script, so sanitizing input is the real protection.
- **No `frame-ancestors`, HSTS or `Permissions-Policy`.** Those need real headers, so other sites can put this one in a frame. There's nothing to steal by doing so: no login, no forms that act on an account.

Closing these gaps takes a host or proxy that can send headers (see [DEPLOYMENT.md](./DEPLOYMENT.md)).

## Outside services

The browser talks to SoundCloud, Open-Meteo, iTunes, AllOrigins, Abacus and a few image hosts. Each sees the visitor's IP address. The list, with what each is for, is in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md#outside-services). Two can run script on the page and deserve the most care: `w.soundcloud.com` (DJ stand) and `itunes.apple.com` (podcast lookup).
