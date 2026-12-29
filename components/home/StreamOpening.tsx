'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { saveTextFile } from '@/lib/save-file'
import {
  DEFAULT_SETUP, REACH_STEPS, SETUP_LIMITS, euro, evaluateStream, explain, fitSentence, strain, streamPlanMarkdown, streams, verdictText, whatWouldFit, writeAddress,
  type Setup, type Stream, type StreamId, type StreamResult,
} from '@/lib/streams'
import { emptyBrief, testBriefMarkdown } from '@/lib/test-brief'
import './home-streams.css'

const count = (value: number) => new Intl.NumberFormat('en-IE').format(value)

/** Bars share one line: 1 is all of the visitor's month. Past one and a half the bar runs off the edge. */
const EDGE = 1.5
const ratio = (needed: number, available: number) => (available > 0 ? needed / available : EDGE)

function Bar({ value, kind }: { value: number; kind: 'hours' | 'people' }) {
  const inside = Math.min(value, 1) / EDGE
  const over = (Math.min(value, EDGE) - 1) / EDGE
  return (
    <span className={`hs-bar is-${kind}`}>
      <i style={{ transform: `scaleX(${inside.toFixed(4)})` }} />
      {over > 0 && <b style={{ width: `${(over * 100).toFixed(2)}%` }} />}
    </span>
  )
}

/** What the month asks for. A stream that is short names the gap, because a long bar is cut off at the edge. */
function need(stream: Stream, result: StreamResult) {
  if (result.verdict === 'reach') return `Needs ${count(result.people.needed)} people`
  if (result.verdict === 'both') return `${count(result.hours.total)} h, ${count(result.people.needed)} people`
  if (result.verdict === 'time') return `Needs ${count(result.hours.total)} hours a month`
  return `${count(result.customers)} ${stream.buyers[result.customers === 1 ? 0 : 1]} ${stream.cadence === 'monthly' ? 'at once' : 'a month'}`
}

/** The seven days exactly as the downloaded file has them. */
const sevenDays = testBriefMarkdown(emptyBrief)
  .split('\n')
  .filter((row) => row.startsWith('- [ ] Day'))
  .map((row) => {
    const [, day, text] = row.match(/^- \[ \] (Days? [^:]+): (.+?)(?: Keep: .+)?$/)!
    return { day, text }
  })

