'use strict'

/** Time helpers for merge timestamps (ISO strings with the commit's own offset). */

const HOUR = 3600 * 1000
const DAY = 24 * HOUR
const ms = (iso) => new Date(iso).getTime()
/** Calendar date as the merge was recorded (commit-local time zone), not UTC. */
const isoDate = (iso) => String(iso).slice(0, 10)

module.exports = { HOUR, DAY, ms, isoDate }
