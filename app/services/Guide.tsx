'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { EmailCapture } from '@/components/EmailCapture'
import { TrackedLink } from '@/components/TrackedLink'
import { trackClientEvent } from '@/lib/client-analytics'
import {
  answersFromSearch, ASK, buildFile, CASES, findCase, firstScreen, goalFrom, hoursInWords, monthlyHours, MOST, NEEDS, NEVER, nextSteps, searchFromAnswers,
  type Answers, type Details, type Need, type NextStep,
} from '@/lib/first-fix'
import { CHECK_CREDIT_DAYS, CREDITED, priceOf, SERVICES } from '@/lib/services'
import { details as store, startProposal } from './draft'

function subscribe(refresh: () => void) {
  window.addEventListener('popstate', refresh)
  return () => window.removeEventListener('popstate', refresh)
}

/** The two choices live in the address, so Back, refresh and a shared link all work. */
function goTo(answers: Answers) {
  window.history.pushState(null, '', window.location.pathname + searchFromAnswers(answers))
  window.dispatchEvent(new PopStateEvent('popstate'))
}

type Free = { text: string; href?: string; link?: string }
const FREE: Record<Need, Free> = {
  page: { text: 'Use the brief above, and let us look for faults on your site for free.', href: '/workbench/site-review', link: 'Ask for a free website review' },
  code: { text: 'Put AGENTS.md in your project. The free kits hold more files for AI tools.', href: '/offers', link: 'See the free kits' },
  work: { text: 'Fill in the handover sheet and test it on ten old cases.' },
}
/** For someone who has no page, or has not started with AI. */
const FREE_START: Record<Need, Free> = {
  page: { text: 'Fill in the brief and read it to one person who does not know you.' },
  code: { text: 'Put AGENTS.md in your project and give an agent one small task.' },
  work: FREE.work,
}
const CHECKED: Record<Need, string> = { page: 'your page', code: 'one change made with AI', work: 'your handover sheet' }
const FULL: Record<Need, { title: string; text: string }> = {
  page: { title: 'Have the page built', text: 'Planned, written and built with you in ten days. You own the code.' },
  code: { title: 'Have your team set up', text: 'Two weeks, in your own code, on one real feature from your list.' },
  work: { title: 'Work on it with us', text: 'Working sessions and reviews, from a list we agree each month.' },
}
const FILE_USE: Record<Need, string> = {
  page: 'Your page brief', code: 'Your rules for AI tools', work: 'Your handover sheet',
}

export function Guide({ opened, scene, helper, captureOpen }: { opened: string; scene: ReactNode; helper: ReactNode; captureOpen: boolean }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => opened)
  const answers = answersFromSearch(search)
  const found = findCase(answers)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // Follow the visitor's own choice only, so a shared link opens at the top.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    heading.current?.focus({ preventScroll: true })
    if (found) window.scrollTo({ top: 0 })
  })

  function choose(next: Answers) {
    moved.current = true
    if (next.now) trackClientEvent('service_guide_finished', { state: `${next.need}-${next.now}` })
    goTo(next)
  }

  if (found && answers.need) {
    return <Result key={answers.need} answers={answers} need={answers.need} heading={heading} helper={helper} captureOpen={captureOpen}
      again={() => choose({})} back={() => choose({ need: answers.need })} />
  }

  const { need } = answers
  return (
    <header className="sv-hero">
      {scene}
      <div>
        <h1>See what to fix first, and get the file to start it.</h1>
        <p className="sv-lead">Answer two questions about your website or your team. Free, and no email needed.</p>
        <div className="sv-ask" role="group" aria-labelledby="sv-question">
          <p className="sv-count">Question {need ? 2 : 1} of 2{need && <button type="button" onClick={() => choose({})}>Back</button>}</p>
          <h2 id="sv-question" ref={heading} tabIndex={-1}>{need ? ASK[need] : 'What do you need most?'}</h2>
          {need
            ? CASES[need].map(({ id, label, detail }) => (
              <button key={id} type="button" className="sv-choice" onClick={() => choose({ need, now: id })}><b>{label}</b><span>{detail}</span></button>
            ))
            : NEEDS.map(({ id, label, detail }) => (
              <button key={id} type="button" className="sv-choice" onClick={() => choose({ need: id })}><b>{label}</b><span>{detail}</span></button>
            ))}
        </div>
        <p className="sv-else">
          {need ? null : <TrackedLink href="/plan" event="unpaid_route_clicked" payload={{ source: 'services-guide' }}>I have not decided what to sell</TrackedLink>}
          <a href="#proposal">I know what I need</a>
        </p>
      </div>
    </header>
  )
}