export function StreamOpening() {
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP)
  const [picked, setPicked] = useState<StreamId | null>(null)
  const [saved, setSaved] = useState(false)
  const [touched, setTouched] = useState(false)
  const opening = useRef<HTMLElement>(null)
  const compared = useRef(false)

  const results = useMemo(() => streams.map((stream) => ({ stream, result: evaluateStream(stream.cadence, stream.assumptions, setup) })), [setup])
  const fitting = results.filter((item) => item.result.verdict === 'fits').length
  // Until the visitor picks a row, the plan follows the first stream that fits, or else the closest one.
  const best = results.find((item) => item.result.verdict === 'fits') ?? results.reduce((a, b) => strain(b.result) < strain(a.result) ? b : a)
  const { stream, result } = results.find((item) => item.stream.id === picked) ?? best
  const selectedId = stream.id
  const planner = `/streams#${writeAddress(setup, selectedId, {})}`
  const reachIndex = REACH_STEPS.findIndex((step) => step === setup.reach)

  function change(patch: Partial<Setup>) {
    setSetup({ ...setup, ...patch })
    setTouched(true)
    setSaved(false)
    if (compared.current) return
    compared.current = true
    // The motion layer answers the first change with one lift of the light behind the board.
    opening.current?.dispatchEvent(new CustomEvent('streams:answer'))
    trackClientEvent('streams_compared', { path: '/' })
  }

  function select(id: StreamId) {
    setPicked(id)
    setSaved(false)
    trackClientEvent('stream_opened', { path: '/', tool: id, state: results.find((item) => item.stream.id === id)!.result.verdict })
  }

  function download() {
    saveTextFile(`income-stream-${stream.id}.md`, `${streamPlanMarkdown(stream, stream.assumptions, setup)}\n${testBriefMarkdown(emptyBrief)}`)
    setSaved(true)
    trackClientEvent('stream_plan_copied', { path: '/', tool: stream.id })
  }

  const sliders = [
    { id: 'hs-hours', label: 'Hours a week', value: String(setup.hoursPerWeek), say: `${setup.hoursPerWeek} hours a week`, ...SETUP_LIMITS.hoursPerWeek, at: setup.hoursPerWeek, patch: (v: number): Partial<Setup> => ({ hoursPerWeek: v }) },
    { id: 'hs-target', label: 'Target a month', value: euro(setup.target), say: `${euro(setup.target)} a month`, ...SETUP_LIMITS.target, at: setup.target, patch: (v: number): Partial<Setup> => ({ target: v }) },
    { id: 'hs-reach', label: 'People reached', value: count(setup.reach), say: `${count(setup.reach)} people a month`, min: 0, max: REACH_STEPS.length - 1, step: 1, at: reachIndex, patch: (v: number): Partial<Setup> => ({ reach: REACH_STEPS[v] }) },
  ]

  return (
    <>
      <section ref={opening} id="your-month" className="cine-opening" data-scene="opening">
        <div className="cine-bleed" aria-hidden="true" />
        <div className="cine-opening-grid hs-stage">
          <div>
            <h1 className="assembly-title">
              Build the AI revenue stream <span>that fits your life.</span>
            </h1>
            <p className="assembly-sub">
              Set your hours, your target and your reach. See which of six business models fit, then take a free plan to test one in seven days.
            </p>
            <div className="assembly-actions">
              <a href="#your-plan" className="cta">Build my free plan</a>
              <Link href="/offers/implementation-sprint" className="cta-secondary">Scope an implementation</Link>
            </div>
            <p className="hs-note">
              The plan needs no account and no email. An implementation is us building it for you. Already have an offer? <Link href="/workbench/offer-brief">Draft its brief</Link>
            </p>
          </div>

          <div className="hs-board" data-cine="object" role="group" aria-label="Compare six income streams">
            <div className="hs-sliders">
              {sliders.map((s) => (
                <div key={s.id}>
                  <label htmlFor={s.id}>{s.label}</label>
                  <output htmlFor={s.id} aria-hidden="true">{s.value}</output>
                  <input id={s.id} type="range" min={s.min} max={s.max} step={s.step} value={s.at} aria-valuetext={s.say}
                    style={{ '--at': `${((s.at - s.min) / (s.max - s.min)) * 100}%` } as React.CSSProperties}
                    onChange={(event) => change(s.patch(Number(event.target.value)))} />
                </div>
              ))}
            </div>

            <div className="hs-head">
              <p className="hs-count" aria-live="polite">{fitSentence(fitting)}</p>
              <p className="hs-key"><span className="is-hours">Hours</span><span className="is-people">People</span><span className="is-line">Your limit</span></p>
            </div>

            <ul className="hs-rows">
              {results.map((item) => {
                const { verdict, hours, people } = item.result
                return (
                  <li key={item.stream.id} data-verdict={verdict}>
                    <button type="button" aria-pressed={item.stream.id === selectedId} onClick={() => select(item.stream.id)}>
                      <span className="hs-name">{item.stream.name}</span>
                      <span className="hs-verdict">{verdictText(item.result)}</span>
                      <span className="hs-need">{need(item.stream, item.result)}</span>
                      <span className="hs-track" aria-hidden="true">
                        <Bar kind="hours" value={ratio(hours.total, hours.available)} />
                        <Bar kind="people" value={ratio(people.needed, people.available)} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="hs-foot">
              {fitting === 0 ? <><strong>Closest: {best.stream.name.toLowerCase()}.</strong> {whatWouldFit(best.stream, best.stream.assumptions, setup)} </> : 'Pick a row to change your plan. '}
              Prices and hours are our guesses, before tax.
            </p>
          </div>
        </div>
        <div className="cine-opening-foot" aria-hidden="true">
          <span>01</span>
          <span>your month</span>
          <i />
          <span>scroll to read your plan</span>
        </div>
      </section>

      <section id="your-plan" className="hs-plan" aria-labelledby="your-plan-title">
        <header>
          <div>
            <div className="kicker">Your free plan</div>
            <h2 id="your-plan-title" className="display-h2">Know what to do on day one, and when to stop.</h2>
            {touched
              ? <p>These pages use your numbers: {setup.hoursPerWeek} hours a week, {euro(setup.target)} a month and {count(setup.reach)} people. <a href="#your-month">Change them</a></p>
              : <p>This is an example for {setup.hoursPerWeek} hours a week, {euro(setup.target)} a month and {count(setup.reach)} people. <a href="#your-month">Set your own numbers</a></p>}
          </div>
          <div className="hs-take">
            <label htmlFor="hs-stream">Plan for</label>
            <select id="hs-stream" value={selectedId} onChange={(event) => select(event.target.value as StreamId)}>
              {streams.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <button type="button" className="cta" onClick={download}>Download this plan</button>
            <Link href={planner} className="cta-secondary">Add your buyer and prices</Link>
            <p role="status">{saved ? 'Saved to your downloads.' : 'One Markdown file. Your numbers stay in this browser.'}</p>
          </div>
        </header>

        <div className="hs-pages">
          <article className="hs-page" aria-label="First page of the plan">
            <p className="hs-page-mark">Agentic Income plan</p>
            <h3>{stream.name}</h3>
            <p className="hs-page-lead">{explain(stream, result)}</p>
            <dl>
              <div><dt>Kept from each {stream.buyers[0]}</dt><dd>{euro(Math.round(result.contribution * 100) / 100)}</dd></div>
              <div><dt>Hours a month</dt><dd>{count(result.hours.total)} <small>of {count(result.hours.available)}</small></dd></div>
              <div><dt>People to reach</dt><dd>{count(result.people.needed)} <small>of {count(result.people.available)}</small></dd></div>
              <div><dt>Before the first sale</dt><dd>{result.firstSaleWeeks} <small>{result.firstSaleWeeks === 1 ? 'week' : 'weeks'}</small></dd></div>
            </dl>
            <ol>
              {stream.stages.map((stage) => <li key={stage.name}><strong>{stage.name}</strong><span>{stage.text}</span></li>)}
            </ol>
          </article>

          <article className="hs-page" aria-label="Second page of the plan">
            <p className="hs-page-mark">Seven-day test</p>
            <h3>Test it before you build it</h3>
            <ul>
              {sevenDays.map((item) => <li key={item.day}><strong>{item.day}</strong><span>{item.text}</span></li>)}
            </ul>
            <div className="hs-stop">
              <h4>Stop when</h4>
              <p>{stream.stop}</p>
            </div>
            <p className="hs-page-end">The file also holds buyer questions, a one-page offer, an evidence log and a cost check. It is arithmetic on assumptions and does not forecast income.</p>
          </article>
        </div>
      </section>
    </>
  )
}
