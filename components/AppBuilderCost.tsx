'use client'

import { useState } from 'react'
import { builders, costOfBuild, emptyReceipt, lowestAccepted, type Builder, type BuildReceipt } from '@/lib/app-builder-cost'

const fields = [
  ['price', 'Credit-bearing plan or pack price', 'Use the amount paid for the allowance. Enter 0 for a free allocation.'],
  ['allowance', 'Credits granted', 'Match the pack or billing period above.'],
  ['units', 'Included credits consumed', 'Use the balance difference for this workload, including retries.'],
  ['charges', 'Separately billed build costs', 'Include model charges, paid overages and directly allocated fees exactly once.'],
  ['hosting', 'Hosting cost', 'Choose one hosting period for every builder. Include any billable runtime.'],
  ['minutes', 'Hands-on minutes', 'Include prompting, intervention, fixes and verification.'],
  ['hourly', 'Value of one working hour', 'Use the same hourly rate for every run.'],
] as const

function initialReceipts() {
  return Object.fromEntries(builders.map(name => [name, { ...emptyReceipt }])) as Record<Builder, BuildReceipt>
}

export function AppBuilderCost() {
  const [receipts, setReceipts] = useState(initialReceipts)
  const [name, select] = useState<Builder>('Replit')
  const [currency, setCurrency] = useState('USD')
  const active = receipts[name]
  const result = costOfBuild(active)
  const lowest = lowestAccepted(receipts)
  const money = (amount: number, digits = 2) => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: digits }).format(amount)

  function update(patch: Partial<BuildReceipt>) {
    setReceipts(previous => ({ ...previous, [name]: { ...previous[name], ...patch } }))
  }
  function download() {
    const runs = builders.map(builder => ({ builder, input: receipts[builder], result: costOfBuild(receipts[builder]) }))
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, currency, runs }, null, 2)], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'app-builder-costs.v1.json'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="ob-grid">
      <section id="receipt" className="ob-editor" aria-label="Build receipt">
        <h2>Enter a build receipt</h2>
        <p className="ob-note mb-5">Figures stay in this tab. Use one currency for all receipts. Changing its label does not convert amounts.</p>
        <a href="#comparison" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 md:hidden">View cost comparison</a>
        <div className="ob-pair">
          <div className="ob-field"><label htmlFor="builder">Builder</label><select id="builder" value={name} onChange={e => select(e.target.value as Builder)}>{builders.map(item => <option key={item}>{item}</option>)}</select></div>
          <div className="ob-field"><label htmlFor="currency">Currency</label><select id="currency" value={currency} onChange={e => setCurrency(e.target.value)}>{['USD', 'EUR', 'GBP'].map(item => <option key={item}>{item}</option>)}</select></div>
        </div>
        <div className="ob-field"><label htmlFor="billing">Billing basis</label><select id="billing" value={active.billing} onChange={e => update({ billing: e.target.value as BuildReceipt['billing'] })}><option value="credits">Metered credit allowance</option><option value="direct">Direct billing or allocated fee</option></select></div>
        {fields.filter(([key]) => active.billing === 'credits' || !['price', 'allowance', 'units'].includes(key)).map(([key, label, help]) => (
          <div className="ob-field" key={key}>
            <label htmlFor={key}>{label}</label>
            <input id={key} aria-describedby={key + '-help'} type="text" inputMode="decimal" autoComplete="off" value={active[key]} onChange={e => update({ [key]: e.target.value })} />
            <small id={key + '-help'}>{help}</small>
          </div>
        ))}
        <div className="ob-field"><label htmlFor="outcome">Acceptance tests</label><select id="outcome" value={active.outcome} onChange={e => update({ outcome: e.target.value as BuildReceipt['outcome'] })}><option value="untested">Untested</option><option value="passed">Passed every required check</option><option value="failed">Failed one or more checks</option></select></div>
      </section>
      <section id="comparison" className="ob-paper self-start" aria-label="Cost comparison">
        <div className="p-5 sm:p-8">
          <p className="font-mono text-sm text-muted">{name} · {currency}</p>
          <h2 className="mt-2">Cost to deliver</h2>
          <div aria-live="polite" aria-atomic="true">
            {result.valid ? <>
              <p className="ob-value">{money(result.total)}</p>
              <dl className="grid gap-2 text-sm">
                {([['Cost per included credit', result.unitRate === null ? 'Direct billing' : money(result.unitRate, 6)], ['Allocated credits', money(result.allocated)], ['Separate charges and hosting', money(result.external)], ['Human time', money(result.labour)]] as const).map(([label, value]) => <div key={label} className="flex justify-between gap-4"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </> : <p className="mt-4 text-muted">{result.reason}</p>}
          </div>
          <h3 className="mt-9">Side by side</h3>
          <ul className="mt-3 divide-y divide-border">
            {builders.map(builder => {
              const run = receipts[builder]
              const cost = costOfBuild(run)
              return <li className="flex flex-wrap justify-between gap-x-4 py-3 text-sm" key={builder}>
                <span>{builder} <span className="text-muted">· {run.outcome}</span></span>
                <span className="font-mono">{cost.valid ? money(cost.total) : 'Incomplete'}</span>
              </li>
            })}
          </ul>
          <p className="ob-note">{lowest.length ? 'Lowest cost among your accepted runs, to the nearest cent: ' + lowest.join(' and ') + '.' : 'Complete two receipts that passed the same checks to compare accepted builds.'}</p>
          <button className="ob-primary mt-6" type="button" onClick={download}>Download your receipts</button>
        </div>
      </section>
    </div>
  )
}
