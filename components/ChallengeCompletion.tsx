'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { ChallengeDecision, PublicCounts } from '@/lib/challenge-completion'
import type { PriceBand } from '@/lib/demand-capture/types'

/**
 * The opt-in day-seven record. It records a decision, not proof of income or proof of
 * demand. No email is asked for and nothing is sent to the visitor, so the promise on
 * the rest of the page still holds. A public count appears only when the server returned
 * a real one; below the threshold this renders no number at all.
 */

const CLIENT_KEY = 'ai-challenge-client'
const DECISIONS: { value: ChallengeDecision; label: string }[] = [
  { value: 'implement', label: 'Implement' },
  { value: 'revise', label: 'Revise' },
  { value: 'stop', label: 'Stop' },
]
const BANDS: { value: PriceBand; label: string }[] = [
  { value: 'free-only', label: 'Only if free' },
  { value: 'under-25', label: 'Under 25' },
  { value: '25-99', label: '25 - 99' },
  { value: '100-299', label: '100 - 299' },
  { value: '300-999', label: '300 - 999' },
  { value: 'over-1000', label: '1000+' },
  { value: 'company-pays', label: 'My company would pay' },
]

const OPAQUE_ID_RE = /^[A-Za-z0-9_-]{16,64}$/
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const isValidId = (value: string) => OPAQUE_ID_RE.test(value) || UUID_V4_RE.test(value)

let memoryClientId: string | null = null

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const random = () => Math.random().toString(36).slice(2, 10)
  return `${random()}${random()}`.slice(0, 32)
}

/** Persist across visits when storage allows it; otherwise keep one id in memory for this page load. */
function loadClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_KEY)
    if (existing && isValidId(existing)) return existing
    const created = createId()
    window.localStorage.setItem(CLIENT_KEY, created)
    return created
  } catch {
    memoryClientId = memoryClientId ?? createId()
    return memoryClientId
  }
}

type Status =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'recorded'; duplicate: boolean }
  | { kind: 'unavailable'; message: string }

const NO_COUNTS: PublicCounts = { total: null, byDecision: null }

