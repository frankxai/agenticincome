import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const readJson = (path) => JSON.parse(read(path))

const catalog = readJson('public/.well-known/ai-catalog.json')
const agent = readJson('public/.well-known/agent.json')
const mcp = readJson('public/.well-known/mcp.json')
const openapi = readJson('public/economics.openapi.json')
const agentsMd = read('public/agents.md')

const ORIGIN = 'https://www.agenticincome.ai'
const catalogUrl = `${ORIGIN}/.well-known/ai-catalog.json`

// Maps every advertised path to the local file or route that serves it.
// A new catalog entry without a real surface fails this test.
const servedBy = {
  '/': 'app/page.tsx',
  '/offers': 'app/offers/page.tsx',
  '/.well-known/agent.json': 'public/.well-known/agent.json',
  '/.well-known/mcp.json': 'public/.well-known/mcp.json',
  '/.well-known/mcp/server-card.json': 'public/.well-known/mcp/server-card.json',
  '/api/mcp': 'app/api/mcp/route.ts',
  '/economics.openapi.json': 'public/economics.openapi.json',
  '/agents.md': 'public/agents.md',
  '/llms.txt': 'public/llms.txt',
  '/llms-full.txt': 'public/llms-full.txt',
  '/api/gates': 'app/api/gates/route.ts',
  '/sitemap.xml': 'app/sitemap.ts',
  '/robots.txt': 'app/robots.ts',
}

test('.well-known/ai-catalog.json follows the estate catalog contract', () => {
  assert.equal(catalog.schema, 'https://agentready.org/spec/ai-catalog/v1')
  assert.equal(catalog.name, 'Agentic Income')
  assert.equal(catalog.canonical, ORIGIN)
  assert.ok(Array.isArray(catalog.resources) && catalog.resources.length >= 8)
  assert.equal(catalog.policies.robots, `${ORIGIN}/robots.txt`)
  assert.equal(catalog.policies.training, 'allow')
})

test('every catalog resource points at a real local surface', () => {
  for (const resource of catalog.resources) {
    assert.ok(resource.type, `resource ${resource.href} missing type`)
    assert.ok(resource.rel, `resource ${resource.href} missing rel`)
    assert.ok(resource.title, `resource ${resource.href} missing title`)
    assert.ok(resource.description, `resource ${resource.href} missing description`)
    assert.ok(resource.href.startsWith(`${ORIGIN}/`), `resource ${resource.href} is not on the canonical host`)
    const path = resource.href.slice(ORIGIN.length)
    assert.ok(path === '/' || servedBy[path], `catalog advertises an unknown path: ${resource.href}`)
    assert.ok(
      existsSync(new URL(servedBy[path], root)),
      `catalog path ${path} has no file or route at ${servedBy[path]}`,
    )
  }
})

test('catalog links to the live MCP, OpenAPI and discovery surfaces consistently', () => {
  const byRel = Object.fromEntries(catalog.resources.filter((r) => r.rel !== 'structured-data').map((r) => [r.rel, r]))

  assert.equal(byRel['agent-discovery'].href, `${ORIGIN}/.well-known/agent.json`)
  assert.equal(byRel['mcp-manifest'].href, `${ORIGIN}/.well-known/mcp.json`)
  assert.equal(byRel['mcp-server-card'].href, `${ORIGIN}/.well-known/mcp/server-card.json`)
  assert.equal(byRel.mcp.href, mcp.endpoint)
  assert.equal(byRel.mcp.href, agent.mcp.endpoint)
  assert.equal(byRel['service-desc'].href, `${ORIGIN}/economics.openapi.json`)
  assert.equal(byRel['agents-md'].href, `${ORIGIN}/agents.md`)
  assert.equal(byRel['llms-txt'].href, `${ORIGIN}/llms.txt`)
  assert.equal(byRel['llms-full-txt'].href, `${ORIGIN}/llms-full.txt`)
  assert.equal(byRel['gate-catalog'].href, `${ORIGIN}/api/gates`)
  assert.equal(byRel.sitemap.href, `${ORIGIN}/sitemap.xml`)

  const advertisedPaths = Object.keys(openapi.paths ?? {})
  assert.ok(
    advertisedPaths.includes('/api/v1/economics'),
    'economics.openapi.json no longer documents /api/v1/economics; update the catalog description',
  )
  assert.ok(
    agentsMd.includes(catalogUrl),
    'agents.md must advertise the ai-catalog URL an agent can fetch',
  )
})

test('agent.json advertises the ai catalog and keeps the live 17-tool count', () => {
  assert.equal(agent.discovery.aiCatalog, catalogUrl)
  assert.equal(mcp.tools.length, 17)
  assert.match(agent.description, /17-tool MCP server/)
})
