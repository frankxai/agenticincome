'use client'

import { useId, useMemo, useState, useSyncExternalStore } from 'react'

/**
 * The 30-minute first loop, as a tool rather than a page of instructions.
 *
 * Five stages, the same five in public/downloads/agentic-income-starter-kit.md.
 * Each stage asks for one decision and keeps it. The loop reports its own
 * progress, survives a refresh, and ends with a summary the buyer can copy into
 * their own repository.
 *
 * State lives in a module store read through useSyncExternalStore, which is the
 * pattern components/CheckoutLink.tsx already uses for browser state. The server
 * snapshot is empty, so hydration matches; the browser snapshot is restored from
 * localStorage on the first client render. Persistence happens inside the write,
 * not in an effect, so a storage failure is reported at the moment it happens.
 */

type Stage = {
  id: string
  time: string
  prompt: string
  help: string
  placeholder: string
  rows: number
}

const STAGES: Stage[] = [
  {
    id: 'category',
    time: '00-05',
    prompt: 'Name the category you have used yourself.',
    help: 'One category you use weekly, where buyers already compare options. If you have not used the tools, this loop will not work and the kit says so.',
    placeholder: 'AI video, AI voice, coding agents, writing systems, automation',
    rows: 2,
  },
  {
    id: 'question',
    time: '05-12',
    prompt: 'Write the exact question the page answers.',
    help: 'One question, in the words a buyer would type. Not a topic. A question with an answer.',
    placeholder: 'Best X for Y / X vs Y / is X worth it in 2026',
    rows: 2,
  },
  {
    id: 'answer',
    time: '12-20',
    prompt: 'Write the honest pick and the alternative.',
    help: 'The short answer, the criteria you tested against, the tool you would use yourself, and the free or non-affiliate route you name when the paid one does not fit.',
    placeholder: 'Pick: ... because ... | If that does not fit: ... | Disclosure goes here',
    rows: 5,
  },
  {
    id: 'terms',
    time: '20-25',
    prompt: 'Record the recurring terms you checked, and the date.',
    help: 'Commission, cookie window, and the program page you read. If the payout does not survive disclosure, drop the route instead of the disclosure.',
    placeholder: 'Program | commission | cookie window | verified 2026-11-29',
    rows: 3,
  },
  {
    id: 'capture',
    time: '25-30',
    prompt: 'Write the one thing a reader gets for subscribing.',
    help: 'A checklist or brief that finishes the same job the page started. Not a newsletter announcement.',
    placeholder: 'A one-page checklist that finishes the same comparison',
    rows: 2,
  },
]

const STORAGE_KEY = 'agentic-income-first-loop-v1'

type Answers = Record<string, string>
type Done = Record<string, boolean>

type LoopState = {
  answers: Answers
  done: Done
  storage: 'ok' | 'unavailable'
}

const EMPTY: LoopState = { answers: {}, done: {}, storage: 'ok' }

let snapshot: LoopState = EMPTY
const listeners = new Set<() => void>()

function readInitial(): LoopState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as { answers?: Answers; done?: Done }
    return { answers: parsed.answers ?? {}, done: parsed.done ?? {}, storage: 'ok' }
  } catch {
    return { answers: {}, done: {}, storage: 'unavailable' }
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): LoopState {
  return snapshot
}

function getServerSnapshot(): LoopState {
  return EMPTY
}

function write(next: Omit<LoopState, 'storage'>) {
  let storage: LoopState['storage'] = 'ok'
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers: next.answers, done: next.done }))
  } catch {
    storage = 'unavailable'
  }
  snapshot = { ...next, storage }
  listeners.forEach((listener) => listener())
}

if (typeof window !== 'undefined') {
  snapshot = readInitial()
}

export function StarterLoop() {
  const baseId = useId()
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [copied, setCopied] = useState(false)

  const filled = STAGES.filter((stage) => (state.answers[stage.id] ?? '').trim().length > 0).length
  const marked = STAGES.filter((stage) => state.done[stage.id]).length
  const complete = filled === STAGES.length

  const summary = useMemo(
    () =>
      [
        'First loop',
        ...STAGES.map(
          (stage) => `${stage.time} ${stage.prompt}\n${(state.answers[stage.id] ?? '').trim() || '(not written)'}`,
        ),
      ].join('\n\n'),
    [state.answers],
  )

  function setAnswer(id: string, value: string) {
    write({ answers: { ...state.answers, [id]: value }, done: state.done })
  }

  function setDone(id: string, value: boolean) {
    write({ answers: state.answers, done: { ...state.done, [id]: value } })
  }

  function reset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing stored to clear.
    }
    write({ answers: {}, done: {} })
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="sheet-label">
          {filled} of {STAGES.length} stages written
        </span>
        <span className="sheet-label" aria-live="polite">
          {complete ? 'Loop complete' : marked > 0 ? `${marked} marked done` : 'Nothing marked done yet'}
        </span>
      </div>
      <div
        className="loop-bar mt-3"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={STAGES.length}
        aria-valuenow={filled}
        aria-label="Stages written"
      >
        <span className="loop-bar-fill" style={{ width: `${(filled / STAGES.length) * 100}%` }} />
      </div>
      {state.storage === 'unavailable' ? (
        <p role="status" className="sheet-note">
          This browser is not saving your progress. Keep this tab open until you finish, and copy the loop before you
          leave.
        </p>
      ) : null}

      <div className="mt-8">
        {STAGES.map((stage) => {
          const fieldId = `${baseId}-${stage.id}`
          return (
            <div key={stage.id} className="loop-stage">
              <div className="loop-time">{stage.time}</div>
              <div>
                <label htmlFor={fieldId} className="loop-prompt">
                  {stage.prompt}
                </label>
                <p className="loop-help">{stage.help}</p>
                <textarea
                  id={fieldId}
                  className="loop-field"
                  rows={stage.rows}
                  value={state.answers[stage.id] ?? ''}
                  placeholder={stage.placeholder}
                  onChange={(event) => setAnswer(stage.id, event.target.value)}
                />
                <label className="loop-done">
                  <input
                    type="checkbox"
                    checked={Boolean(state.done[stage.id])}
                    onChange={(event) => setDone(stage.id, event.target.checked)}
                  />
                  Done with this stage
                </label>
              </div>
            </div>
          )
        })}
      </div>

      {complete ? (
        <section className="mt-10 rounded-xl border border-border bg-surface/70 p-5">
          <span className="sheet-label">Your loop</span>
          <h3 className="sheet-h2">Five decisions, ready to move into your repository.</h3>
          <dl className="mt-4 grid gap-3">
            {STAGES.map((stage) => (
              <div key={stage.id}>
                <dt className="sheet-row-name">{stage.prompt}</dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">
                  {(state.answers[stage.id] ?? '').trim()}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="cta" onClick={copySummary}>
              {copied ? 'Copied' : 'Copy the loop as text'}
            </button>
            <button type="button" className="cta-secondary" onClick={reset}>
              Clear and start again
            </button>
          </div>
        </section>
      ) : (
        <p className="sheet-note">
          Nothing is sent anywhere. The five fields stay in this browser, and the loop ends when all five have an
          answer rather than when a timer runs out.
        </p>
      )}
    </div>
  )
}
