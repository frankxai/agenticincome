'use client'

import { useState } from 'react'
import { estimate, example, fields, validField } from '@/lib/paid-community'

const currency = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
const money = (cents: number) => cents !== 0 && Math.abs(cents) < 0.5
  ? (cents < 0 ? 'Loss under €0.01' : 'Under €0.01') : currency.format(cents / 100)

export function Calculator() {
  const [values, setValues] = useState(example)
  const result = estimate(values)
  const stress = estimate(values, 10)
  const bad = fields.filter(([key]) => !validField(key, values[key]))

  return <>
    <div className="ob-toolbar">
      <p>Monthly example</p>
      <a className="pcm-jump" href="#community-result">See result</a>
      <button type="button" onClick={() => setValues(example)}>Reset example</button>
    </div>
    <div className="ob-grid">
      <section className="ob-editor" aria-label="Monthly inputs">
        <div className="ob-pair">
          {fields.map(([key, label]) => {
            const invalid = !validField(key, values[key])
            const whole = key === 'minutes' || key === 'seats'
            return <div key={key} className="ob-field">
              <label htmlFor={key}>{label}</label>
              <input id={key} inputMode={whole ? 'numeric' : 'decimal'} autoComplete="off"
                value={values[key]} aria-invalid={invalid} aria-describedby={invalid ? key + '-error' : undefined}
                onChange={event => setValues({ ...values, [key]: event.target.value })} />
              {invalid && <small id={key + '-error'}>{whole
                ? 'Whole number from ' + (key === 'minutes' ? '1' : '0') + ' to 10000.'
                : 'Enter 0 to 100000 with at most two decimals.'}</small>}
            </div>
          })}
        </div>
        <p className="ob-note">Enter what you keep after tax on sales, refunds and payment fees. Include AI usage in tools or per member, once. Setup includes your initial time. Only displayed amounts are rounded. Inputs stay in this tab.</p>
      </section>
      <section id="community-result" tabIndex={-1} className="ob-paper" aria-label="Monthly result" aria-live="polite" aria-atomic="true">
        <div className="ob-paper-head"><span>Monthly result</span><span>Scenario only</span></div>
        {result && stress ? <div className="ob-paper-body">
          <h2>{result.threshold === null ? 'No positive margin per member'
            : result.threshold > result.capacity ? 'Break-even is out of reach'
            : !result.feasible ? 'Over your time budget'
            : result.balance < 0 ? 'Below break-even' : 'Within budget'}</h2>
          <p className="ob-buyer">
            {result.threshold === null ? 'Reprice or reduce delivery cost before adding members.'
              : <>Break-even at <strong>{result.threshold}</strong> paying members. You have time for <strong>{result.capacity}</strong>.</>}
          </p>
          <div className="pcm-usage">
            <p>{result.hours.toFixed(2)} of {values.budget} hours used</p>
            <div className="ob-bar" aria-hidden="true">
              <span className={result.feasible ? 'pcm-fit' : 'ob-bar-loss'}
                style={{ width: (result.hours === 0 ? 0 : Math.min(100, result.hours / Number(values.budget.replace(',', '.')) * 100)) + '%' }} />
            </div>
          </div>
          <div className="ob-ledger">
            <div className="ob-value">{money(result.balance)} <small>after labour, before setup</small></div>
            <dl className="ob-figures">
              <div><dt>Per member</dt><dd>{money(result.contribution)}</dd></div>
              <div><dt>Fixed cost</dt><dd>{money(result.fixed)}</dd></div>
              <div><dt>Members</dt><dd>{result.seats}</dd></div>
            </dl>
          </div>
          <div className="ob-test">
            <h3>Setup recovery</h3>
            <p>{!result.feasible ? 'The schedule cannot support these seats. Reduce the group size or reserve more hours.'
              : result.payback === 0 ? 'No setup cost entered.'
              : result.payback === null ? 'No monthly surplus to recover setup costs.'
              : money(result.setup) + ' recovered in ' + result.payback + (result.payback === 1 ? ' month' : ' months') + ' at constant membership and cost.'}</p>
          </div>
          <div className="ob-test">
            <h3>What if each member takes ten minutes longer?</h3>
            <p>At {stress.minutes} minutes each, you can serve {stress.capacity}.
              {stress.threshold === null ? ' Each member leaves zero or less after delivery.'
                : ' Break-even takes ' + stress.threshold + ' paying members.'}
              {!stress.feasible && ' Your planned workload exceeds the available hours.'}</p>
          </div>
        </div> : <div className="ob-empty">Check {bad.map(([, label]) => label).join(', ')}. Your other inputs are preserved.</div>}
      </section>
    </div>
  </>
}
