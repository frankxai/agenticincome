import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('public/.well-known/agent.json is valid JSON matching mcp.json and verified routes', () => {
  const agent = JSON.parse(read('public/.well-known/agent.json'))
  const mcp = JSON.parse(read('public/.well-known/mcp.json'))

  assert.equal(agent.schema, 'agent.discovery.v1')
  assert.equal(agent.name, 'Agentic Income')
  assert.equal(agent.mcp.endpoint, mcp.endpoint)
  assert.equal(agent.mcp.transport, mcp.transport)
  assert.equal(agent.discovery.agentsMd, 'https://www.agenticincome.ai/agents.md')
  assert.equal(agent.discovery.llmsTxt, 'https://www.agenticincome.ai/llms.txt')
  assert.equal(agent.boundaries.checkoutFailClosedWhenGated, true)
})

test('public/agents.md documents MCP discovery and fail-closed checkout boundaries', () => {
  const md = read('public/agents.md')
  assert.match(md, /https:\/\/www\.agenticincome\.ai\/api\/mcp/)
  assert.match(md, /https:\/\/www\.agenticincome\.ai\/\.well-known\/agent\.json/)
  assert.match(md, /fail-closed and gated/i)
  assert.doesNotMatch(md, /github\.com\/frankxai\/(agentic-ops|starlight-|agenticincome)/i)
  assert.doesNotMatch(md, /(sk-[a-z0-9]{10,}|ghp_[a-z0-9]{10,})/i)
})

test('llms.txt and JSON-LD offers match lib/offers.ts', () => {
  const offers = [...read('lib/offers.ts').matchAll(/title:\s*'([^']+)',\s*\n\s*shortTitle:\s*'[^']*',\s*\n\s*price:\s*'([^']+)'/g)]
    .map(([, title, price]) => ({ title, price }))
  assert.equal(offers.length, 8, 'expected eight offers in lib/offers.ts')
  const site = JSON.parse(read('ax/site.json'))
  const llms = read('public/llms.txt')
  const jsonld = JSON.parse(read('ax/jsonld.json'))

  assert.equal(site.pricing.plans.length, offers.length)
  for (const offer of offers) {
    const plan = site.pricing.plans.find((item) => item.name === offer.title)
    assert.ok(plan, `${offer.title} missing from ax/site.json`)
    const planPrice = plan.price === 0
      ? 'Free'
      : plan.price == null
        ? plan.priceNote
        : plan.period === 'month' ? `$${plan.price}/mo` : `$${plan.price}`
    assert.equal(planPrice, offer.price, `${offer.title} price must match lib/offers.ts`)
    assert.ok(llms.includes(offer.title), `${offer.title} missing from llms.txt`)
    assert.ok(llms.includes(offer.price), `${offer.price} missing from llms.txt`)
  }
  assert.doesNotMatch(llms, /Income Architecture Blueprint/)
  assert.match(llms, /Agentic Income Blueprint \$67 one-time \(The complete 7-file operating desk/)
  assert.equal(site.agent.serverCard, '/.well-known/mcp/server-card.json')
  assert.match(llms, /- MCP server card: https:\/\/www\.agenticincome\.ai\/\.well-known\/mcp\/server-card\.json/)

  const embeddedMatch = read('components/ax/ax-data.ts').match(/export const AX_JSONLD = (".*")/)
  assert.ok(embeddedMatch, 'AX_JSONLD export missing from components/ax/ax-data.ts')
  const embedded = JSON.parse(JSON.parse(embeddedMatch[1]))
  assert.deepEqual(
    embedded['@graph'].map((node) => node['@type']),
    ['SoftwareApplication', 'FAQPage'],
    'the offers page must not duplicate the layout Organization/WebSite JSON-LD',
  )

  const product = jsonld['@graph'].find((node) => node['@type'] === 'SoftwareApplication')
  assert.equal(product.offers.length, offers.length)
  const sprint = product.offers.find((offer) => offer.name === 'Revenue System Implementation Sprint')
  assert.ok(sprint && sprint.description.includes('Scoped proposal'))
  for (const offer of product.offers) {
    assert.equal(
      offer.availability,
      offer.name === 'Income Flywheel Starter Kit'
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      `${offer.name} availability must match the fail-closed checkout gate`,
    )
  }
})
