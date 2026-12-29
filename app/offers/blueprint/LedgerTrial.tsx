'use client'

import { useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { LEDGER_COPY, ledgerCall, sampleLedger } from '@/lib/ledger-check'

export function LedgerTrial() {
  const [days, setDays] = useState(0)
  const [readOn, setReadOn] = useState<Record<string, number>>({})
  const used = useRef(false)

  const rows = sampleLedger.map((row) => {
    const age = readOn[row.tool] === undefined ? row.age + days : days - readOn[row.tool]
    return { ...row, age, call: ledgerCall({ ...row, age }) }
  })
  const voice = rows[0]

  function touch() {
    if (used.current) return
    used.current = true
    trackClientEvent('blueprint_trial_used', { path: '/offers/blueprint' })
  }

  return (
    <div className="bp-trial">
      <div className="bp-ledger">
        <div className="bp-days">
          <label htmlFor="bp-days">Days that pass</label>
          <span aria-hidden="true">{days}</span>
          <input id="bp-days" type="range" min={0} max={120} step={1} value={days}
            aria-valuetext={`${days} days`}
            onChange={(event) => {
              const next = Number(event.target.value)
              setDays(next)
              // Going back in time also undoes a later reading.
              setReadOn(Object.fromEntries(Object.entries(readOn).filter(([, day]) => day <= next)))
              touch()
            }} />
        </div>
        <ul>
          {rows.map((row) => (
            <li key={row.tool} data-call={row.call}>
              <div>
                <strong>{row.tool}</strong>
                <span>{row.terms}. {row.windowDays === null ? 'Click window not published.' : `Clicks count for ${row.windowDays} days.`}</span>
                <span>Terms read {row.age === 0 ? 'today' : `${row.age} ${row.age === 1 ? 'day' : 'days'} ago`}</span>
              </div>
              <div className="bp-call" tabIndex={-1}>
                <strong>{LEDGER_COPY[row.call].label}</strong>
                <span>{LEDGER_COPY[row.call].why}</span>
                {row.call === 'reread' && (
                  <button type="button" onClick={(event) => {
                    // The button leaves the page, so hand focus to the verdict it changed.
                    event.currentTarget.parentElement?.focus()
                    setReadOn({ ...readOn, [row.tool]: days })
                    touch()
                  }}>
                    I read them today<span className="sr-only">: {row.tool}</span>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="bp-side">
        <p>What your reader sees</p>
        <div className="bp-reader">
          <p className="bp-reader-title">Voice studio is our pick for long narration.</p>
          {voice.call === 'use' && <p>We earn 24% for 12 months if you subscribe through this link.</p>}
          <p className="bp-link">{voice.call === 'use' ? 'Try Voice studio (paid link)' : 'Try Voice studio'}</p>
          <p>Best free option: Open narrator. Setup takes about an hour.</p>
        </div>
        <p aria-live="polite">
          {voice.call === 'use'
            ? 'The terms were read recently, so the page can state the commission and use the paid link.'
            : 'The terms are more than 90 days old, so the commission line and the paid link come off. The recommendation stays.'}
        </p>
      </div>
    </div>
  )
}
