/**
 * Site copilot for agenticincome.ai: one POST route, one model, fail-closed.
 *
 * Calls Cloudflare Workers AI REST directly (glm-4.7-flash) so inference bills
 * to the estate's Workers AI startup credit. Ruling for the environment and
 * spending change: Frank's god-mode directive of 29-30 Nov 2026 ("ai
 * functionalities in production" on the .ai domains) and the credit burn plan
 * in frankxai/agentic-ops-hub issue #557; the route refuses to spend without
 * the operator's env.
 *
 * Admission control: a per-isolate sliding window per client IP
 * (RATE_LIMIT_REQUESTS per RATE_LIMIT_WINDOW_MS) bounds what any anonymous
 * caller can spend from the token. It is a ratchet, not a vault: a
 * distributed abuser needs the operator's Turnstile or WAF rule, recorded as
 * the known limitation in the PR.
 *
 * Fail-closed: without both CF_AI_TOKEN and CF_ACCOUNT_ID the route answers
 * 503 copilot_unconfigured and never calls upstream. No secrets in code,
 * logs or error strings.
 *
 * Body: {"messages":[{"role":"user"|"assistant","content":string}]}
 * Response: {"schemaVersion":"agenticincome.copilot.v1","reply":string}
 */

export const dynamic = 'force-dynamic'

const MODEL = '@cf/zai-org/glm-4.7-flash'
const MAX_MESSAGES = 12
const MAX_CONTENT_CHARS = 4000
const MAX_OUTPUT_TOKENS = 700
const UPSTREAM_TIMEOUT_MS = 25_000
const RATE_LIMIT_REQUESTS = 10
const RATE_LIMIT_WINDOW_MS = 60_000
/** Cross-caller ceiling: rotating x-forwarded-for cannot bypass this one. */
const GLOBAL_RATE_LIMIT_REQUESTS = 120

const SYSTEM_PROMPT = [
  'You are the Agentic Income site copilot. Agentic Income builds trustworthy AI revenue engines:',
  'implementation systems, open playbooks, agent skills and practical products for people building',
  'income with AI agents. The Income Architecture Blueprint is a real $67 product.',
  'Answer questions about these systems and point people to the Blueprint, /start or the waitlist.',
  'Voice: direct, concrete, quietly confident. Short paragraphs. No hype words.',
  'Never promise income results, and never invent prices, numbers, timelines or testimonials.',
  'If you are not sure, say so and point to /start.',
  'You are openly an AI. Never claim to be human.',
].join(' ')

type ChatMessage = { role: 'user' | 'assistant'; content: string }

type CopilotBody = { messages?: unknown; stream?: unknown }

