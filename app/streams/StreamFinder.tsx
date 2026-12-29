'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import {
  ASSUMPTION_FIELDS, DEFAULT_SETUP, REACH_STEPS, VERDICT_LABEL, assumptionLabel, euro, evaluateStream, explain, parseAmount,
  rampText, readAddress, streamPlanMarkdown, streams, validAssumption, writeAddress,
  type Assumptions, type Edits, type Setup, type Stream, type StreamId, type StreamResult,
} from '@/lib/streams'
import { BRIEF_TEXT_LIMIT, EVIDENCE, emptyBrief, evidenceNext, line, testBriefMarkdown, type EvidenceId, type TestBrief } from '@/lib/test-brief'

const COUNT_WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const fitSentence = (fitting: number) => fitting === 6 ? 'All six fit this month' : `${COUNT_WORDS[fitting]} of the six ${fitting === 1 ? 'fits' : 'fit'} this month`
const count = (value: number, digits = 0) => new Intl.NumberFormat('en-IE', { maximumFractionDigits: digits }).format(value)

function readEdits(stream: Stream, edits: Edits): Assumptions {
  const own = edits[stream.id] ?? {}
  const next = { ...stream.assumptions }
  for (const { key } of ASSUMPTION_FIELDS) {
    const raw = own[key]
    if (raw === undefined || raw.trim() === '') continue
    const value = parseAmount(raw)
    if (validAssumption(key, value)) next[key] = value
  }
  return next
}

/** Long months would turn into texture, so past 110 hours one square stands for four. */
const squareHours = (available: number) => (available > 110 ? 4 : 1)
const gridColumns = (available: number) => (available > 60 && available <= 110 ? 20 : 13)
/** Past this depth the squares stop and a line of text carries the rest. */
const MAX_OVER_ROWS = 4

function overflow(hours: StreamResult['hours']) {
  const unit = squareHours(hours.available)
  const squares = Math.ceil(Math.max(0, hours.total - hours.available) / unit)
  const room = gridColumns(hours.available) * MAX_OVER_ROWS
  return { rows: Math.min(MAX_OVER_ROWS, Math.ceil(squares / gridColumns(hours.available))), shown: Math.min(squares, room), hidden: Math.max(0, squares - room) * unit }
}

/** The visitor's month as squares. Hours past the frame are drawn below it. */
function MonthGrid({ hours, loses, overRows }: { hours: StreamResult['hours']; loses: boolean; overRows: number }) {
  const unit = squareHours(hours.available)
  const available = Math.ceil(hours.available / unit)
  const cols = gridColumns(hours.available)
  const pitch = 260 / cols
  const size = pitch * 0.76
  const rows = Math.ceil(available / cols)
  const upkeep = Math.round(hours.upkeep / unit)
  const serve = Math.round((hours.upkeep + hours.serve) / unit)
  const used = Math.min(available, Math.ceil(hours.total / unit))
  const cell = (index: number, top = 0, inset = 0) => {
    const x = (index % cols) * pitch + inset
    const y = top + Math.floor(index / cols) * pitch + inset
    const side = (size - inset * 2).toFixed(2)
    return `M${x.toFixed(2)} ${y.toFixed(2)}h${side}v${side}h-${side}z`
  }
  const range = (from: number, to: number, top = 0, inset = 0) => {
    let d = ''
    for (let i = from; i < to; i += 1) d += cell(i, top, inset)
    return d
  }
  const gap = 12
  const overTop = rows * pitch + gap
  const { shown } = overflow(hours)

  return (
    <svg className="sf-grid" viewBox={`0 0 260 ${(overRows ? overTop + overRows * pitch : rows * pitch).toFixed(2)}`} aria-hidden="true">
      <path className="sf-free" d={range(loses ? 0 : used, available, 0, 0.5)} />
      {!loses && <>
        <path className="sf-upkeep" d={range(0, Math.min(upkeep, used))} />
        <path className="sf-serve" d={range(Math.min(upkeep, used), Math.min(serve, used))} />
        <path className="sf-sell" d={range(Math.min(serve, used), used)} />
        {shown > 0 && <>
          <path className="sf-edge" d={`M0 ${(overTop - gap / 2 - 1).toFixed(2)}H260`} />
          <path className="sf-over" d={range(0, shown, overTop, 0.7)} />
        </>}
      </>}
    </svg>
  )
}

