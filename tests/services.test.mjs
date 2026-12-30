import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { getOffer } from '../lib/offers.ts'
import { buildProposal, EMPTY_REQUEST, missing, price, proposalMailto, proposalText } from '../lib/proposal.ts'
import { priceOf, SERVICES } from '../lib/services.ts'
import { site } from '../lib/site.ts'

const read = (path) => readFileSync(path, 'utf8')
const page = read('app/services/page.tsx')
const everything = { services: ['partner', 'agents', 'page', 'review'], name: 'Example  Tours', goal: 'A booking page', site: 'example.com', start: 'Within a month' }

test('the page sprint costs the same here as on its own page', () => {
  assert.equal(priceOf(SERVICES.find(({ id }) => id === 'page')), getOffer('implementation-sprint').price)
})

test('prices are never typed into the page or the form', () => {
  for (const source of [page, read('app/services/ProposalForm.tsx')]) assert.doesNotMatch(source, /[$€]\s?\d/)
})

test('one-time and monthly prices are added up separately', () => {
  assert.deepEqual(price({ ...EMPTY_REQUEST, services: ['page', 'agents', 'partner'] }), { once: 12500, monthly: 3000 })
  assert.deepEqual(buildProposal({ ...EMPTY_REQUEST, services: ['page', 'partner'] }).total, ['One-off, from €4,500', 'Monthly partner, from €3,000 a month'])
  assert.deepEqual(buildProposal({ ...EMPTY_REQUEST, services: ['partner'] }).total, ['Monthly partner, from €3,000 a month'])
  assert.deepEqual(buildProposal({ ...EMPTY_REQUEST, services: [] }).total, [])
})

test('the proposal lists work in order, with a finish line for each part', () => {
  const { title, parts } = buildProposal(everything)
  assert.equal(title, 'Proposal for Example Tours')
  assert.deepEqual(parts.map(({ id }) => id), ['review', 'page', 'agents', 'partner'])
  for (const part of parts) assert.ok(part.gets.length && part.needs.length && part.done.length, part.id)
  const text = proposalText(everything)
  for (const part of parts) for (const line of [...part.gets, ...part.needs, ...part.done]) assert.ok(text.includes(line), line)
  assert.match(text, /excluding VAT/)
  assert.match(text, /commits you to nothing/)
})

test('a request without a service or a goal is not ready', () => {
  assert.deepEqual(missing({ ...EMPTY_REQUEST, services: [] }), ['services', 'goal'])
  assert.deepEqual(missing(everything), [])
})

test('the mail link stays short with the longest answers and cannot add mail fields', () => {
  const link = proposalMailto({ ...everything, name: 'é'.repeat(500), goal: 'ü'.repeat(900), site: 'https://x.test/?a=1&bcc=someone@example.com ' + 'x'.repeat(400) })
  assert.ok(link.length < 6000, String(link.length))
  const url = new URL(link)
  assert.equal(url.pathname, 'frank@frankx.ai')
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body'])
})

test('service copy promises no income, speed or result', () => {
  assert.doesNotMatch(page + JSON.stringify(SERVICES), /guarantee|\b\d+x\b|passive income|—|revenue/i)
  assert.match(page, /We cannot promise that/)
  assert.match(page, /These five are our own products/)
})

test('what a visitor writes never reaches analytics', () => {
  const form = read('app/services/ProposalForm.tsx')
  for (const [, payload] of form.matchAll(/trackClientEvent\('[a-z_]+', (\{[^}]*\})/g)) assert.match(payload, /^\{ source: 'proposal-(email|copy)' \}$/)
})

test('every menu and footer link has a page, and nothing left the site', () => {
  const links = [...site.nav, ...site.more].map(({ href }) => href)
  for (const href of links) assert.ok(existsSync(`app${href}/page.tsx`), href)
  for (const href of ['/mcp', '/build', '/operate', '/proof', '/offers', '/trust', '/pack']) assert.ok(links.includes(href), href)
})
