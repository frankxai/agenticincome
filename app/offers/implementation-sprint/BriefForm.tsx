'use client'

import { useRef, useState, type FormEvent } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { HELP_ADDRESS } from '@/lib/site-review/text'
import { ACTIONS, briefMailto, briefText, EMPTY_BRIEF, LIMITS, missingFromBrief, STARTS, type SprintBrief } from '@/lib/sprint-brief'

const PROBLEM = { offer: 'Say what you sell, in a few words.', action: 'Choose what a visitor should do.' }

export function BriefForm() {
  const [brief, setBrief] = useState<SprintBrief>(EMPTY_BRIEF)
  const [tried, setTried] = useState(false)
  const [notice, setNotice] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const missing = missingFromBrief(brief)
  const wrong = (key: 'offer' | 'action') => tried && missing.includes(key)

  const set = (key: keyof SprintBrief) => (event: { target: { value: string } }) => {
    setNotice('')
    setBrief((now) => ({ ...now, [key]: event.target.value }))
  }

  function ready() {
    setTried(true)
    if (missing.length === 0) return true
    form.current?.querySelector<HTMLElement>(`[name="${missing[0]}"]`)?.focus()
    return false
  }

  // Only the fact of the click is counted. The brief and its mail link never go to analytics.
  function openMail(event: FormEvent) {
    event.preventDefault()
    if (!ready()) return
    trackClientEvent('implementation_request_clicked', { source: 'sprint-brief-email' })
    window.location.href = briefMailto(brief)
    setNotice(`Your email program should have opened. If it did not, copy the brief and send it to ${HELP_ADDRESS}.`)
  }

  async function copy() {
    if (!ready()) return
    trackClientEvent('implementation_request_clicked', { source: 'sprint-brief-copy' })
    try {
      await navigator.clipboard.writeText(briefText(brief))
      setNotice(`Brief copied. Send it to ${HELP_ADDRESS}.`)
    } catch {
      setNotice('Copying is blocked in this browser. Select the letter and copy it by hand.')
    }
  }

  return (
    <div className="ps-desk">
      <form ref={form} onSubmit={openMail} noValidate>
        <label htmlFor="ps-offer">What do you sell?</label>
        <textarea id="ps-offer" name="offer" rows={3} maxLength={LIMITS.offer} value={brief.offer} onChange={set('offer')}
          required aria-invalid={wrong('offer')} aria-describedby={wrong('offer') ? 'ps-offer-problem' : undefined} />
        {wrong('offer') && <p id="ps-offer-problem" className="ps-problem">{PROBLEM.offer}</p>}

        <fieldset aria-describedby={wrong('action') ? 'ps-action-problem' : undefined}>
          <legend>What should a visitor do?</legend>
          <div className="ps-choices">
            {ACTIONS.map((action) => (
              <label key={action}>
                <input type="radio" name="action" value={action} checked={brief.action === action} onChange={set('action')} required />
                {action}
              </label>
            ))}
          </div>
          {wrong('action') && <p id="ps-action-problem" className="ps-problem">{PROBLEM.action}</p>}
        </fieldset>

        <label htmlFor="ps-page">Where is the page today? <span>Optional</span></label>
        <input id="ps-page" name="page" type="text" inputMode="url" autoComplete="url" spellCheck={false} maxLength={LIMITS.page} value={brief.page} onChange={set('page')} />

        <label htmlFor="ps-stops">What stops buyers now? <span>Optional</span></label>
        <textarea id="ps-stops" name="stops" rows={3} maxLength={LIMITS.stops} value={brief.stops} onChange={set('stops')} />

        <label htmlFor="ps-start">When do you want to start? <span>Optional</span></label>
        <select id="ps-start" name="start" value={brief.start} onChange={set('start')}>
          <option value="">Choose a time</option>
          {STARTS.map((start) => <option key={start}>{start}</option>)}
        </select>

        <div className="ps-send">
          <button type="submit" className="cta">Open it in my email</button>
          <button type="button" className="ps-copy" onClick={() => void copy()}>Copy the brief</button>
        </div>
        <p className="ps-small" role="status">{notice}</p>
        <p className="ps-small">Leave customer data and passwords out. You can also use <a href="https://www.frankx.ai/work-with-me" onClick={() => trackClientEvent('implementation_request_clicked', { source: 'sprint-form', href: 'https://www.frankx.ai/work-with-me' })}>the contact form on frankx.ai</a>.</p>
      </form>

      <div className="ps-letter" role="region" aria-label="Your email so far">
        <p className="ps-to"><span>To</span> {HELP_ADDRESS}</p>
        <p className="ps-to"><span>Subject</span> Page sprint</p>
        <p className="ps-body">{briefText({ ...brief, offer: brief.offer.trim() || '…', action: brief.action || '…' })}</p>
      </div>
    </div>
  )
}
