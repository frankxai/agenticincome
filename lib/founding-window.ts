/**
 * The founding window's close date, and the three states it can honestly be in.
 *
 * The date is the founder's decision, so it arrives as configuration and never
 * as copy. Unset or unreadable means the page publishes no date at all: a
 * placeholder date would make the window a trick, which is the one thing that
 * cannot be walked back. A value that has already passed closes the window
 * instead of being ignored, so the same switch cannot leave a dead offer
 * running.
 *
 *   AGENTIC_INCOME_FOUNDING_WINDOW_CLOSES
 *     2026-12-01T23:59:59+01:00   a timestamp with an explicit offset
 *     2026-12-01                  a date, read as 23:59:59 UTC on that day
 *     unset, empty, or anything else -> no date is published
 */

const ENV_KEY = 'AGENTIC_INCOME_FOUNDING_WINDOW_CLOSES'
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/i

export type FoundingWindow =
  | { state: 'undated'; closesAt: null }
  | { state: 'open'; closesAt: string }
  | { state: 'closed'; closesAt: string }

function parseClose(raw: string | undefined): Date | null {
  const value = raw?.trim()
  if (!value) return null
  const iso = DATE_ONLY.test(value) ? `${value}T23:59:59Z` : value
  if (!TIMESTAMP.test(iso)) return null
  const at = new Date(iso)
  return Number.isNaN(at.getTime()) ? null : at
}

/** Read the window against a clock. Pure apart from process.env. */
export function foundingWindow(now: Date = new Date()): FoundingWindow {
  const at = parseClose(process.env[ENV_KEY])
  if (!at) return { state: 'undated', closesAt: null }
  const closesAt = at.toISOString()
  return at.getTime() > now.getTime() ? { state: 'open', closesAt } : { state: 'closed', closesAt }
}

const momentFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

/** "30 November 2026 at 23:59 UTC" — one rendering, server side, so it never drifts. */
export function formatClose(iso: string): string {
  return `${momentFormat.format(new Date(iso)).replace(',', ' at')} UTC`
}