/** One scale for every card: the tick is the visitor's reach, and hatching is what lies past it. */
function ReachBar({ people }: { people: StreamResult['people'] }) {
  const full = Math.max(people.needed, people.available)
  const part = (value: number) => `${(value / full) * 100}%`
  return (
    <div className="sf-reach" aria-hidden="true">
      <span style={{ width: part(Math.min(people.needed, people.available)) }} />
      {people.needed > people.available && <em style={{ left: part(people.available) }} />}
      <b style={{ left: part(people.available) }} />
    </div>
  )
}

function StreamCard({ stream, result, selected, edited, overRows, onSelect }: {
  stream: Stream; result: StreamResult; selected: boolean; edited: boolean; overRows: number; onSelect: () => void
}) {
  const fits = result.verdict === 'fits'
  const loses = result.verdict === 'loses'
  const hidden = loses ? 0 : overflow(result.hours).hidden
  return (
    <article className={`sf-card${selected ? ' is-selected' : ''}`} data-stream={stream.id} data-verdict={result.verdict}>
      <h3><button type="button" aria-pressed={selected} onClick={onSelect}>{stream.name}</button></h3>
      <p className={`sf-verdict${fits ? ' is-fit' : ''}`}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={fits ? 'M3 8.5l3.2 3.2L13 4.8' : 'M8 3v6.2M8 12.6v.2'} /></svg>
        {fits && result.hours.total === result.hours.available ? 'Fits, no spare hours' : VERDICT_LABEL[result.verdict]}{edited ? ' (your numbers)' : ''}
      </p>
      <p className="sf-need">
        {loses ? <strong>No margin</strong> : <><strong>{count(result.customers)}</strong> {stream.buyers[result.customers === 1 ? 0 : 1]} {stream.cadence === 'monthly' ? 'paying at once' : 'a month'}</>}
      </p>
      <MonthGrid hours={result.hours} loses={loses} overRows={overRows} />
      {hidden > 0 && <p className="sf-more">and {count(hidden)} more hours</p>}
      <dl>
        <div><dt>Hours</dt><dd>{loses ? 'Not calculated' : `${count(result.hours.total)} of ${count(result.hours.available)}`}</dd></div>
        <div><dt>People to reach</dt><dd>{loses ? 'Not calculated' : `${count(result.people.needed)} of ${count(result.people.available)}`}</dd></div>
      </dl>
      {!loses && <ReachBar people={result.people} />}
    </article>
  )
}

