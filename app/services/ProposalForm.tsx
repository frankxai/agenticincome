'use client'

import { useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { addition, buildProposal, LIMITS, missing, proposalMailto, proposalText, START_TIMES, type Request } from '@/lib/proposal'
import { priceOf, SERVICES, type ServiceId } from '@/lib/services'
import { HELP_ADDRESS } from '@/lib/site-review/text'
import { draft } from './draft'

const PROBLEM = { services: 'Choose at least one service.', goal: 'Say what you want built or changed, in a few words.' }

export function ProposalForm() {
  const request = useSyncExternalStore(draft.listen, draft.read, draft.empty)
  const [tried, setTried] = useState(false)
  const [notice, setNotice] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const gaps = missing(request)
  const wrong = (key: 'services' | 'goal') => tried && gaps.includes(key)
  const proposal = buildProposal(request)
  const extra = addition(request.services)

  const change = (next: Partial<Request>) => { setNotice(''); draft.change(next) }
  const toggle = (id: ServiceId) => change({
    services: request.services.includes(id) ? request.services.filter((item) => item !== id) : [...request.services, id],
  })

  function ready() {
    setTried(true)
    if (gaps.length === 0) return true
    form.current?.querySelector<HTMLElement>(`[name="${gaps[0]}"]`)?.focus()
    return false
  }

  // Only the fact of the click is counted. What the visitor wrote never goes to analytics.
  function openMail(event: FormEvent) {
    event.preventDefault()
    if (!ready()) return
    trackClientEvent('implementation_request_clicked', { source: 'proposal-email' })
    window.location.href = proposalMailto(request)
    setNotice(`Your email program should have opened. If it did not, copy the proposal and send it to ${HELP_ADDRESS}.`)
  }

  async function copy() {
    if (!ready()) return
    trackClientEvent('implementation_request_clicked', { source: 'proposal-copy' })
    try {
      await navigator.clipboard.writeText(proposalText(request))
      setNotice(`Proposal copied. Share it with your team, or send it to ${HELP_ADDRESS}.`)
    } catch {
      setNotice('Copying is blocked in this browser. Select the document and copy it by hand.')
    }
  }

  return (
    <div className="sv-desk">
      <form id="sv-form" ref={form} onSubmit={openMail} noValidate>
        <fieldset aria-describedby={wrong('services') ? 'sv-services-problem' : undefined}>
          <legend>What do you need?</legend>
          {SERVICES.map((service) => (
            <label key={service.id} className="sv-pick">
              <input type="checkbox" name="services" checked={request.services.includes(service.id)} onChange={() => toggle(service.id)} />
              <span><b>{service.name}</b>{service.time}</span>
            </label>
          ))}
          {wrong('services') && <p id="sv-services-problem" className="sv-problem">{PROBLEM.services}</p>}
        </fieldset>

        <label htmlFor="sv-goal">What do you want built or changed?</label>
        <textarea id="sv-goal" name="goal" rows={3} maxLength={LIMITS.goal} value={request.goal} onChange={(event) => change({ goal: event.target.value })}
          required aria-invalid={wrong('goal')} aria-describedby={wrong('goal') ? 'sv-goal-problem' : undefined} />
        {wrong('goal') && <p id="sv-goal-problem" className="sv-problem">{PROBLEM.goal}</p>}

        <label htmlFor="sv-name">Company <span>Optional</span></label>
        <input id="sv-name" name="name" autoComplete="organization" maxLength={LIMITS.name} value={request.name} onChange={(event) => change({ name: event.target.value })} />

        <label htmlFor="sv-site">Your website or repository <span>Optional</span></label>
        <input id="sv-site" name="site" inputMode="url" autoComplete="url" spellCheck={false} maxLength={LIMITS.site} value={request.site} onChange={(event) => change({ site: event.target.value })} />

        <label htmlFor="sv-start">When do you want to start? <span>Optional</span></label>
        <select id="sv-start" name="start" value={request.start} onChange={(event) => change({ start: event.target.value })}>
          <option value="">Choose a time</option>
          {START_TIMES.map((start) => <option key={start}>{start}</option>)}
        </select>

        <p className="sv-small">Up to {LIMITS.goal} characters about the work. Leave customer data and passwords out.</p>
      </form>

      <a href="#sv-doc" className="sv-running"><span>{proposal.total.join(' · ') || 'Choose a service'}</span>Read my proposal</a>

      <article id="sv-doc" className="sv-doc" aria-label="Your proposal so far">
        <header>
          <h3>{proposal.title}</h3>
          <p>{proposal.goal || 'What you want built or changed appears here.'}</p>
          {proposal.facts.map((fact) => <p key={fact} className="sv-fact">{fact}</p>)}
        </header>
        {proposal.parts.map((part) => (
          <section key={part.id}>
            <h4><span>{part.name}</span><span>{priceOf(part)}</span></h4>
            <p className="sv-fact">{part.time}</p>
            <h5>You get</h5>
            <ul>{part.gets.map((item) => <li key={item}>{item}</li>)}</ul>
            <div className="sv-pair">
              <div><h5>We need</h5><ul>{part.needs.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <div><h5>It is finished when</h5><ul>{part.done.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
          </section>
        ))}
        {extra && (
          <aside className="sv-extra" aria-label="You could add">
            <div><h4>You could add: {extra.service.name}</h4><p className="sv-fact">{extra.why} {priceOf(extra.service)}.</p></div>
            <button type="button" className="sv-copy" onClick={() => toggle(extra.service.id)}>Add it</button>
          </aside>
        )}
        <footer>
          {proposal.off && <p className="sv-off"><span>Written check, taken off</span><span>{proposal.off}</span></p>}
          <div className="sv-total">
            <p>Price, excluding VAT</p>
            <div>{proposal.total.map((line) => <strong key={line}>{line}</strong>)}{proposal.total.length === 0 && <strong>Choose a service</strong>}</div>
          </div>
          {proposal.credit && <p className="sv-fact">{proposal.credit}</p>}
          <div className="sv-send">
            <button type="submit" form="sv-form" className="cta">Open it in my email</button>
            <button type="button" className="sv-copy" onClick={() => void copy()}>Copy it</button>
          </div>
          <p role="status">{notice}</p>
          <p className="sv-fact">No email program? Copy it and send it to {HELP_ADDRESS}.</p>
          <ol>{proposal.next.map((item) => <li key={item}>{item}</li>)}</ol>
        </footer>
      </article>
    </div>
  )
}
