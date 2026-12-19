---
name: parking-lot
description: >-
  Log small extras that come up mid-session and are left out of scope (a
  deferred finding, a follow-up, an owner decision) as `parking-lot` GitHub
  issues, and pick up the open ones that touch your area. Use when deferring
  anything, when writing a PR body's "Deferred" section or a closing
  message, and when starting work in an area.
---

<!-- docs-check: ignore path/one.ts path/two.md (placeholders in the body template) -->

# Parking lot

Small things turn up in every session: a stale label, an unused dependency,
a question only the owner can answer. Text in a PR body or a closing message
is never read again, so each one becomes a GitHub issue labelled
`parking-lot`, one item per issue. Issues let parallel sessions log without
merge conflicts, the owner can triage them from a phone, and a fix closes
one with `Fixes #N`.

Use `gh api` (REST) for everything below. `gh issue` needs GraphQL, which
cloud sessions refuse.

## When to log

- Anything you notice and leave out of scope.
- Every item in a PR body's "Deferred" section (review findings included).
- Every follow-up you offer in a closing message ("X can go in a later
  cleanup").
- Not things fixed in the same PR, and not duplicates: search first.

## Log one

The body uses the headings of the issue form
(`.github/ISSUE_TEMPLATE/parking-lot.yml`), so API-made and form-made issues
read the same:

```bash
cat > "$SCRATCH/parking.md" <<'EOF'
### What and why
…
### Where it came up
PR #N, or the "<title>" session
### Files
`path/one.ts`, `path/two.md`
### Kind
cleanup            # bug | cleanup | docs | owner decision | owner setting | idea
### Size
S                  # S under ~40 changed lines, M ~40–200, L over 200
### Suggested fix
…
EOF
gh api repos/TOM-BOHN/tom-bohn.github.io/issues -f title='parking: <what>' \
  -f 'labels[]=parking-lot' -F body=@"$SCRATCH/parking.md" -q '"#\(.number) \(.html_url)"'
```

## Find them

```bash
# all open items
gh api 'repos/TOM-BOHN/tom-bohn.github.io/issues?labels=parking-lot&state=open&per_page=100' \
  -q '.[] | "#\(.number) \(.title)"'
# the ones that name a file or folder you're about to touch
gh api -X GET search/issues \
  -f q='repo:TOM-BOHN/tom-bohn.github.io is:issue label:parking-lot state:open "lib/nav.ts"' \
  -q '.items[] | "#\(.number) \(.title)"'
```

## In a session

- **Start:** list the open items that touch the area you're working in. Fold
  the small ones into the batch (`AGENTS.md` → "Session economy"), and say
  which you picked up.
- **End:** the closing message names the issues you logged. A PR body's
  "Deferred" section lists `#N` links, not loose text.
- **Close:** `Fixes #N` in the PR that resolves one. When the owner declines
  one, comment the reason and close it as not planned:
  `gh api -X PATCH repos/TOM-BOHN/tom-bohn.github.io/issues/<n> -f state=closed -f state_reason=not_planned`.
- Owner decisions and owner settings (connectors, environment, repo
  settings) stay open until the owner answers. Never act on one without
  asking.
