/**
 * The Blueprint's written rules for one partner row, runnable on the product page:
 * closed to new partners is left out, a record older than 90 days counts as
 * unverified, and a row with a one-off payment or an unpublished click window
 * waits. The package holds the rules in words and a CSV. It ships no software.
 */
export type LedgerRow = {
  tool: string
  terms: string
  /** Whole days between a reader's click and the last sale the vendor counts. Null: not published. */
  windowDays: number | null
  open: boolean
  /** Pays for more than the first month. */
  recurring: boolean
  /** Days since someone opened the vendor's page and read these terms. */
  age: number
}

export type LedgerCall = 'use' | 'reread' | 'watch' | 'skip'

export const STALE_AFTER_DAYS = 90

export function ledgerCall(row: LedgerRow): LedgerCall {
  if (!row.open) return 'skip'
  if (row.age > STALE_AFTER_DAYS) return 'reread'
  if (!row.recurring || row.windowDays === null) return 'watch'
  return 'use'
}

export const LEDGER_COPY: Record<LedgerCall, { label: string; why: string }> = {
  use: { label: 'Use the paid link', why: 'Open, dated and complete.' },
  reread: { label: 'Read the terms again', why: `Last read more than ${STALE_AFTER_DAYS} days ago.` },
  watch: { label: 'No paid link yet', why: 'The vendor does not publish how long a click counts.' },
  skip: { label: 'Leave it out', why: 'The program takes no new partners.' },
}

/** Fictional rows. No real vendor or rate. */
export const sampleLedger: readonly LedgerRow[] = [
  { tool: 'Voice studio', terms: '24% for 12 months', windowDays: 60, open: true, recurring: true, age: 12 },
  { tool: 'Site builder', terms: '30% for 12 months', windowDays: null, open: true, recurring: true, age: 40 },
  { tool: 'Clip editor', terms: '20% for life', windowDays: 30, open: false, recurring: true, age: 5 },
]