export function ChallengeCompletion() {
  const clientId = useRef<string | null>(null)
  const [decision, setDecision] = useState<ChallengeDecision | ''>('')
  const [manifestHash, setManifestHash] = useState('')
  const [wouldPayBand, setWouldPayBand] = useState<PriceBand | ''>('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [counts, setCounts] = useState<PublicCounts>(NO_COUNTS)

  useEffect(() => {
    clientId.current = loadClientId()

    // The page is static. A missing store or a failed read leaves the count
    // absent rather than showing a number the site cannot stand behind.
    let cancelled = false
    fetch('/api/challenge/complete', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { publicCounts?: PublicCounts } | null) => {
        if (!cancelled && data?.publicCounts) setCounts(data.publicCounts)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  const busy = status.kind === 'submitting'
  const canSubmit = decision !== '' && consent && !busy

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit) return

    setStatus({ kind: 'submitting' })
    const id = clientId.current ?? loadClientId()
    clientId.current = id
    const payload: Record<string, unknown> = { decision, consent: true, clientId: id }
    const hash = manifestHash.trim()
    if (hash) payload.manifestHash = hash
    if (wouldPayBand) payload.wouldPayBand = wouldPayBand

    try {
      const res = await fetch('/api/challenge/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await res.json().catch(() => ({}))) as {
        recorded?: boolean
        duplicate?: boolean
        reason?: string
        error?: string
        publicCounts?: PublicCounts
      }

      if (data.publicCounts) setCounts(data.publicCounts)

      if (res.status === 503) {
        setStatus({
          kind: 'unavailable',
          message:
            data.reason === 'unwired'
              ? 'Recording is not connected right now. Nothing was saved.'
              : 'The record could not be confirmed. Please try again later; a retry will not count twice.',
        })
        return
      }
      if (res.status === 429) {
        setStatus({ kind: 'unavailable', message: 'Too many attempts. Wait a minute and try again.' })
        return
      }
      if (!res.ok) {
        setStatus({ kind: 'unavailable', message: data.error ?? 'That decision could not be recorded.' })
        return
      }
      setStatus({ kind: 'recorded', duplicate: data.duplicate === true })
    } catch {
      setStatus({ kind: 'unavailable', message: 'The request did not complete. Nothing was confirmed.' })
    }
  }

  const implementCount = counts.byDecision?.implement
  const showCount = counts.total !== null && implementCount !== undefined

  return (
    <section className="section-band max-w-3xl">
      <form onSubmit={submit} className="card motion-reveal">
        <div className="kicker">Day seven decision</div>
        <h2 className="display-h2 mt-3">Record the decision you made.</h2>
        <p className="mt-4 text-sm leading-relaxed text-[color:var(--color-muted)]">
          The challenge ends on one explicit choice: implement, revise, or stop. Recording it helps
          count how many people actually finish. It records a decision, not proof of income or proof
          of demand, and it never asks for an email. No email. Nothing is sent to you.
        </p>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-[color:var(--color-ink)]">Your decision</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {DECISIONS.map((option) => {
              const active = decision === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDecision(option.value)}
                  aria-pressed={active}
                  disabled={busy}
                  className={
                    'min-h-11 rounded-full border px-5 text-sm font-semibold ' +
                    (active
                      ? 'border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-[color:var(--color-bg)]'
                      : 'border-border bg-[color:var(--color-surface-2)] text-[color:var(--color-ink)]')
                  }
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[color:var(--color-ink)]">
              Outcome Pack manifest hash <span className="font-normal text-[color:var(--color-muted)]">(optional)</span>
            </span>
            <input
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              maxLength={64}
              value={manifestHash}
              onChange={(event) => setManifestHash(event.target.value)}
              disabled={busy}
              placeholder="64 lowercase hex characters"
              className="w-full rounded-xl border border-border bg-[color:var(--color-surface-2)] px-4 py-3 font-mono text-sm text-[color:var(--color-ink)] placeholder:text-[color:var(--color-muted)]"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[color:var(--color-ink)]">
              What you would pay <span className="font-normal text-[color:var(--color-muted)]">(optional)</span>
            </span>
            <select
              value={wouldPayBand}
              onChange={(event) => setWouldPayBand(event.target.value as PriceBand | '')}
              disabled={busy}
              className="w-full rounded-xl border border-border bg-[color:var(--color-surface-2)] px-4 py-3 text-sm text-[color:var(--color-ink)]"
            >
              <option value="">Prefer not to say</option>
              {BANDS.map((band) => (
                <option key={band.value} value={band.value}>
                  {band.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-[color:var(--color-muted)]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            disabled={busy}
            className="mt-1 h-4 w-4 shrink-0"
            style={{ accentColor: 'var(--color-accent)' }}
          />
          <span>I understand this records my decision and nothing else, with no email and no follow-up.</span>
        </label>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!canSubmit} className="cta disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? 'Recording...' : 'Record decision'}
          </button>
          <span className="kchip">No email</span>
        </div>

        <div className="mt-5 space-y-2 text-sm" role="status" aria-live="polite">
          {status.kind === 'recorded' ? (
            <p className="text-[color:var(--color-accent)]">
              {status.duplicate
                ? 'This decision was already recorded. Nothing was counted twice.'
                : 'Decision recorded. Thank you. This is a count of decisions, not proof of income or demand.'}
            </p>
          ) : null}
          {status.kind === 'unavailable' ? <p className="text-[color:var(--color-gold)]">{status.message}</p> : null}
          {status.kind === 'idle' ? (
            <p className="text-[color:var(--color-muted)]">
              Nothing is sent to you, and nothing you type leaves this page until you submit.
            </p>
          ) : null}
        </div>

        {showCount ? (
          <p className="mt-5 border-t border-border pt-4 text-xs text-[color:var(--color-muted)]">
            <span className="font-mono text-[color:var(--color-accent)]">{implementCount}</span> of{' '}
            <span className="font-mono text-[color:var(--color-ink)]">{counts.total}</span> recorded completions chose
            implement.
          </p>
        ) : null}
      </form>
    </section>
  )
}