export function StreamFinder({ blueprintNote }: { blueprintNote: string }) {
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP)
  const [selectedId, setSelectedId] = useState<StreamId>('setup')
  const [edits, setEdits] = useState<Edits>({})
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [brief, setBrief] = useState<TestBrief>(emptyBrief)
  const detail = useRef<HTMLHeadingElement>(null)
  const compared = useRef(false)

  // The address keeps the settings, the open stream and changed assumptions, so a reload or a shared link returns to them.
  useEffect(() => {
    const read = () => {
      const saved = readAddress(window.location.hash.slice(1))
      if (!saved) return
      setSetup(saved.setup)
      setEdits(saved.edits)
      if (saved.id) setSelectedId(saved.id)
      setCopied('idle')
    }
    const frame = requestAnimationFrame(read)
    window.addEventListener('hashchange', read)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', read)
    }
  }, [])

  function remember(next: Setup, id: StreamId, changed: Edits) {
    window.history.replaceState(null, '', `#${writeAddress(next, id, changed)}`)
  }

  function change(patch: Partial<Setup>) {
    const next = { ...setup, ...patch }
    setSetup(next)
    setCopied('idle')
    remember(next, selectedId, edits)
    if (!compared.current) {
      compared.current = true
      trackClientEvent('streams_compared', { path: '/streams' })
    }
  }

  const results = useMemo(
    () => streams.map((stream) => ({ stream, result: evaluateStream(stream.cadence, readEdits(stream, edits), setup) })),
    [edits, setup],
  )
  const { stream, result } = results.find((item) => item.stream.id === selectedId)!
  const assumptions = readEdits(stream, edits)
  const fields = ASSUMPTION_FIELDS.filter((field) => field.key !== 'lossPercent' || stream.cadence === 'monthly')
  // Every card reserves the same depth so the figures below the squares line up.
  const overRows = Math.max(...results.map(({ result }) => result.verdict === 'loses' ? 0 : overflow(result.hours).rows))
  const fitting = results.filter((item) => item.result.verdict === 'fits').length

  function select(id: StreamId) {
    setSelectedId(id)
    setCopied('idle')
    remember(setup, id, edits)
    const chosen = results.find((item) => item.stream.id === id)!
    trackClientEvent('stream_opened', { path: '/streams', tool: id, state: chosen.result.verdict })
    requestAnimationFrame(() => detail.current?.focus())
  }

  function changeEdits(own: Edits[StreamId]) {
    const next = { ...edits, [stream.id]: own }
    setEdits(next)
    setCopied('idle')
    remember(setup, selectedId, next)
  }

  const plan = `${streamPlanMarkdown(stream, assumptions, setup, undefined, line(brief.stop) || stream.stop)}\n${testBriefMarkdown(brief)}`

  function write(patch: Partial<TestBrief>) {
    setBrief({ ...brief, ...patch })
    setCopied('idle')
  }

  function downloadPlan() {
    const url = URL.createObjectURL(new Blob([plan], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `income-stream-${stream.id}.md`
    link.click()
    URL.revokeObjectURL(url)
    trackClientEvent('stream_plan_copied', { path: '/streams', tool: stream.id })
  }

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(plan)
      setCopied('copied')
      trackClientEvent('stream_plan_copied', { path: '/streams', tool: stream.id })
    } catch {
      setCopied('failed')
    }
  }

  const reachIndex = REACH_STEPS.findIndex((step) => step === setup.reach)

  return (
    <>
      <section aria-labelledby="sf-compare">
      <form className="sf-controls" onSubmit={(event) => event.preventDefault()} aria-label="Your month">
        <div>
          <label htmlFor="sf-hours">Hours you have each week</label>
          <span className="sf-value" aria-hidden="true">{setup.hoursPerWeek} h</span>
          <input id="sf-hours" type="range" min={2} max={40} step={1} value={setup.hoursPerWeek}
            aria-valuetext={`${setup.hoursPerWeek} hours a week`}
            onChange={(event) => change({ hoursPerWeek: Number(event.target.value) })} />
        </div>
        <div>
          <label htmlFor="sf-target">To clear each month, before tax</label>
          <span className="sf-value" aria-hidden="true">{euro(setup.target)}</span>
          <input id="sf-target" type="range" min={250} max={10000} step={250} value={setup.target}
            aria-valuetext={`${euro(setup.target)} a month`}
            onChange={(event) => change({ target: Number(event.target.value) })} />
        </div>
        <div>
          <label htmlFor="sf-people">Right people reached each month</label>
          <span className="sf-value" aria-hidden="true">{count(setup.reach)}</span>
          <input id="sf-people" type="range" min={0} max={REACH_STEPS.length - 1} step={1} value={reachIndex}
            aria-valuetext={`${count(setup.reach)} people a month`}
            onChange={(event) => change({ reach: REACH_STEPS[Number(event.target.value)] })} />
        </div>
      </form>

        <h2 id="sf-compare" className="sf-count" aria-live="polite">{fitSentence(fitting)}</h2>
        <div className="sf-key">
          <p>One square is {squareHours(result.hours.available) === 1 ? 'one hour' : 'four hours'}.</p>
          <ul className="sf-legend">
            <li><i className="k-sell" />Selling</li>
            <li><i className="k-serve" />Serving</li>
            <li><i className="k-upkeep" />Upkeep</li>
            <li><i className="k-free" />Free</li>
            <li><i className="k-over" />Over your hours</li>
            <li><i className="k-reach" />Your reach</li>
          </ul>
        </div>
        <div className="sf-cards">
          {results.map((item) => (
            <StreamCard key={item.stream.id} stream={item.stream} result={item.result}
              selected={item.stream.id === selectedId} edited={Boolean(edits[item.stream.id])}
              overRows={overRows} onSelect={() => select(item.stream.id)} />
          ))}
        </div>
      </section>

      <section className="sf-detail" aria-labelledby="sf-detail-title">
        <header>
          <h2 id="sf-detail-title" ref={detail} tabIndex={-1}>{stream.name}</h2>
          <p>{stream.what}</p>
        </header>

        <div className="sf-columns">
          <div className="sf-answer">
            <p className="sf-explain" aria-live="polite">{explain(stream, result)}</p>
            <dl>
              <div><dt>Kept from each {stream.buyers[0]}{stream.cadence === 'monthly' ? ', per month' : ''}</dt><dd>{euro(Math.round(result.contribution * 100) / 100)}</dd></div>
              <div><dt>Work before the first sale</dt><dd>About {result.firstSaleWeeks} {result.firstSaleWeeks === 1 ? 'week' : 'weeks'}</dd></div>
              <div><dt>Time to reach the target</dt><dd>{rampText(stream, result)}</dd></div>
              <div><dt>Suits you when</dt><dd>{stream.suits}</dd></div>
              <div><dt>Stop when</dt><dd>{stream.stop}</dd></div>
            </dl>
          </div>

          <fieldset className="sf-assumptions">
            <legend>Change what you disagree with</legend>
            <p>These are starting guesses. Nobody was surveyed. Replace them with numbers from your own work.</p>
            <div>
              {fields.map((field) => {
                const raw = edits[stream.id]?.[field.key] ?? String(stream.assumptions[field.key])
                const invalid = raw.trim() === '' || !validAssumption(field.key, parseAmount(raw))
                const id = `sf-${field.key}`
                return (
                  <label key={field.key} htmlFor={id}>
                    <span>{assumptionLabel(stream, field)}{field.unit && ` (${field.unit})`}</span>
                    <input id={id} inputMode="decimal" autoComplete="off" value={raw} aria-invalid={invalid}
                      aria-describedby={invalid ? `${id}-error` : undefined}
                      onChange={(event) => changeEdits({ ...edits[stream.id], [field.key]: event.target.value })} />
                    {invalid && <small id={`${id}-error`}>Enter {count(field.min)} to {count(field.max)}. Using {count(assumptions[field.key], 2)}.</small>}
                    {!invalid && /[.,]/.test(raw) && <small className="is-note">Read as {count(assumptions[field.key], 2)}.</small>}
                  </label>
                )
              })}
            </div>
            {edits[stream.id] && (
              <button type="button" className="sf-text-button" onClick={() => changeEdits(undefined)}>
                Put the starting guesses back
              </button>
            )}
          </fieldset>
        </div>

        <h3>From first idea to a steady month</h3>
        <ol className="sf-stages">
          {stream.stages.map((stage) => (
            <li key={stage.name}>
              <h4>{stage.name}</h4>
              <p>{stage.text}</p>
              {stage.href && <Link href={stage.href}>{stage.link}{stage.href === '/offers/blueprint' ? ` (${blueprintNote})` : ''}</Link>}
            </li>
          ))}
        </ol>

        <fieldset className="sf-brief">
          <legend>Turn it into a test</legend>
          <p>Optional. It goes into your plan and nowhere else. This text is not saved, so download it before you leave.</p>
          <div>
            <label htmlFor="sf-buyer">Who would buy this?
              <input id="sf-buyer" maxLength={BRIEF_TEXT_LIMIT} autoComplete="off" value={brief.buyer} onChange={(event) => write({ buyer: event.target.value })} />
            </label>
            <label htmlFor="sf-problem">What problem do they have?
              <input id="sf-problem" maxLength={BRIEF_TEXT_LIMIT} autoComplete="off" value={brief.problem} onChange={(event) => write({ problem: event.target.value })} />
            </label>
            <label htmlFor="sf-evidence">What do you know so far?
              <select id="sf-evidence" value={brief.evidence} aria-describedby="sf-evidence-next" onChange={(event) => write({ evidence: event.target.value as EvidenceId })}>
                {EVIDENCE.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <p id="sf-evidence-next" aria-live="polite"><strong>Next step</strong> {evidenceNext(brief.evidence)}</p>
            <label htmlFor="sf-money">Most money for the test
              <input id="sf-money" maxLength={40} autoComplete="off" value={brief.money} onChange={(event) => write({ money: event.target.value })} />
            </label>
            <label htmlFor="sf-test-hours">Most hours for the test
              <input id="sf-test-hours" maxLength={40} autoComplete="off" value={brief.hours} onChange={(event) => write({ hours: event.target.value })} />
            </label>
            <label htmlFor="sf-decide">Decide by
              <input id="sf-decide" type="date" value={brief.decideBy} onChange={(event) => write({ decideBy: event.target.value })} />
            </label>
            <label htmlFor="sf-stop">Stop when
              <input id="sf-stop" maxLength={BRIEF_TEXT_LIMIT} autoComplete="off" value={brief.stop} placeholder={stream.stop} onChange={(event) => write({ stop: event.target.value })} />
            </label>
          </div>
        </fieldset>

        <div className="sf-take">
          <button type="button" className="cta" onClick={downloadPlan}>Download the plan</button>
          <button type="button" className="cta-secondary" onClick={copyPlan}>Copy it instead</button>
          <p role="status">
            {copied === 'copied' ? 'Copied as text, with your numbers and the assumptions.'
              : copied === 'failed' ? 'Your browser blocked copying. Select the text below.'
                : 'One Markdown file: your plan, a seven-day test, buyer questions, a one-page offer and an evidence log. No account and no email. This page’s address keeps your numbers.'}
          </p>
          {copied === 'failed' && <textarea readOnly rows={12} aria-label="Your plan as text" value={plan} onFocus={(event) => event.currentTarget.select()} />}
        </div>
      </section>
    </>
  )
}
