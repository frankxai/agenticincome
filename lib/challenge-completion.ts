import { randomUUID } from 'node:crypto'
import type { PriceBand } from './demand-capture/types'
import { isKvConfigured, kvCommand } from './demand-capture/store'

/**
 * An opt-in record of the day-seven decision, not a claim about money.
 *
 * The free challenge already produces artifacts and promises no follow-up. This
 * adds one thing on top: a person can choose to record which decision they made
 * (implement, revise, stop) so completions can be counted. It stores a decision,
 * a client id and two optional fields, never an address, an IP, or a user agent.
 * A count is published only when enough real decisions exist; below that line the
 * site publishes nothing rather than a number it cannot stand behind.
 */

export type ChallengeDecision = 'implement' | 'revise' | 'stop'

export const CHALLENGE_DECISIONS: ChallengeDecision[] = ['implement', 'revise', 'stop']

/** Real completions only. Below this the public counts are withheld, never estimated. */
export const PUBLIC_THRESHOLD = 5

export type PublicCounts = {
  total: number | null
  byDecision: Record<ChallengeDecision, number> | null
}

/** What parseCompletion accepts from the browser. `clientId` is optional; a missing one is generated at record time. */
export type ChallengeCompletion = {
  decision: ChallengeDecision
  manifestHash?: string
  wouldPayBand?: PriceBand
  clientId?: string
}

export type ParseResult =
  | { ok: true; value: ChallengeCompletion }
  | { ok: false; error: string }

const HASH_RE = /^[0-9a-f]{64}$/
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const OPAQUE_ID_RE = /^[A-Za-z0-9_-]{16,64}$/

const PRICE_BANDS: PriceBand[] = [
  'free-only',
  'under-25',
  '25-99',
  '100-299',
  '300-999',
  'over-1000',
  'company-pays',
]

const isBlank = (value: unknown) => value === undefined || value === null || value === ''

/**
 * Validate the whole body before anything touches the store. Every optional field is
 * validated when present; consent must be exactly true. The messages name the field,
 * not the value, so a bad client id is never echoed into a response or a log.
 */
export function parseCompletion(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'Send a JSON object.' }
  }
  const input = body as Record<string, unknown>

  if (typeof input.decision !== 'string' || !CHALLENGE_DECISIONS.includes(input.decision as ChallengeDecision)) {
    return { ok: false, error: "Decision must be 'implement', 'revise', or 'stop'." }
  }
  const decision = input.decision as ChallengeDecision

  if (input.consent !== true) {
    return { ok: false, error: 'Consent is required.' }
  }

  let manifestHash: string | undefined
  if (!isBlank(input.manifestHash)) {
    if (typeof input.manifestHash !== 'string' || !HASH_RE.test(input.manifestHash)) {
      return { ok: false, error: 'Manifest hash must be 64 lowercase hex characters.' }
    }
    manifestHash = input.manifestHash
  }

  let wouldPayBand: PriceBand | undefined
  if (!isBlank(input.wouldPayBand)) {
    if (typeof input.wouldPayBand !== 'string' || !PRICE_BANDS.includes(input.wouldPayBand as PriceBand)) {
      return { ok: false, error: 'Price band is not a recognised option.' }
    }
    wouldPayBand = input.wouldPayBand as PriceBand
  }

  let clientId: string | undefined
  if (!isBlank(input.clientId)) {
    if (
      typeof input.clientId !== 'string' ||
      !(UUID_V4_RE.test(input.clientId) || OPAQUE_ID_RE.test(input.clientId))
    ) {
      return { ok: false, error: 'Client id is not a valid identifier.' }
    }
    clientId = input.clientId
  }

  return {
    ok: true,
    value: {
      decision,
      ...(manifestHash ? { manifestHash } : {}),
      ...(wouldPayBand ? { wouldPayBand } : {}),
      ...(clientId ? { clientId } : {}),
    },
  }
}

/**
 * One EVAL: the idempotency key, both counters and the meta record move together.
 * SET NX makes a repeat submit a no-op instead of a second count. The order is
 * deliberate: counters increment only after the key was claimed, so a duplicate can
 * never inflate them. The meta record carries the decision and the two optional
 * fields, never an email, an IP, or a user agent.
 *
 *   KEYS[1] idempotency   KEYS[2] total   KEYS[3] per-decision   KEYS[4] meta
 *   ARGV[1] meta JSON
 */
export const RECORD_COMPLETION_SCRIPT = [
  "local claimed = redis.call('SET', KEYS[1], '1', 'NX')",
  'if not claimed then return 0 end',
  "redis.call('INCR', KEYS[2])",
  "redis.call('INCR', KEYS[3])",
  "redis.call('SET', KEYS[4], ARGV[1])",
  'return 1',
].join('\n')

const totalKey = 'challenge:completions:total'
const decisionKey = (decision: ChallengeDecision) => `challenge:completions:${decision}`
const metaKey = (clientId: string) => `challenge:completion:meta:${clientId}`

/**
 * Record one completion. Throws KvNotConfiguredError (via kvCommand) when no store is
 * configured; nothing is ever reported as recorded against a store that is not there.
 * A client id missing from the body is generated so each submission still gets a key,
 * though only a supplied one can deduplicate a retry.
 */
export async function recordCompletion(
  value: ChallengeCompletion,
  now: string = new Date().toISOString(),
): Promise<{ recorded: true; duplicate: false } | { recorded: false; duplicate: true }> {
  const clientId = value.clientId ?? randomUUID()
  const idempotencyKey = `challenge:completion:${clientId}:${value.decision}`
  const meta = {
    decision: value.decision,
    ...(value.manifestHash ? { manifestHash: value.manifestHash } : {}),
    ...(value.wouldPayBand ? { wouldPayBand: value.wouldPayBand } : {}),
    createdAt: now,
  }

  const result = await kvCommand([
    'eval',
    RECORD_COMPLETION_SCRIPT,
    '4',
    idempotencyKey,
    totalKey,
    decisionKey(value.decision),
    metaKey(clientId),
    JSON.stringify(meta),
  ])

  return Number(result) === 1 ? { recorded: true, duplicate: false } : { recorded: false, duplicate: true }
}

const WITHHELD: PublicCounts = { total: null, byDecision: null }

const toCount = (raw: unknown) => {
  const value = Number(raw ?? 0)
  return Number.isInteger(value) && value >= 0 ? value : 0
}

/**
 * The counts the site may publish. A store that is not configured, or a total below the
 * threshold, yields nulls; the caller publishes nothing. Above the threshold it reads the
 * three decision counters beside the total, so the sentence shown is arithmetic over real
 * records. Nothing here estimates.
 */
export async function getPublicCounts(): Promise<PublicCounts> {
  if (!isKvConfigured()) return { ...WITHHELD }

  const [totalRaw, implementRaw, reviseRaw, stopRaw] = await Promise.all([
    kvCommand(['get', totalKey]),
    kvCommand(['get', decisionKey('implement')]),
    kvCommand(['get', decisionKey('revise')]),
    kvCommand(['get', decisionKey('stop')]),
  ])

  const total = toCount(totalRaw)
  if (total < PUBLIC_THRESHOLD) return { ...WITHHELD }

  return {
    total,
    byDecision: {
      implement: toCount(implementRaw),
      revise: toCount(reviseRaw),
      stop: toCount(stopRaw),
    },
  }
}
