import test from 'node:test'
import assert from 'node:assert/strict'
import { BRIEF_TEXT_LIMIT, EVIDENCE, emptyBrief, testBriefMarkdown } from '../lib/test-brief.ts'
import { DEFAULT_SETUP, streamPlanMarkdown, streams, writeAddress } from '../lib/streams.ts'

test('an empty brief says what is missing', () => {
  const text = testBriefMarkdown(emptyBrief)
  assert.equal(text.match(/not written yet/g).length, 5)
  assert.match(text, /Evidence so far: Nothing yet/)
})

test('a filled brief carries every answer and its evidence decides the next step', () => {
  const steps = new Set()
  for (const { id, label, next } of EVIDENCE) {
    const text = testBriefMarkdown({ buyer: 'Roofers in Utrecht', problem: 'Slow\nquotes', evidence: id, money: '€150', hours: '20', decideBy: '2027-01-31', stop: 'No date by then' })
    for (const part of ['Buyer: Roofers in Utrecht', 'Problem: Slow quotes', `Evidence so far: ${label}`, next, 'spend: €150', 'spend: 20', 'Decide by: 2027-01-31']) assert.ok(text.includes(part), part)
    assert.doesNotMatch(text, /not written yet/)
    steps.add(next)
  }
  assert.equal(steps.size, EVIDENCE.length)
})

test('long or multi-line text cannot break the file', () => {
  const text = testBriefMarkdown({ ...emptyBrief, buyer: `a\n## Fake heading ${'x'.repeat(900)}` })
  assert.deepEqual(text.match(/^## .*/gm), ['## My test', '## Revenue validation kit'])
  assert.ok(text.split('\n').find((row) => row.startsWith('- Buyer:')).length < BRIEF_TEXT_LIMIT + 60)
})

test('only the comparison stream leads to the comparison kit or the Blueprint', () => {
  for (const s of streams) {
    const links = s.stages.map((stage) => stage.href).filter(Boolean)
    const affiliate = links.some((href) => href === '/delivery/starter-kit' || href === '/offers/blueprint' || href === '/start')
    assert.equal(affiliate, s.id === 'comparisons', s.id)
    assert.ok(links.length > 0, s.id)
    if (s.id !== 'comparisons') assert.doesNotMatch(streamPlanMarkdown(s, s.assumptions, DEFAULT_SETUP), /starter-kit|offers\/blueprint/)
  }
})

test('what someone writes about their buyer never enters the address', () => {
  assert.deepEqual([...new URLSearchParams(writeAddress(DEFAULT_SETUP, 'kit', {})).keys()], ['h', 't', 'r', 's'])
})

test('the plan holds one stop rule, and your own replaces the suggested one', () => {
  const kit = streams.find((s) => s.id === 'kit')
  const own = streamPlanMarkdown(kit, kit.assumptions, DEFAULT_SETUP, '2026-12-29', 'No order by February')
  assert.match(own, /## Stop when\n\nNo order by February/)
  assert.ok(!own.includes(kit.stop))
  assert.ok(streamPlanMarkdown(kit, kit.assumptions, DEFAULT_SETUP).includes(kit.stop))
})

test('every evidence level downloads a complete locally usable validation workbook', () => {
  const receipts = new Set()
  for (const { id } of EVIDENCE) {
    const md = testBriefMarkdown({ ...emptyBrief, evidence: id })
    for (const section of ['Revenue validation kit', 'Your next seven days', 'Buyer conversation', 'One-page offer', 'Evidence log', 'Check what you keep', 'Before you take money', 'Ask an AI assistant to challenge it', 'Decision record']) assert.ok(md.includes(section), section)
    assert.match(md, /Day 7: Apply the one stop rule/)
    assert.match(md, /€100 sale − €6 fees − €12 tools − €8 expected refunds = €74/)
    assert.match(md, /Messages, spending, publishing and payments stay your decision/)
    assert.match(md, /fictional example/)
    receipts.add(md.match(/Days 2–3: (.+)/)[1])
    assert.doesNotMatch(md, /https?:\/\/|api[_-]?key|checkout\.polar/i)
  }
  assert.equal(receipts.size, EVIDENCE.length)
})

test('all six personalized stream exports include a full workbook without exposing buyer text in URLs', () => {
  for (const s of streams) {
    const brief = {...emptyBrief, buyer: 'Fictional studio', problem: 'Slow delivery', stop: 'No accepted offer by the date'}
    const md = streamPlanMarkdown(s, s.assumptions, DEFAULT_SETUP, '2026-12-29', brief.stop) + testBriefMarkdown(brief)
    assert.match(md, /Buyer: Fictional studio/)
    assert.match(md, /Problem: Slow delivery/)
    assert.equal(md.match(/No accepted offer by the date/g).length, 1)
    assert.match(md, /Revenue validation kit/)
    assert.doesNotMatch(writeAddress(DEFAULT_SETUP, s.id, {}), /Fictional|Slow|accepted/)
  }
})

test('the workbook speaks to the visitor and promises nothing', () => {
  for (const { id } of EVIDENCE) assert.doesNotMatch(testBriefMarkdown({ ...emptyBrief, evidence: id }), /\boperator\b|acceptance criteria|guarantee|passive|you will (?:earn|make)|\u2014/i, id)
})
