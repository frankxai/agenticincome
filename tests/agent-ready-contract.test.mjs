import './support/alias.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test, { afterEach } from 'node:test'

const {
  buildLlmsTxt,
  buildManifest,
  handleJsonRpc,
  htmlToMarkdown,
  resolveAgentTarget,
} = await import('../lib/agent-ready/index.ts')
const { default: config } = await import('../lib/agent-ready/config.ts')
const route = await import('../app/agent-md/[[...slug]]/route.ts')
const { acceptsMarkdown } = await import('../middleware.ts')

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

const params = (slug) => ({ params: Promise.resolve({ slug }) })

test('manifest tools match the 17 registered MCP tools', () => {
  const source = readFileSync(new URL('../app/api/mcp/[transport]/route.ts', import.meta.url), 'utf8')
  const registered = [...source.matchAll(/registerTool\(\s*'([a-z0-9_]+)'/g)].map((m) => m[1])
  const manifest = buildManifest(config)
  assert.equal(registered.length, 17)
  assert.deepEqual(manifest.mcp.tools.map((t) => t.name), registered)
})

test('manifest follows the real catalog and routes', () => {
  const manifest = buildManifest(config)
  assert.equal(manifest.lastVerified, '2026-12-19')
  assert.equal(manifest.api.llms, 'https://www.agenticincome.ai/llms.txt')
  assert.equal(manifest.api.sitemap, 'https://www.agenticincome.ai/sitemap.xml')
  assert.equal('aiPlugin' in manifest.api, false)
  assert.equal('health' in manifest.api, false)
  assert.equal(manifest.inference.model, 'none')
  assert.equal(manifest.offers.find((o) => o.id === 'blueprint')?.url, 'https://www.agenticincome.ai/offers/blueprint')
  assert.doesNotMatch(JSON.stringify(manifest) + buildLlmsTxt(config), /UNGATED|disclosure that fails/i)
})

test('agent markdown targets stay on the request origin', () => {
  assert.equal(resolveAgentTarget('https://www.agenticincome.ai', ['offers', 'blueprint'], '?x=1')?.href, 'https://www.agenticincome.ai/offers/blueprint?x=1')
  for (const bad of [['/evil.com'], ['//evil.com'], ['\\evil.com'], ['..', 'admin'], ['a/b'], [''], ['a\u0000b']]) {
    assert.equal(resolveAgentTarget('https://www.agenticincome.ai', bad), null, JSON.stringify(bad))
  }
})

test('markdown negotiation respects quality and only applies to page paths', () => {
  assert.equal(acceptsMarkdown('text/markdown'), true)
  assert.equal(acceptsMarkdown('text/html,text/markdown;q=0.9'), false)
  assert.equal(acceptsMarkdown('text/markdown;q=0.9,text/html;q=0.5'), true)
  assert.equal(acceptsMarkdown('*/*'), false)
})

test('agent-md refuses traversal without calling fetch', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return new Response('<html></html>', { status: 200 })
  }
  const res = await route.GET(
    new Request('https://www.agenticincome.ai/agent-md/%2Fevil.com/payload'),
    params(['/evil.com', 'payload']),
  )
  assert.equal(res.status, 400)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal(calls, 0)
})

test('agent-md fetches same-origin HTML manually and returns public markdown', async () => {
  let seen
  globalThis.fetch = async (input, init) => {
    seen = { url: String(input), init }
    return new Response(
      '<html><head><title>Blueprint</title></head><body><h1>Blueprint</h1><p>This page explains the mechanism in enough words to clear the length guard.</p><pre><code>const a = 1;\nif (a &lt; 2) {}\n</code></pre><p><a href="next">Next</a> <img src="/x.png" alt="X"></p></body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    )
  }
  const res = await route.GET(
    new Request('https://www.agenticincome.ai/agent-md/offers/blueprint?ref=agent', { headers: { accept: 'text/markdown' } }),
    params(['offers', 'blueprint']),
  )
  const body = await res.text()
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /text\/markdown/)
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  assert.equal(res.headers.get('cache-control'), 'public, max-age=300')
  assert.equal(seen.url, 'https://www.agenticincome.ai/offers/blueprint?ref=agent')
  assert.equal(seen.init.redirect, 'manual')
  assert.match(body, /```\nconst a = 1;\nif \(a &lt; 2\) \{\}\n```/)
  assert.match(body, /\[Next\]\(https:\/\/www\.agenticincome\.ai\/offers\/next\)/)
  assert.match(body, /!\[X\]\(https:\/\/www\.agenticincome\.ai\/x\.png\)/)
})

