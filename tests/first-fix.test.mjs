import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  answersFromSearch, buildFile, CASES, findCase, firstScreen, goalFrom, hoursInWords, monthlyHours, NEEDS, nextSteps, NO_DETAILS, searchFromAnswers, SMALL_TASK_HOURS,
} from '../lib/first-fix.ts'
import { LIMITS } from '../lib/proposal.ts'
import { SERVICES } from '../lib/services.ts'
import { normalizeAnalyticsEvent } from '../lib/analytics.ts'

const every = NEEDS.flatMap(({ id }) => CASES[id].map((found) => ({ need: id, now: found.id })))
const guide = readFileSync('app/services/Guide.tsx', 'utf8')

test('every pair of answers gives a priority, three timed steps, a file and one recommendation', () => {
  assert.equal(every.length, 12)
  for (const answers of every) {
    const found = findCase(answers)
    assert.equal(found.steps.length, 3)
    for (const { minutes } of found.steps) assert.ok(minutes > 0 && minutes <= 60)
    const steps = nextSteps(answers, NO_DETAILS)
    assert.equal(steps.filter(({ recommended }) => recommended).length, 1, JSON.stringify(answers))
    assert.equal(steps.find(({ recommended }) => recommended).because, found.because)
    assert.equal(steps[0].id, 'self', 'the free way is always offered')
    for (const { id } of steps) assert.ok(id === 'self' || SERVICES.some((service) => service.id === id), id)
    assert.ok(buildFile(answers, NO_DETAILS).text.length > 700)
  }
})

test('the address keeps the choices, ignores anything else and never holds typed text', () => {
  for (const answers of every) assert.deepEqual(answersFromSearch(searchFromAnswers(answers)), answers)
  assert.deepEqual(answersFromSearch('?need=page&now=slipped'), { need: 'page' })
  assert.deepEqual(answersFromSearch('?need=constructor&now=x'), {})
  assert.deepEqual(answersFromSearch(''), {})
  assert.match(guide, /pushState\(null, '', window\.location\.pathname \+ searchFromAnswers\(answers\)\)/)
})

test('nothing is checked that does not exist yet', () => {
  assert.deepEqual(nextSteps({ need: 'page', now: 'none' }, NO_DETAILS).map(({ id }) => id), ['self', 'page'])
  assert.deepEqual(nextSteps({ need: 'code', now: 'none' }, NO_DETAILS).map(({ id }) => id), ['self', 'agents'])
})

test('each answer changes the file', () => {
  assert.equal(new Set(every.map((answers) => buildFile(answers, NO_DETAILS).text)).size, every.length)
  assert.equal(buildFile({ need: 'page' }, NO_DETAILS), null)
})

test('hours follow from the two numbers, and a small task gets free advice', () => {
  const words = (times, minutes) => hoursInWords(monthlyHours({ times, minutes }))
  assert.equal(words('40', '6'), '17 hours')
  assert.equal(words('12,5', '6'), '5.5 hours')
  assert.equal(words('5', '6'), '2 hours')
  assert.equal(words('1', '1'), '4 minutes')
  for (const bad of ['', '0', '.', '1.2.3', '99999']) assert.equal(monthlyHours({ times: bad, minutes: '6' }), null, bad)
  const answers = { need: 'work', now: 'answers' }
  const best = (times) => nextSteps(answers, { ...NO_DETAILS, times, minutes: '6' }).find(({ recommended }) => recommended)
  assert.equal(best('40').id, 'check')
  assert.equal(best('5').id, 'self')
  assert.equal(nextSteps(answers, { ...NO_DETAILS, times: '5', minutes: '6' }).length, 1, 'a small task is not sold anything')
  assert.match(best('5').because, /about 2 hours a month/)
  assert.ok(SMALL_TASK_HOURS < 10)
})

test('the visitor’s words land in the file on one line and cannot add sections', () => {
  const page = buildFile({ need: 'page', now: 'leave' }, { ...NO_DETAILS, offer: 'boat tours\n## Never', buyer: 'families', action: 'pick a date' }).text
  assert.match(page, /What they get: boat tours ## Never\n/)
  assert.match(page, /Boat tours ## Never, for families\./)
  const rules = buildFile({ need: 'code', now: 'mixed' }, { ...NO_DETAILS, tests: 'npm test` && x', approver: 'sam', never: ['money'] }).text
  assert.match(rules, /Run the tests: `npm test && x`/)
  assert.match(rules, /## Never without a person\n- Change prices or payments\n\n/)
  assert.match(rules, /- Sam has approved it/)
  assert.doesNotMatch(buildFile({ need: 'code', now: 'mixed' }, { ...NO_DETAILS, never: [] }).text, /Never without a person/)
  assert.match(buildFile({ need: 'work', now: 'answers' }, { ...NO_DETAILS, task: 'Refund mail', times: '40', minutes: '6' }).text, /# Handover: Refund mail[\s\S]+about 17 hours a month/)
  const odd = buildFile({ need: 'page', now: 'leave' }, { ...NO_DETAILS, offer: '.', buyer: 'families.', action: 'call' }).text
  assert.match(odd, /What they get: \[what you sell\]/)
  assert.doesNotMatch(odd, /\.\./)
  assert.equal(firstScreen(NO_DETAILS).ready, false)
})

test('the proposal starts with the answers and fits its field', () => {
  assert.equal(goalFrom({ need: 'page', now: 'leave' }, { ...NO_DETAILS, offer: 'boat tours', buyer: 'families' }), 'Our page for boat tours, for families. Now: people look, then leave.')
  const long = { ...NO_DETAILS, offer: 'o'.repeat(200), buyer: 'b'.repeat(200), task: 't'.repeat(200) }
  for (const answers of every) {
    assert.ok(goalFrom(answers, long).length <= LIMITS.goal)
    assert.ok(goalFrom(answers, NO_DETAILS).length > 10)
  }
})

test('analytics gets the choice and never the words', () => {
  const calls = guide.split('\n').filter((line) => line.includes('trackClientEvent('))
  assert.equal(calls.length, 4)
  for (const line of calls) assert.match(line, /trackClientEvent\('service_guide_[a-z_]+', \{ (offer: step\.id, )?state(: `\$\{next\.need\}-\$\{next\.now\}`)? \}\)/)
  const sent = (event, more = {}) => normalizeAnalyticsEvent({ event, path: '/services', state: 'page-leave', ...more })
  for (const event of ['service_guide_finished', 'service_guide_file_taken']) assert.equal(sent(event).state, 'page-leave')
  assert.equal(sent('service_guide_step_chosen', { offer: 'check' }).offer, 'check')
  assert.equal(sent('service_guide_finished', { offer: 'boat tours' }), null)
})

test('guide copy promises no income or result', () => {
  assert.doesNotMatch(guide + JSON.stringify(CASES), /guarantee|\b\d+x\b|passive income|—|revenue|double your/i)
})
