import { createHash } from 'node:crypto'

/**
 * Who may start a review, and where it runs.
 *
 * A review opens a stranger's page in a browser that has no sandbox of its own on a serverless host.
 * On the live site it therefore runs in a second deployment of this repository that holds no payment,
 * mail or database keys (SITE_REVIEW_ROLE=worker). The live site only counts, forwards and streams.
 * Preview and local runs do the work in place. Anything half set up counts as closed.
 */
export type Mode =
  | { kind: 'worker'; key: string }
  | { kind: 'front'; url: string; key: string }
  | { kind: 'here' }
  | { kind: 'closed' }

type Env = Record<string, string | undefined>

const value = (env: Env, name: string) => env[name]?.trim() || null

function kvFrom(env: Env) {
  for (const [u, t] of [['KV_REST_API_URL', 'KV_REST_API_TOKEN'], ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']]) {
    const url = value(env, u), token = value(env, t)
    if (url && token) return { url, token }
  }
  return null
}

/** Keys that must not sit next to a browser that opens strangers' pages. */
const SECRET_START = /^(POLAR|STRIPE|RESEND|KV|UPSTASH|SUBSCRIBE|DATABASE|POSTGRES|AFFILIATE)_/
const SECRET_END = /_(ACCESS_TOKEN|WEBHOOK_SECRET)$/

export function reviewMode(env: Env = process.env): Mode {
  const key = value(env, 'SITE_REVIEW_WORKER_KEY')
  if (value(env, 'SITE_REVIEW_ROLE') === 'worker') {
    const exposed = Object.keys(env).some((name) => (SECRET_START.test(name) || SECRET_END.test(name)) && env[name])
    // Measuring alone misses most of what costs customers, so the public service opens only with the reading step.
    const reads = value(env, 'SITE_REVIEW_AI_KEY') && value(env, 'SITE_REVIEW_AI_MODEL')
    return key && key.length >= 32 && !exposed && reads ? { kind: 'worker', key } : { kind: 'closed' }
  }
  if (env.VERCEL_ENV !== 'production') return { kind: 'here' }
  const url = value(env, 'SITE_REVIEW_WORKER_URL')
  return url?.startsWith('https://') && key && key.length >= 32 && kvFrom(env) ? { kind: 'front', url, key } : { kind: 'closed' }
}

export const LIMITS = { visitor: 3, site: 4, all: 60 }
const DAY = 86_400
const memory = new Map<string, number>()
export const forgetCountsForTests = () => memory.clear()

const hash = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 24)

async function add(names: string[], env: Env, fetcher: typeof fetch): Promise<number[]> {
  const kv = kvFrom(env)
  if (!kv) {
    return names.map((name) => { const n = (memory.get(name) ?? 0) + 1; memory.set(name, n); return n })
  }
  const response = await fetcher(`${kv.url}/pipeline`, {
    method: 'POST', cache: 'no-store',
    headers: { authorization: `Bearer ${kv.token}`, 'content-type': 'application/json' },
    body: JSON.stringify(names.flatMap((name) => [['INCR', name], ['EXPIRE', name, DAY]])),
    signal: AbortSignal.timeout(5000),
  })
  const reply = (await response.json()) as { result?: unknown }[]
  const counts = names.map((_, i) => Number(reply[i * 2]?.result))
  if (!response.ok || counts.some((n) => !Number.isInteger(n) || n < 1)) throw new Error('the counter did not answer')
  return counts
}

/** Counts this request for a day. Returns why it is refused, or null. */
export async function overLimit({ visitor, host, env = process.env, fetcher = fetch, now = new Date() }: { visitor: string; host: string; env?: Env; fetcher?: typeof fetch; now?: Date }) {
  const day = now.toISOString().slice(0, 10)
  const [byVisitor, bySite, byAll] = await add([`site-review:${day}:v:${hash(day + visitor)}`, `site-review:${day}:s:${hash(host)}`, `site-review:${day}:all`], env, fetcher)
  if (byVisitor > LIMITS.visitor) return `You have used today's ${LIMITS.visitor} reviews. Come back tomorrow, or run the free skill yourself.`
  if (bySite > LIMITS.site) return 'This site was reviewed several times today. Try again tomorrow, or run the free skill yourself.'
  if (byAll > LIMITS.all) return "Today's free reviews are used up. Come back tomorrow, or run the free skill yourself."
  return null
}
