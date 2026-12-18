import './support/alias.mjs'
import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, test } from 'node:test'

const {
  PUBLIC_THRESHOLD,
  getPublicCounts,
  parseCompletion,
  recordCompletion,
} = await import('../lib/challenge-completion.ts')
const { KvNotConfiguredError } = await import('../lib/demand-capture/store.ts')

const ENV = ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']
const savedEnv = Object.fromEntries(ENV.map((name) => [name, process.env[name]]))
const realFetch = globalThis.fetch

const HASH = 'a'.repeat(64)
const UUID = '0f8fad5b-d9cb-469f-a165-70867728950e'

/**
 * A tiny Upstash REST stand-in. It understands `get`, `incr`, `set` and this feature's single
 * EVAL, so the idempotency and counter behaviour is exercised end to end rather than mocked at
 * the function boundary.
 */
function fakeKv({ counters = {} } = {}) {
  process.env.KV_REST_API_URL = 'https://kv.test'
  process.env.KV_REST_API_TOKEN = 'token'
  const data = new Map()
  const counts = { ...counters }
  const calls = []

  globalThis.fetch = async (_url, init) => {
    const command = JSON.parse(init.body)
    const name = String(command[0]).toLowerCase()
    calls.push(name)
    let result = null

    if (name === 'eval') {
      const keyCount = Number(command[2])
      const keys = command.slice(3, 3 + keyCount)
      const argv = command.slice(3 + keyCount)
      const [idempotency, totalKey, decisionKey, metaKey] = keys
      if (data.has(idempotency)) {
        result = 0
      } else {
        data.set(idempotency, '1')
        counts[totalKey] = (counts[totalKey] ?? 0) + 1
        counts[decisionKey] = (counts[decisionKey] ?? 0) + 1
        data.set(metaKey, argv[0])
        result = 1
      }
    } else if (name === 'get') {
      result = counts[command[1]] ?? null
    } else if (name === 'incr') {
      counts[command[1]] = (counts[command[1]] ?? 0) + 1
      result = counts[command[1]]
    } else if (name === 'set') {
      data.set(command[1], command[2])
      result = 'OK'
    }

    return new Response(JSON.stringify({ result }), { status: 200 })
  }

  return { data, counts, calls }
}

beforeEach(() => {
  for (const name of ENV) delete process.env[name]
})
afterEach(() => {
  globalThis.fetch = realFetch
  for (const name of ENV) {
    if (savedEnv[name] === undefined) delete process.env[name]
    else process.env[name] = savedEnv[name]
  }
})

describe('parseCompletion', () => {
  test('accepts a minimal body', () => {
    const parsed = parseCompletion({ decision: 'implement', consent: true })
    assert.equal(parsed.ok, true)
    assert.deepEqual(parsed.value, { decision: 'implement' })
  })

  test('accepts each decision', () => {
    for (const decision of ['implement', 'revise', 'stop']) {
      const parsed = parseCompletion({ decision, consent: true })
      assert.equal(parsed.ok, true)
      assert.equal(parsed.value.decision, decision)
    }
  })

  test('accepts the optional hash, band and both client id shapes', () => {
    const withUuid = parseCompletion({
      decision: 'revise',
      consent: true,
      manifestHash: HASH,
      wouldPayBand: '100-299',
      clientId: UUID,
    })
    assert.equal(withUuid.ok, true)
    assert.equal(withUuid.value.manifestHash, HASH)
    assert.equal(withUuid.value.wouldPayBand, '100-299')
    assert.equal(withUuid.value.clientId, UUID)

    const opaque = 'A1b2C3d4E5f6G7h8'
    assert.equal(parseCompletion({ decision: 'stop', consent: true, clientId: opaque }).ok, true)
  })

  test('rejects a decision that is not one of the three', () => {
    for (const decision of ['ship', '', undefined, 1]) {
      const parsed = parseCompletion({ decision, consent: true })
      assert.equal(parsed.ok, false)
      assert.match(parsed.error, /Decision must be/)
    }
  })

  test('rejects a malformed manifest hash', () => {
    for (const manifestHash of ['abc', 'A'.repeat(64), 'g'.repeat(64), `${'a'.repeat(63)}b0`]) {
      const parsed = parseCompletion({ decision: 'implement', consent: true, manifestHash })
      assert.equal(parsed.ok, false)
      assert.match(parsed.error, /Manifest hash/)
    }
  })

  test('rejects an unknown price band', () => {
    const parsed = parseCompletion({ decision: 'implement', consent: true, wouldPayBand: 'cheap' })
    assert.equal(parsed.ok, false)
    assert.match(parsed.error, /Price band/)
  })

  test('requires consent to be exactly true', () => {
    for (const consent of [undefined, false, 'true', 1]) {
      const parsed = parseCompletion({ decision: 'implement', consent })
      assert.equal(parsed.ok, false)
      assert.match(parsed.error, /Consent/)
    }
  })

  test('rejects a malformed client id', () => {
    for (const clientId of ['short', 'has spaces in it actually', 'x'.repeat(65), 'ab!'.repeat(8)]) {
      const parsed = parseCompletion({ decision: 'implement', consent: true, clientId })
      assert.equal(parsed.ok, false)
      assert.match(parsed.error, /Client id/)
    }
  })

  test('rejects a non-object body', () => {
    for (const body of [null, [], 'nope', 4]) {
      assert.equal(parseCompletion(body).ok, false)
    }
  })
})

