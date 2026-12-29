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
        <label className="bp-days">
          <span>Days that pass</span>
          <output htmlFor="bp-days">{days}</output>
          <input id="bp-days" type="range" min={0} max={120} step={1} value={days}
            aria-valuetext={`${days} days`}
            onChange={(event) => {
              const next = Number(event.target.value)
              setDays(next)
              // Going back in time also undoes a later reading.
              setReadOn(Object.fromEntries(Object.entries(readOn).filter(([, day]) => day <= next)))
              touch()
            }} />
        </label>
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
      <div className="bp-reader" aria-live="polite">
        <p className="bp-reader-label">What your reader sees</p>
        <p className="bp-reader-title">Voice studio is our pick for long narration.</p>
        {voice.call === 'use' ? (
          <>
            <p className="bp-disclosure">We earn 24% for 12 months if you subscribe through this link. A free alternative is listed below it.</p>
            <p className="bp-link">Try Voice studio (paid link)</p>
          </>
        ) : (
          <>
            <p className="bp-disclosure">No commission is stated, because nobody has checked it lately.</p>
            <p className="bp-link">Voice studio (plain link)</p>
          </>
        )}
        <p className="bp-reader-note">The recommendation stays the same either way.</p>
      </div>
    </div>
  )
}
