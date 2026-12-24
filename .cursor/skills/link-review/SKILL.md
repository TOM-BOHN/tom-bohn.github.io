---
name: link-review
description: >-
  Walk the owner through the outside links the weekly link check can't settle:
  replace dead ones, open the ones whose sites refuse scripts, and record what
  was confirmed so they aren't asked about again for 90 days. Use when the
  "Link check: outside links need a look" issue is open, when the user asks to
  review, verify or fix links, or before a deploy that changes many links.
---

# Link review

The check (`npm run links:check`, weekly in
`.github/workflows/link-check.yml`) settles most links by itself. Two kinds
are left: **broken** ones need a replacement, and ones to **open by hand**
sit behind bot walls or sign-ins, so only a person's browser can tell.

## Steps

1. **Get the list** from the open tracking issue's newest comment (its body
   when there are none). None open: start the workflow and read its log.

   ```bash
   gh api -X POST repos/TOM-BOHN/tom-bohn.github.io/actions/workflows/link-check.yml/dispatches -f ref=sandbox
   ```

2. **Replace the broken ones.** Search the web for where the page moved.
   Prefer the publisher's own page, then the entry's saved copy (`archived`),
   then removing the link. Change the label when the new page differs from
   what was cited (a newer version of a dataset, say). Ask the owner first
   when the file may be theirs to share again.
3. **Try the replacements from GitHub**, whose network reaches sites a cloud
   session can't. Push the branch, then run the check on it; off `sandbox` it
   never touches the tracking issue.

   ```bash
   gh api -X POST repos/TOM-BOHN/tom-bohn.github.io/actions/workflows/link-check.yml/dispatches \
     -f ref=<branch> -f 'inputs[only]=<part of the address>'
   ```

4. **Open the rest with the owner.** If a browser on their computer is
   connected, open each link there. Otherwise send one numbered list of
   clickable links, grouped by site, each with what should appear ("your
   article The Enabling Team Playbook", "a sign-in page"). Ask for "all good"
   or the numbers that failed. Failures go back to step 2.
5. **Record what was opened**: `npm run links:confirm -- <address or text>…`
   dates each match in `scripts/links/confirmed.json`. Text like
   `medium.com` matches every address there, so use it only when they were
   all opened.
6. **Ship it** in one PR to `sandbox`. The next weekly run closes the issue;
   start the workflow after the merge to close it sooner.

## Rules

- Confirm only what the owner said they opened, or what you saw load in a
  real browser. A search result shows that a page existed, not that it works.
- Never disguise the check as a browser or work around a bot wall or sign-in.
- A site that starts answering scripts needs nothing: the check uses its
  answer and ignores the old confirmation.
