import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { offers } from '../lib/offers.ts'
import {
  answersFromHash, BLOCKED, buildSalesPlan, duration, hashFromAnswers, HOURS, PATH, RULES, salesPlanMarkdown, SELLING,
} from '../lib/sales-plan.ts'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const every = SELLING.flatMap(({ id: selling }) =>
  (selling === 'undecided' ? [undefined] : BLOCKED.map((b) => b.id)).flatMap((blocked) =>
    HOURS.map(({ id: hours }) => ({ selling, blocked, hours }))))
const programs = JSON.parse(read('data/programs.json')).programs

test('every combination gives a plan that fits the time available', () => {
  assert.equal(every.length, 39)
  for (const answers of every) {
    const plan = buildSalesPlan(answers)
    assert.ok(plan.now.length >= 1, JSON.stringify(answers))
    assert.ok(plan.minutes <= Number(answers.hours) * 60)
    assert.equal(plan.now.length + plan.later.length, 5)
    assert.equal(plan.now.reduce((sum, step) => sum + step.minutes, 0), plan.minutes)
  }
})

test('without an offer the plan starts at the offer, whatever else is answered', () => {
  assert.equal(buildSalesPlan({ selling: 'undecided', hours: '2' }).point, 'offer')
  assert.equal(buildSalesPlan({ selling: 'undecided', blocked: 'back', hours: '2' }).point, 'offer')
})

test('unfinished answers give no plan', () => {
  for (const answers of [{}, { selling: 'service' }, { selling: 'service', hours: '5' }, { selling: 'service', blocked: 'seen' }]) {
    assert.equal(buildSalesPlan(answers), null)
  }
})

test('a shared link restores the same answers and ignores anything it does not know', () => {
  for (const answers of every) {
    assert.deepEqual(buildSalesPlan(answersFromHash(hashFromAnswers(answers))), buildSalesPlan(answers))
  }
  assert.deepEqual(answersFromHash(''), {})
  assert.deepEqual(answersFromHash('#<script>.asked.5'), {})
  assert.deepEqual(answersFromHash('#service.nope.5'), { selling: 'service' })
  assert.equal(answersFromHash('#service.asked.999').hours, undefined)
})

test('every tool, product and partner a plan names exists', () => {
  for (const answers of every) {
    const { tool, offer, partner } = buildSalesPlan(answers)
    assert.ok(existsSync(new URL(`../app${tool.href}/page.tsx`, import.meta.url)), tool.href)
    assert.ok(offers.some((o) => o.slug === offer.slug), offer.slug)
    if (partner) {
      const row = programs.find((p) => p.tool === partner.tool)
      assert.ok(row?.ourLink && row.commissionVerifiedAt, partner.tool)
      assert.ok(partner.alternative)
    }
  }
})

test('a partner tool appears only when the step it helps with fits the week', () => {
  assert.equal(buildSalesPlan({ selling: 'product', blocked: 'seen', hours: '2' }).partner, null)
  assert.equal(buildSalesPlan({ selling: 'product', blocked: 'seen', hours: '5' }).partner.tool, 'Higgsfield')
})

test('on a phone the free tool comes before anything paid', () => {
  const css = read('app/plan/plan.css')
  const order = (name) => Number(css.match(new RegExp(`\\.${name} \\{ order: (\\d)`))[1])
  assert.ok(order('sp-next') < order('sp-extra'))
})

test('the page discloses beside the partner link, before it', () => {
  const view = read('app/plan/SalesPlanner.tsx')
  assert.ok(view.indexOf('We earn a commission if you subscribe through this link') < view.indexOf('event="affiliate_click"'))
  assert.match(view, /rel="sponsored nofollow noopener"/)
})

test('plan copy makes no earnings claim', () => {
  const text = PATH.map(({ id }) => JSON.stringify([RULES[id], ...SELLING.map((s) => RULES[id].steps(s.id))])).join(' ')
  assert.doesNotMatch(text, /[$€]\s?\d|guarantee|passive|\bearn\b|income|revenue|\b\d+x\b|—/i)
})

test('the copied plan carries the steps, the number and the link', () => {
  const plan = buildSalesPlan({ selling: 'product', blocked: 'asked', hours: '5' })
  const md = salesPlanMarkdown(plan, 'https://example.test/plan#product.asked.5')
  for (const step of [...plan.now, ...plan.later]) assert.ok(md.includes(step.title))
  assert.ok(md.includes(plan.check) && md.includes('#product.asked.5'))
  assert.equal(duration(75), '1 h 15 min')
  assert.equal(duration(120), '2 h')
})
