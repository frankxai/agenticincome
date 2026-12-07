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