test('agent-md passes redirects, non-HTML responses and upstream failures through', async () => {
  globalThis.fetch = async () => new Response(null, { status: 302, headers: { location: 'https://example.com/go' } })
  let res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/offers'), params(['offers']))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://example.com/go')
  assert.equal(res.headers.get('cache-control'), 'no-store')

  globalThis.fetch = async () => new Response('{"ok":true}', { status: 200, headers: { 'content-type': 'application/json', 'content-disposition': 'attachment; filename="x.json"' } })
  res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/data.json'), params(['data.json']))
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') ?? '', /application\/json/)
  assert.match(res.headers.get('content-disposition') ?? '', /attachment/)
  assert.equal(await res.text(), '{"ok":true}')

  globalThis.fetch = async () => new Response('<html>busy</html>', { status: 503 })
  res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/offers'), params(['offers']))
  assert.equal(res.status, 503)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.match(await res.text(), /Upstream error/)
})

test('agent-md returns without awaiting a hanging body cancel', async () => {
  globalThis.fetch = async () => ({
    status: 404,
    ok: false,
    headers: new Headers({ 'content-type': 'text/html' }),
    body: { cancel: () => new Promise(() => {}) },
  })
  const res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/missing'), params(['missing']))
  assert.equal(res.status, 404)
})

test('agent-md refuses internal namespaces before fetching', async () => {
  let calls = 0
  globalThis.fetch = async () => { calls += 1; return new Response('<html></html>', { status: 200 }) }
  for (const slug of [['agent-md', 'x'], ['api', 'mcp'], ['atlas'], ['checkout', 'success']]) {
    const res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/x'), params(slug))
    assert.equal(res.status, 404, slug.join('/'))
  }
  assert.equal(calls, 0)
})

test('fragment links resolve to the canonical page URL', () => {
  const md = htmlToMarkdown('<p><a href="#waitlist">Waitlist</a></p>', { url: 'https://www.agenticincome.ai/offers/blueprint' })
  assert.match(md, /\[Waitlist\]\(https:\/\/www\.agenticincome\.ai\/offers\/blueprint#waitlist\)/)
})

test('agent-md 404 keeps discovery links and noindex', async () => {
  globalThis.fetch = async () => new Response('<html>missing</html>', { status: 404 })
  const res = await route.GET(new Request('https://www.agenticincome.ai/agent-md/missing'), params(['missing']))
  const body = await res.text()
  assert.equal(res.status, 404)
  assert.match(res.headers.get('content-type') ?? '', /text\/markdown/)
  assert.match(res.headers.get('cache-control') ?? '', /private/)
  assert.match(res.headers.get('x-robots-tag') ?? '', /noindex/)
  assert.match(body, /Sitemap/)
  assert.match(body, /llms\.txt/)
})

test('markdown helper keeps links, images and fenced code', () => {
  const md = htmlToMarkdown('<h1>T</h1><p><a href="/offers">Offers</a></p><p><img src="a.png" alt="A"></p><pre><code>line1\nline2</code></pre>', { title: 'Page', url: 'https://www.agenticincome.ai/x' })
  assert.match(md, /# Page/)
  assert.match(md, /\[Offers\]\(https:\/\/www\.agenticincome\.ai\/offers\)/)
  assert.match(md, /!\[A\]\(https:\/\/www\.agenticincome\.ai\/a\.png\)/)
  assert.match(md, /```\nline1\nline2\n```/)
})

test('MCP JSON-RPC uses the configured tool catalog', () => {
  const manifest = buildManifest(config)
  const listed = handleJsonRpc(config, { jsonrpc: '2.0', id: 1, method: 'tools/list' })[0]
  assert.deepEqual(listed.result.tools.map((t) => t.name), manifest.mcp.tools.map((t) => t.name))
})