describe('recordCompletion', () => {
  test('records the first submit and refuses to double count a duplicate', async () => {
    const { counts, data } = fakeKv()
    const value = { decision: 'implement', clientId: UUID, manifestHash: HASH, wouldPayBand: '25-99' }

    assert.deepEqual(await recordCompletion(value, '2026-12-06T00:00:00.000Z'), {
      recorded: true,
      duplicate: false,
    })
    assert.deepEqual(await recordCompletion(value, '2026-12-06T00:01:00.000Z'), {
      recorded: false,
      duplicate: true,
    })

    assert.equal(counts['challenge:completions:total'], 1)
    assert.equal(counts['challenge:completions:implement'], 1)

    const meta = JSON.parse(data.get(`challenge:completion:meta:${UUID}`))
    assert.deepEqual(meta, {
      decision: 'implement',
      manifestHash: HASH,
      wouldPayBand: '25-99',
      createdAt: '2026-12-06T00:00:00.000Z',
    })
    // No personal data beyond the client id the browser supplied.
    assert.equal('email' in meta, false)
    assert.equal('ip' in meta, false)
    assert.equal('userAgent' in meta, false)
  })

  test('the same client id with a different decision is a separate record', async () => {
    const { counts } = fakeKv()
    await recordCompletion({ decision: 'implement', clientId: UUID })
    await recordCompletion({ decision: 'revise', clientId: UUID })
    assert.equal(counts['challenge:completions:total'], 2)
    assert.equal(counts['challenge:completions:implement'], 1)
    assert.equal(counts['challenge:completions:revise'], 1)
  })

  test('a missing client id still records, with a generated key', async () => {
    const { counts } = fakeKv()
    const result = await recordCompletion({ decision: 'stop' })
    assert.equal(result.recorded, true)
    assert.equal(counts['challenge:completions:stop'], 1)
  })

  test('throws KvNotConfiguredError rather than faking a write', async () => {
    await assert.rejects(recordCompletion({ decision: 'implement' }), (error) => {
      assert.equal(error instanceof KvNotConfiguredError, true)
      return true
    })
  })
})

describe('getPublicCounts', () => {
  test('withholds counts when no store is configured', async () => {
    assert.deepEqual(await getPublicCounts(), { total: null, byDecision: null })
  })

  test('withholds a total below the threshold', async () => {
    fakeKv({ counters: { 'challenge:completions:total': PUBLIC_THRESHOLD - 1 } })
    assert.deepEqual(await getPublicCounts(), { total: null, byDecision: null })
  })

  test('publishes real numbers at the threshold', async () => {
    fakeKv({
      counters: {
        'challenge:completions:total': PUBLIC_THRESHOLD,
        'challenge:completions:implement': 3,
        'challenge:completions:revise': 1,
        'challenge:completions:stop': 1,
      },
    })
    assert.deepEqual(await getPublicCounts(), {
      total: PUBLIC_THRESHOLD,
      byDecision: { implement: 3, revise: 1, stop: 1 },
    })
  })

  test('reads only real counters, never an estimate', async () => {
    fakeKv({
      counters: {
        'challenge:completions:total': 12,
        'challenge:completions:implement': 9,
        'challenge:completions:revise': 0,
        'challenge:completions:stop': 3,
      },
    })
    assert.deepEqual(await getPublicCounts(), {
      total: 12,
      byDecision: { implement: 9, revise: 0, stop: 3 },
    })
  })
})
