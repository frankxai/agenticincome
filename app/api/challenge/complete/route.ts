import { NextResponse } from 'next/server'
import { getPublicCounts, parseCompletion, recordCompletion, type PublicCounts } from '@/lib/challenge-completion'
import { isKvConfigured, KvNotConfiguredError } from '@/lib/demand-capture/store'
import {
  analyticsClientKey,
  consumeAnalyticsRateLimit,
  hasJsonContentType,
  isSameOriginRequest,
  readBoundedJson,
} from '@/lib/api-security'

/**
 * The opt-in day-seven completion record. Fails closed: with no store it answers 503 and
 * reports nothing as recorded, and a body without `consent: true` never reaches the store.
 * The only data written is the decision, two optional fields and a client id.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }
const MAX_BODY_BYTES = 2048
const WITHHELD: PublicCounts = { total: null, byDecision: null }

/** A count read that fails must not turn a successful record into an error; the count is simply withheld. */
async function countsOrWithheld(): Promise<PublicCounts> {
  try {
    return await getPublicCounts()
  } catch (error) {
    console.error('challenge-complete: count read failed', error instanceof Error ? error.message : 'unknown')
    return WITHHELD
  }
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: 'This request did not come from the site.', code: 'origin_not_allowed' },
      { status: 403, headers: NO_STORE },
    )
  }
  if (!hasJsonContentType(req)) {
    return NextResponse.json(
      { error: 'Send JSON.', code: 'unsupported_media_type' },
      { status: 415, headers: NO_STORE },
    )
  }
  const clientKey = analyticsClientKey(req)
  if (!clientKey) {
    return NextResponse.json(
      { error: 'This request could not be identified.', code: 'client_unidentified' },
      { status: 403, headers: NO_STORE },
    )
  }
  const rateLimit = consumeAnalyticsRateLimit(`challenge-complete:${clientKey}`)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts. Wait a minute and try again.', code: 'rate_limited' },
      { status: 429, headers: { ...NO_STORE, 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    )
  }

  const parsedBody = await readBoundedJson(req, MAX_BODY_BYTES)
  if (!parsedBody.ok) {
    return NextResponse.json(
      { error: 'That request could not be read.', code: parsedBody.error },
      { status: parsedBody.error === 'payload_too_large' ? 413 : 400, headers: NO_STORE },
    )
  }

  const parsed = parseCompletion(parsedBody.value)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error, code: 'invalid_completion' }, { status: 400, headers: NO_STORE })
  }

  try {
    const result = await recordCompletion(parsed.value)
    const publicCounts = await countsOrWithheld()
    return NextResponse.json({ ...result, publicCounts }, { status: 200, headers: NO_STORE })
  } catch (error) {
    if (error instanceof KvNotConfiguredError) {
      return NextResponse.json({ recorded: false, duplicate: false, reason: 'unwired' }, { status: 503, headers: NO_STORE })
    }
    console.error('challenge-complete: record failed', error instanceof Error ? error.message : 'unknown')
    return NextResponse.json(
      { recorded: false, duplicate: false, reason: 'store_unavailable' },
      { status: 503, headers: NO_STORE },
    )
  }
}

/**
 * `recordingOpen` is store presence, not a write test: with no store the card can say so
 * before a visitor fills anything in, instead of failing on submit. It never reports a
 * count, and a missing store still leaves every count withheld.
 */
export async function GET() {
  const publicCounts = await countsOrWithheld()
  return NextResponse.json({ recordingOpen: isKvConfigured(), publicCounts }, { status: 200, headers: NO_STORE })
}