function parseMessages(body: CopilotBody): ChatMessage[] | null {
  if (!Array.isArray(body.messages) || body.messages.length === 0) return null
  if (body.messages.length > MAX_MESSAGES) return null
  const out: ChatMessage[] = []
  for (const raw of body.messages) {
    if (typeof raw !== 'object' || raw === null) return null
    const { role, content } = raw as Record<string, unknown>
    if (role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string' || content.length === 0 || content.length > MAX_CONTENT_CHARS) return null
    out.push({ role, content })
  }
  if (out[out.length - 1].role !== 'user') return null
  return out
}

function json(payload: Record<string, unknown>, status: number) {
  return Response.json(payload, { status, headers: { 'cache-control': 'no-store, max-age=0' } })
}

/**
 * Per-isolate sliding window per IP. Bounds casual and scripted spend per
 * isolate; not a global guarantee (the PR records that). Keyed only by the
 * forwarded IP string, which is never logged or echoed.
 */
const rateBuckets = new Map<string, number[]>()
const globalHits: number[] = []

function rateLimited(ip: string, now = Date.now()): boolean {
  // Panel review P1 2026-11-30: x-forwarded-for is client-suppliable in the
  // general case, so the per-IP window alone is bypassable by header rotation,
  // and header-less callers share the 'unknown' bucket collectively. The
  // global window below bounds spend no matter what the header says; on Vercel
  // the platform overwrites x-forwarded-for, so the per-IP window still does
  // its job for ordinary traffic.
  const g = globalHits.filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
  if (g.length >= GLOBAL_RATE_LIMIT_REQUESTS) {
    globalHits.length = 0
    globalHits.push(...g)
    return true
  }
  const hits = rateBuckets.get(ip)?.filter((t) => now - t < RATE_LIMIT_WINDOW_MS) ?? []
  if (hits.length >= RATE_LIMIT_REQUESTS) {
    rateBuckets.set(ip, hits)
    return true
  }
  hits.push(now)
  rateBuckets.set(ip, hits)
  g.push(now)
  globalHits.length = 0
  globalHits.push(...g)
  if (rateBuckets.size > 10_000) {
    const oldest = rateBuckets.keys().next().value
    if (oldest !== undefined) rateBuckets.delete(oldest)
  }
  return false
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  return (forwarded ? forwarded.split(',')[0].trim() : null) ?? 'unknown'
}

export async function POST(request: Request): Promise<Response> {
  if (rateLimited(clientIp(request))) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'rate_limited' }, 429)
  }
  const token = process.env.CF_AI_TOKEN
  const accountId = process.env.CF_ACCOUNT_ID
  if (!token || !accountId) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'copilot_unconfigured' }, 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_json' }, 400)
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_json' }, 400)
  }
  const messages = parseMessages(body as CopilotBody)
  if (!messages) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_messages' }, 400)
  }
  const wantsStream = (body as CopilotBody).stream === true
  if ((body as CopilotBody).stream !== undefined && !wantsStream) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_stream' }, 400)
  }

  let upstream: Response
  try {
    upstream = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${MODEL}`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          max_tokens: MAX_OUTPUT_TOKENS,
          ...(wantsStream ? { stream: true } : {}),
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    )
  } catch {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_unreachable' }, 502)
  }

  if (wantsStream && upstream.ok && upstream.body) {
    // Only a genuine SSE upstream enters the streaming path (codex round 3:
    // check the content type, not just the status).
    if (!(upstream.headers.get('content-type') ?? '').includes('text/event-stream')) {
      return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_unparsable' }, 502)
    }
    // Streamed replies type out live. Measured 2026-11-30: the REST call answers
    // text/event-stream with OpenAI-style choices[0].delta.content chunks. Only
    // the delta text is forwarded; reasoning deltas, ids and usage stay
    // server-side. Nothing about the request or upstream is echoed.
    const decoder = new TextDecoder()
    let buffer = ''
    const text = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true })
        let nl: number
        while ((nl = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, nl)
          buffer = buffer.slice(nl + 1)
          if (!line.startsWith('data:')) continue
          try {
            const parsed = JSON.parse(line.slice(5).trim()) as {
              choices?: Array<{ delta?: { content?: unknown } }>
            }
            const piece = parsed.choices?.[0]?.delta?.content
            if (typeof piece === 'string' && piece.length > 0) {
              controller.enqueue(new TextEncoder().encode(piece))
            }
          } catch {
            // A malformed SSE line ends the stream; the client keeps what it got.
          }
        }
      },
    })
    return new Response(upstream.body.pipeThrough(text), {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store, max-age=0',
        'x-content-type-options': 'nosniff',
      },
    })
  }

  if (!upstream.ok) {
    // Status only: never echo upstream bodies, which can quote request data.
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_error' }, 502)
  }

  let reply: string | null = null
  try {
    // The REST shape, measured live 2026-11-29 against this account:
    // result.choices[0].message.content (GLM-4.7-flash also carries
    // reasoning/reasoning_content beside it). The AI-binding shape
    // (result.response) is kept as a fallback so the parser survives either.
    const parsed = (await upstream.json()) as {
      success?: boolean
      result?: { response?: unknown; choices?: Array<{ message?: { content?: unknown } }> }
    }
    if (parsed?.success) {
      const choiceContent = parsed.result?.choices?.[0]?.message?.content
      if (typeof choiceContent === 'string' && choiceContent.length > 0) {
        reply = choiceContent
      } else if (typeof parsed.result?.response === 'string') {
        reply = parsed.result.response
      }
    }
  } catch {
    reply = null
  }
  if (!reply) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_unparsable' }, 502)
  }
  return json({ schemaVersion: 'agenticincome.copilot.v1', reply }, 200)
}

export function GET(): Response {
  return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'post_only' }, 405)
}