function Result({ answers, need, heading, helper, captureOpen, again, back }: {
  answers: Answers; need: Need; heading: React.RefObject<HTMLHeadingElement | null>; helper: ReactNode; captureOpen: boolean; again: () => void; back: () => void
}) {
  const details = useSyncExternalStore(store.listen, store.read, store.empty)
  const [notice, setNotice] = useState('')
  const [whole, setWhole] = useState(false)
  const found = findCase(answers)!
  const file = buildFile(answers, details)!
  const screen = firstScreen(details)
  const hours = monthlyHours(details)
  const state = `${need}-${found.id}`
  const steps = nextSteps(answers, details)

  const set = (next: Partial<Details>) => { setNotice(''); store.change(next) }
  const field = (key: 'offer' | 'buyer' | 'action' | 'about' | 'tests' | 'approver' | 'task' | 'times' | 'minutes', label: string, example: string, number = false) => (
    <label className={number ? 'sv-number' : undefined}>
      <span>{label}</span>
      <input name={key} value={details[key]} maxLength={number ? 6 : MOST} inputMode={number ? 'decimal' : undefined} autoComplete="off" placeholder={example}
        onChange={(event) => set({ [key]: number ? event.target.value.replace(/[^\d.,]/g, '') : event.target.value })} />
    </label>
  )

  // Only the choice is counted. What the visitor typed never goes to analytics.
  function download() {
    trackClientEvent('service_guide_file_taken', { state })
    const url = URL.createObjectURL(new Blob([file.text], { type: 'text/markdown' }))
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice(`${file.name} is in your downloads.`)
  }
  async function copy() {
    trackClientEvent('service_guide_file_taken', { state })
    try {
      await navigator.clipboard.writeText(file.text)
      setNotice('Copied.')
    } catch {
      setNotice('Copying is blocked in this browser. Use the download.')
    }
  }

  function propose(step: NextStep) {
    if (step.id === 'self') return
    trackClientEvent('service_guide_step_chosen', { offer: step.id, state })
    startProposal(step.id, goalFrom(answers, details))
    // Its own entry in the history, so Back returns to this result and this place on the page.
    window.history.pushState(null, '', `${window.location.pathname}${searchFromAnswers(answers)}#proposal`)
    const title = document.getElementById('proposal-title')
    title?.focus({ preventScroll: true })
    document.getElementById('proposal')?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="sv-result">
      <p className="sv-said">
        <span>{NEEDS.find(({ id }) => id === need)!.label}</span><span>{found.label}</span>
        <button type="button" onClick={back}>Change</button><button type="button" onClick={again}>Start again</button>
      </p>
      <div className="sv-first">
        <div>
          <h1 ref={heading} tabIndex={-1}>{found.headline}</h1>
          <p className="sv-lead">{found.why}</p>
          <h2>This week</h2>
          <ol className="sv-week">
            {found.steps.map(({ title, detail, minutes }) => (
              <li key={title}><div><b>{title}</b><p>{detail}</p></div><span>{minutes} min</span></li>
            ))}
          </ol>
        </div>

        <div className="sv-file">
          <h2>{FILE_USE[need]}</h2>
          <div className="sv-fields">
            {need === 'page' && <>{field('offer', 'What do you sell?', 'Boat tours in Utrecht')}{field('buyer', 'Who buys it?', 'Families with children')}{field('action', 'What should they do?', 'Pick a date')}</>}
            {need === 'code' && <>
              {field('about', 'What does your software do?', 'Books boat tours')}{field('tests', 'Which command runs your tests?', 'npm test')}{field('approver', 'Who approves a change?', 'Sam')}
              <fieldset>
                <legend>What may an AI never do without a person?</legend>
                {NEVER.map(({ id, label }) => (
                  <label key={id} className="sv-tick">
                    <input type="checkbox" checked={details.never.includes(id)} onChange={() => set({ never: details.never.includes(id) ? details.never.filter((item) => item !== id) : [...details.never, id] })} />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
            </>}
            {need === 'work' && <>{field('task', 'What is the task?', 'Answering delivery questions')}{field('times', 'Times a week', '40', true)}{field('minutes', 'Minutes each', '6', true)}</>}
          </div>

          <div className="sv-sheet" data-whole={whole || undefined}>
            <span className="sv-helper" aria-hidden="true">{helper}</span>
            {need === 'page' && (
              <div className="sv-mini" data-ready={screen.ready || undefined}>
                <p>{screen.headline}</p>
                <span>{screen.button}</span>
              </div>
            )}
            {need === 'work' && <p className="sv-hours"><b>{hours === null ? 'Fill in both numbers' : `About ${hoursInWords(hours)} a month`}</b>{hours === null ? 'to see the time this takes in a month.' : 'go into this task today.'}</p>}
            <p className="sv-name">{file.name}</p>
            <pre id="sv-text">{file.text}</pre>
          </div>
          <button type="button" className="sv-whole" aria-expanded={whole} aria-controls="sv-text" onClick={() => setWhole(!whole)}>{whole ? 'Show less' : 'Show the whole file'}</button>
          <div className="sv-take">
            <button type="button" className="cta" onClick={download}>Download the file</button>
            <button type="button" className="sv-second" onClick={() => void copy()}>Copy it</button>
          </div>
          <p role="status" className="sv-small">{notice || 'It stays on your computer. We do not see what you type.'}</p>
        </div>
      </div>

      <section className="sv-next" aria-labelledby="next-title">
        <h2 id="next-title">What to do next</h2>
        <ul>
          {steps.map((step) => <NextCard key={step.id} step={step} need={need} started={found.id !== 'none'} onDownload={download} onChoose={() => propose(step)} />)}
        </ul>
      </section>

      {captureOpen && (
        <EmailCapture headline="Hear when these files improve" sub="One short email when a file changes. Leave any time." source={`services-${state}`} buttonLabel="Keep me posted" />
      )}
    </div>
  )
}

function NextCard({ step, need, started, onDownload, onChoose }: { step: NextStep; need: Need; started: boolean; onDownload: () => void; onChoose: () => void }) {
  const service = SERVICES.find(({ id }) => id === step.id)
  const small = step.id === 'check'
  const credited = small && CREDITED.includes(need === 'page' ? 'page' : need === 'code' ? 'agents' : 'partner')
  const title = !service ? 'Do it yourself' : small ? 'Have Frank check it' : FULL[need].title
  const free = started ? FREE[need] : FREE_START[need]
  const text = !service ? free.text
    : small ? `He reads ${CHECKED[need]} and writes back with the three things to change first, and the new ${need === 'page' ? 'words' : 'rules'} for each.` : FULL[need].text
  const button = step.recommended ? 'cta' : 'sv-second'
  return (
    <li data-best={step.recommended || undefined}>
      {step.recommended && <p className="sv-best">Our advice for you</p>}
      <h3>{title}</h3>
      {step.because && <p className="sv-because">{step.because}</p>}
      <p>{text}</p>
      <p className="sv-cost">{!service ? 'Free' : small ? `${priceOf(service)}, ${service.time}` : service.time}</p>
      {!service
        ? free.href
          ? <TrackedLink href={free.href} event="unpaid_route_clicked" payload={{ source: 'services-guide' }} className={button}>{free.link}</TrackedLink>
          : <button type="button" className={button} onClick={onDownload}>Download the file</button>
        : <button type="button" className={button} onClick={onChoose}>{small ? 'Ask for the check' : 'See the scope and price'}</button>}
      {credited && <p className="sv-small">Its price comes off if you book {need === 'page' ? 'the page' : 'the setup'} within {CHECK_CREDIT_DAYS} days of receiving it.</p>}
    </li>
  )
}
