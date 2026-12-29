'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import {
  ASSUMPTION_FIELDS, DEFAULT_SETUP, VERDICT_LABEL, clampSetup, euro, evaluateStream, explain, getStream, rampText,
  streamPlanMarkdown, streams, validAssumption,
  type AssumptionKey, type Assumptions, type Setup, type Stream, type StreamId, type StreamResult,
} from '@/lib/streams'

type Edits = Partial<Record<StreamId, Partial<Record<AssumptionKey, string>>>>

const REACH_STEPS = [10, 20, 50, 100, 150, 200, 300, 400, 600, 800, 1000, 1500, 2000, 3000, 5000, 7500, 10000]
const COUNT_WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'All']
const count = (value: number, digits = 0) => new Intl.NumberFormat('en-IE', { maximumFractionDigits: digits }).format(value)

function readEdits(stream: Stream, edits: Edits): Assumptions {
  const own = edits[stream.id] ?? {}
  const next = { ...stream.assumptions }
  for (const { key } of ASSUMPTION_FIELDS) {
    const raw = own[key]
    if (raw === undefined || raw.trim() === '') continue
    const value = Number(raw.replace(',', '.'))
    if (validAssumption(key, value)) next[key] = value
  }
  return next
}

const gridColumns = (available: number) => available <= 60 ? 13 : available <= 110 ? 20 : 26
/** Past this depth the squares stop and the written total carries the rest. */
const MAX_OVER_ROWS = 4

/** One cell is one hour of the visitor's month. Hours past the frame are drawn below it. */
function MonthGrid({ hours, loses, overRows }: { hours: StreamResult['hours']; loses: boolean; overRows: number }) {
  const available = Math.round(hours.available)
  const cols = gridColumns(available)
  const pitch = 260 / cols
  const size = pitch * 0.76
  const rows = Math.ceil(available / cols)
  const upkeep = Math.round(hours.upkeep)
  const serve = Math.round(hours.upkeep + hours.serve)
  const used = Math.max(hours.total > hours.available ? available + 1 : 0, Math.round(hours.total))
  const cell = (index: number, top = 0) => {
    const x = (index % cols) * pitch
    const y = top + Math.floor(index / cols) * pitch
    return `M${x.toFixed(2)} ${y.toFixed(2)}h${size.toFixed(2)}v${size.toFixed(2)}h-${size.toFixed(2)}z`
  }
  const range = (from: number, to: number) => {
    let d = ''
    for (let i = from; i < to; i += 1) d += cell(i)
    return d
  }
  const gap = 12
  const overTop = rows * pitch + gap
  const over = loses ? 0 : Math.min(used - available, cols * overRows)
  let overPath = ''
  for (let i = 0; i < over; i += 1) overPath += cell(i, overTop)

  return (
    <svg className="sf-grid" viewBox={`0 0 260 ${(overRows ? overTop + overRows * pitch : rows * pitch).toFixed(2)}`} aria-hidden="true">
      <path className="sf-free" d={range(loses ? 0 : Math.min(used, available), available)} />
      {!loses && <>
        <path className="sf-upkeep" d={range(0, Math.min(upkeep, available))} />
        <path className="sf-serve" d={range(Math.min(upkeep, available), Math.min(serve, available))} />
        <path className="sf-sell" d={range(Math.min(serve, available), Math.min(used, available))} />
      </>}
      {overPath && <>
        <path className="sf-edge" d={`M0 ${(overTop - gap / 2 - 1).toFixed(2)}H260`} />
        <path className="sf-over" d={overPath} />
      </>}
    </svg>
  )
}

function ReachBar({ people }: { people: StreamResult['people'] }) {
  const short = people.needed > people.available
  const solid = people.needed === 0 ? 0 : short ? (people.available / people.needed) * 100 : (people.needed / people.available) * 100
  return (
    <div className={`sf-reach${short ? ' is-short' : ''}`} aria-hidden="true">
      <span style={{ width: `${Math.max(1.5, solid)}%` }} />
    </div>
  )
}

