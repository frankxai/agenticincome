import { timingSafeEqual } from 'node:crypto'
import { analyticsClientKey, hasJsonContentType, isSameOriginRequest, readBoundedJson } from '@/lib/api-security'
import { overLimit, reviewMode } from '@/lib/site-review/gate'
import { readerFromEnv } from '@/lib/site-review/reader'
import type { Update } from '@/lib/site-review/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

const refuse = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } })

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** "example.com" and "https://example.com/start" are both fine; anything but a public https page is not. */
export function readAddress(input: unknown): URL | null {
  if (typeof input !== 'string' || input.length > 500 || !input.trim()) return null
  try {
    const typed = input.trim()
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`)
    if (url.protocol === 'http:') url.protocol = 'https:'
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.includes('.')) return null
    url.hash = ''
    return url
  } catch {
    return null
  }
}

/** The engine explains itself in terms of the command line. Say it in terms of this page. */
function explain(message: string) {
  if (/private or reserved|loopback/.test(message)) return 'That address is not on the public internet, so it cannot be reviewed.'
  if (/cannot resolve|has no address/.test(message)) return 'No site was found at that address. Check the spelling.'
  if (/answered (401|403|429)/.test(message)) return 'Your site turned our browser away. Many hosts block automated visitors. Run the free skill on your own computer instead.'
  if (/answered (\d+)/.test(message)) return `Your site answered with an error (${message.match(/answered (\d+)/)?.[1]}), so there was no page to review.`
  if (/certificate/.test(message)) return 'The security certificate of that site was not accepted, so the review stopped.'
  if (/redirects to|circle/.test(message)) return 'That address sends visitors to a different site. Enter the final address.'
  if (/did not finish in time|keeps reloading/.test(message)) return 'The page did not finish loading in time, so it could not be reviewed.'
  return 'The review stopped before it finished. Try once more, or run the free skill yourself.'
}

function streamed(work: (send: (update: Update) => void) => Promise<void>) {
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true
      const send = (update: Update) => { if (open) try { controller.enqueue(encoder.encode(`${JSON.stringify(update)}\n`)) } catch { open = false } }
      try { await work(send) } catch (err) {
        const message = err instanceof Error ? err.message : ''
        console.error('site-review stopped:', message.replace(/https?:\/\/\S+/g, '[address]').slice(0, 200))
        send({ type: 'error', text: explain(message) })
      }
      if (open) try { controller.close() } catch { /* the visitor left */ }
    },
  })
  return new Response(body, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } })
}

export async function POST(request: Request) {
  const mode = reviewMode()
  if (mode.kind === 'closed') return refuse(503, 'Reviews are not open on this site yet. You can run the free skill yourself.')
  if (mode.kind === 'worker') {
    if (!same(request.headers.get('authorization') ?? '', `Bearer ${mode.key}`)) return refuse(401, 'Not allowed.')
  } else if (!isSameOriginRequest(request)) return refuse(403, 'Start the review from the page.')
  if (!hasJsonContentType(request)) return refuse(415, 'Send JSON.')

  const parsed = await readBoundedJson(request)
  if (!parsed.ok) return refuse(400, 'The request could not be read.')
  const { url: typed, allowed } = (parsed.value ?? {}) as { url?: unknown; allowed?: unknown }
  const url = readAddress(typed)
  if (!url) return refuse(400, 'Enter the public address of a website, such as example.com.')
  if (allowed !== true) return refuse(400, 'Confirm that the site is yours, or that its owner asked you to check it.')

  if (mode.kind !== 'worker') {
    const visitor = analyticsClientKey(request) ?? 'unknown'
    try {
      const reason = await overLimit({ visitor, host: url.hostname.replace(/^www\./, '') })
      if (reason) return refuse(429, reason)
    } catch {
      // Without a working counter there is no limit, so there is no review.
      return refuse(503, 'Reviews are paused for a moment. Try again later, or run the free skill yourself.')
    }
  }

  if (mode.kind === 'front') {
    const answer = await fetch(new URL('/api/site-review', mode.url), {
      method: 'POST', cache: 'no-store', signal: request.signal,
      headers: { authorization: `Bearer ${mode.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ url: url.href, allowed: true }),
    }).catch(() => null)
    if (!answer?.ok || !answer.body) return refuse(503, 'Reviews are paused for a moment. Try again later, or run the free skill yourself.')
    return new Response(answer.body, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } })
  }

  return streamed(async (send) => {
    const { reviewSite } = await import('@/lib/site-review/run')
    const review = await reviewSite({ url: url.href, ask: readerFromEnv(), step: (text) => send({ type: 'step', text }) })
    send({ type: 'review', review })
  })
}
