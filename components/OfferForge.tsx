'use client'

import { useState } from 'react'
import { buildOfferSheet, formats, personas, sheetToText, type OfferInput } from '@/lib/offer-forge'

const start: OfferInput = {
  persona: 'solo-operator',
  pain: 'I have the tools but no working loop',
  outcome: 'one agent-run offer working in 30 days',
  format: 'playbook',
  hours: '0',
}

export function OfferForge() {
  const [input, setInput] = useState(start)
  const [copied, setCopied] = useState(false)
  const sheet = buildOfferSheet(input)
  const update = (patch: Partial<OfferInput>) => { setCopied(false); setInput(previous => ({ ...previous, ...patch })) }

  async function copy() {
    if (!sheet.valid) return
    try { await navigator.clipboard.writeText(sheetToText(sheet)); setCopied(true) } catch { setCopied(false) }
  }

  return (
    <div className="ob-grid">
      <section className="ob-editor" aria-label="Offer inputs">
        <h2>Describe the offer</h2>
        <p className="ob-note mb-5">Everything stays in this tab. Nothing is sent.</p>
        <div className="ob-field"><label htmlFor="persona">Who is it for</label>
          <select id="persona" value={input.persona} onChange={e => update({ persona: e.target.value })}>{personas.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
        <div className="ob-field"><label htmlFor="pain">Their problem, in their words</label>
          <textarea id="pain" rows={2} maxLength={280} value={input.pain} onChange={e => update({ pain: e.target.value })} /></div>
        <div className="ob-field"><label htmlFor="outcome">What they can do afterwards</label>
          <textarea id="outcome" rows={2} maxLength={280} value={input.outcome} onChange={e => update({ outcome: e.target.value })} />
          <small>Name a capability. Leave out money and guarantees.</small></div>
        <div className="ob-field"><label htmlFor="format">Format</label>
          <select id="format" value={input.format} onChange={e => update({ format: e.target.value })}>{formats.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
        <div className="ob-field"><label htmlFor="hours">Your hours per month for this offer</label>
          <input id="hours" type="text" inputMode="decimal" autoComplete="off" value={input.hours} onChange={e => update({ hours: e.target.value })} />
          <small>Enter 0 if agents deliver everything.</small></div>
      </section>

      <section className="ob-paper self-start" aria-label="Offer sheet">
        <div className="p-5 sm:p-8" aria-live="polite">
        <h2>Offer sheet</h2>
        {!sheet.valid ? <p role="alert">{sheet.reason}</p> : (
          <>
            <p><strong>Promise.</strong> {sheet.promise}</p>
            <p><strong>Main objection.</strong> {sheet.objection}. {sheet.answer}</p>
            <p><strong>Format.</strong> {sheet.format}. Price band: {sheet.band}. {sheet.humanTime}</p>
            <h3>Calls to action</h3>
            <ul>{sheet.ctas.map(item => <li key={item}>{item}</li>)}</ul>
            <h3>Waitlist questions</h3>
            <ul>{sheet.waitlist.map(item => <li key={item}>{item}</li>)}</ul>
            <h3>Do not claim</h3>
            <ul>{sheet.avoid.map(item => <li key={item}>{item}</li>)}</ul>
            {sheet.warnings.length > 0 && <div role="status"><h3>Check</h3><ul>{sheet.warnings.map(item => <li key={item}>{item}</li>)}</ul></div>}
            <button type="button" className="ob-primary mt-6" onClick={copy}>{copied ? 'Copied' : 'Copy the sheet'}</button>
          </>
        )}
        </div>
      </section>
    </div>
  )
}
