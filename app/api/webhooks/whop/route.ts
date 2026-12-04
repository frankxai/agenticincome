import { NextResponse } from 'next/server'
import { verifyWhopWebhookSignature } from '@/lib/whop'

/**
 * Fail-closed Whop webhook receiver.
 * Verifies Standard Webhooks HMAC-SHA256 signature against WHOP_WEBHOOK_SECRET
 * before parsing or acknowledging any event. Never mints entitlements on an
 * unverified or unconfigured request.
 */
export async function POST(req: Request) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim() ?? ''
  if (!secret) {
    return NextResponse.json({ ok: false, reason: 'webhook_unconfigured' }, { status: 503 })
  }

  const rawBody = await req.text()
  const verified = verifyWhopWebhookSignature(rawBody, req.headers, secret)
  if (!verified.ok) {
    return NextResponse.json({ ok: false, reason: verified.reason }, { status: 401 })
  }

  let payload: Record<string, unknown>
  try {
    const parsed = JSON.parse(rawBody) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, reason: 'invalid_json' }, { status: 400 })
    }
    payload = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, reason: 'invalid_json' }, { status: 400 })
  }

  const eventType = typeof payload.type === 'string'
    ? payload.type
    : typeof payload.action === 'string'
      ? payload.action
      : 'unknown'

  return NextResponse.json({
    ok: true,
    verified: true,
    webhookId: verified.id,
    eventType,
  })
}
