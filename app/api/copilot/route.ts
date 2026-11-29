/**
 * Site copilot for agenticincome.ai: one POST route, one model, fail-closed.
 *
 * Calls Cloudflare Workers AI REST directly (glm-4.7-flash) so inference bills
 * to the estate's Workers AI startup credit (Frank's 29-30 Nov 2026 burn
 * directive). Fail-closed: without both CF_AI_TOKEN and CF_ACCOUNT_ID the
 * route answers 503 copilot_unconfigured and never calls upstream. No secrets
 * in code, logs or error strings.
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

type CopilotBody = { messages?: unknown }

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

export async function POST(request: Request): Promise<Response> {
  const token = process.env.CF_AI_TOKEN
  const accountId = process.env.CF_ACCOUNT_ID
  if (!token || !accountId) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'copilot_unconfigured' }, 503)
  }

  let body: CopilotBody
  try {
    body = (await request.json()) as CopilotBody
  } catch {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_json' }, 400)
  }
  const messages = parseMessages(body)
  if (!messages) {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'invalid_messages' }, 400)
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
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    )
  } catch {
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_unreachable' }, 502)
  }

  if (!upstream.ok) {
    // Status only: never echo upstream bodies, which can quote request data.
    return json({ schemaVersion: 'agenticincome.copilot.v1', error: 'upstream_error' }, 502)
  }

  let reply: string | null = null
  try {
    const parsed = (await upstream.json()) as {
      success?: boolean
      result?: { response?: unknown }
    }
    if (parsed?.success && typeof parsed.result?.response === 'string') {
      reply = parsed.result.response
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
