'use strict'

/** Tunables for grouping and scoring (see spec §3 and §4). */
const CONFIG = {
  /** Start a new burst when nothing merged for this long. */
  QUIET_GAP_DAYS: 5,
  /** Split a release when it holds more PRs than this… */
  MAX_PRS_PER_RELEASE: 15,
  /** …or more non-upkeep initiatives than this. */
  MAX_INITIATIVES_PER_RELEASE: 6,
  /** Fold a release of ≤ this many low-tier PRs into a close neighbor. */
  TINY_RELEASE_PRS: 2,
  FOLD_WINDOW_DAYS: 14,
  /** Area-overlap clustering: neighbors this close with the same main area join. */
  AREA_JOIN_HOURS: 12,
  /** Investment counts a release's span up to this many days, and up to this many areas… */
  SPAN_CAP_DAYS: 14,
  AREAS_CAP: 5,
  /** …and impact counts up to this many content files. */
  CONTENT_CAP: 3,
  INVESTMENT_WEIGHTS: { churn: 0.4, files: 0.2, prs: 0.2, span: 0.1, areas: 0.1 },
  IMPACT_WEIGHTS: { route: 0.35, content: 0.2, visitor: 0.2, visual: 0.25 },
  /** Average share of pixels changed (pages × widths) that counts as a full visual signal. */
  VISUAL_FULL_CHANGE: 0.35,
}

module.exports = { CONFIG }