function StreamCard({ stream, result, selected, edited, overRows, onSelect }: {
  stream: Stream; result: StreamResult; selected: boolean; edited: boolean; overRows: number; onSelect: () => void
}) {
  const fits = result.verdict === 'fits'
  const loses = result.verdict === 'loses'
  return (
    <article className={`sf-card${selected ? ' is-selected' : ''}`} data-stream={stream.id} data-verdict={result.verdict}>
      <h3><button type="button" aria-pressed={selected} onClick={onSelect}>{stream.name}</button></h3>
      <p className={`sf-verdict${fits ? ' is-fit' : ''}`}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={fits ? 'M3 8.5l3.2 3.2L13 4.8' : 'M8 3v6.2M8 12.6v.2'} /></svg>
        {VERDICT_LABEL[result.verdict]}{edited ? ' (your numbers)' : ''}
      </p>
      <p className="sf-need">
        {loses ? <strong>No margin</strong> : <><strong>{count(result.customers)}</strong> {stream.buyers[result.customers === 1 ? 0 : 1]} {stream.cadence === 'monthly' ? 'paying at once' : 'a month'}</>}
      </p>
      <MonthGrid hours={result.hours} loses={loses} overRows={overRows} />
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
  const detail = useRef<HTMLHeadingElement>(null)
  const compared = useRef(false)

  // The address keeps the three settings and the open stream, so Back and refresh return to them.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.hash.slice(1))
      if (!params.size) return
      setSetup(clampSetup({ hoursPerWeek: params.get('h'), target: params.get('t'), reach: params.get('r') }))
      const stream = getStream(params.get('s') ?? '')
      if (stream) setSelectedId(stream.id)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  function remember(next: Setup, id: StreamId) {
    window.history.replaceState(null, '', `#h=${next.hoursPerWeek}&t=${next.target}&r=${next.reach}&s=${id}`)
  }

  function change(patch: Partial<Setup>) {
    const next = { ...setup, ...patch }
    setSetup(next)
    remember(next, selectedId)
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
  const overRows = Math.min(MAX_OVER_ROWS, Math.max(0, ...results.map(({ result }) =>
    result.verdict === 'loses' ? 0 : Math.ceil(Math.max(0, result.hours.total - result.hours.available) / gridColumns(Math.round(result.hours.available))))))
  const fitting = results.filter((item) => item.result.verdict === 'fits').length

  function select(id: StreamId) {
    setSelectedId(id)
    setCopied('idle')
    remember(setup, id)
    const chosen = results.find((item) => item.stream.id === id)!
    trackClientEvent('stream_opened', { path: '/streams', tool: id, state: chosen.result.verdict })
    requestAnimationFrame(() => detail.current?.focus())
  }

  function edit(key: AssumptionKey, value: string) {
    setEdits({ ...edits, [stream.id]: { ...edits[stream.id], [key]: value } })
    setCopied('idle')
  }

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(streamPlanMarkdown(stream, assumptions, setup))
      setCopied('copied')
      trackClientEvent('stream_plan_copied', { path: '/streams', tool: stream.id })
    } catch {
      setCopied('failed')
    }
  }

  const reachIndex = Math.max(0, REACH_STEPS.findIndex((step) => step >= setup.reach))

  return (
    <>
      <form className="sf-controls" onSubmit={(event) => event.preventDefault()} aria-label="Your month">
        <label>
          <span>Hours you have each week</span>
          <output htmlFor="sf-hours">{setup.hoursPerWeek} h</output>
          <input id="sf-hours" type="range" min={2} max={40} step={1} value={setup.hoursPerWeek}
            aria-valuetext={`${setup.hoursPerWeek} hours a week`}
            onChange={(event) => change({ hoursPerWeek: Number(event.target.value) })} />
        </label>
        <label>
          <span>To clear each month, before tax</span>
          <output htmlFor="sf-target">{euro(setup.target)}</output>
          <input id="sf-target" type="range" min={250} max={10000} step={250} value={setup.target}
            aria-valuetext={`${euro(setup.target)} a month`}
            onChange={(event) => change({ target: Number(event.target.value) })} />
        </label>
        <label>
          <span>Right people reached each month</span>
          <output htmlFor="sf-people">{count(setup.reach)}</output>
          <input id="sf-people" type="range" min={0} max={REACH_STEPS.length - 1} step={1} value={reachIndex}
            aria-valuetext={`${count(setup.reach)} people a month`}
            onChange={(event) => change({ reach: REACH_STEPS[Number(event.target.value)] })} />
        </label>
      </form>

      <section aria-labelledby="sf-compare">
        <div className="sf-bar">
          <h2 id="sf-compare" aria-live="polite">{COUNT_WORDS[fitting]} of the six {fitting === 1 ? 'fits' : 'fit'} this month</h2>
          <ul className="sf-legend" aria-label="What the squares mean. One square is one hour.">
            <li><i className="k-sell" />Selling</li>
            <li><i className="k-serve" />Serving</li>
            <li><i className="k-upkeep" />Upkeep</li>
            <li><i className="k-free" />Free</li>
            <li><i className="k-over" />Over your hours</li>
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
              <div><dt>When you would get there</dt><dd>{rampText(stream, result)}</dd></div>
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
                const invalid = raw.trim() === '' || !validAssumption(field.key, Number(raw.replace(',', '.')))
                const id = `sf-${field.key}`
                return (
                  <label key={field.key} htmlFor={id}>
                    <span>{field.key === 'price' && stream.id === 'comparisons' ? 'Average commission' : field.label}{field.unit && ` (${field.unit})`}</span>
                    <input id={id} inputMode="decimal" autoComplete="off" value={raw} aria-invalid={invalid}
                      aria-describedby={invalid ? `${id}-error` : undefined}
                      onChange={(event) => edit(field.key, event.target.value)} />
                    {invalid && <small id={`${id}-error`}>Enter {count(field.min)} to {count(field.max)}. Using {count(assumptions[field.key], 2)}.</small>}
                  </label>
                )
              })}
            </div>
            {edits[stream.id] && (
              <button type="button" className="sf-text-button" onClick={() => setEdits({ ...edits, [stream.id]: undefined })}>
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

        <div className="sf-take">
          <button type="button" className="cta" onClick={copyPlan}>Copy this plan</button>
          <p role="status">
            {copied === 'copied' ? 'Copied as text, with your numbers and the assumptions.'
              : copied === 'failed' ? 'Your browser blocked copying. Select the text above instead.'
                : 'No account and no email. Your numbers stay in this browser.'}
          </p>
        </div>
      </section>
    </>
  )
}
