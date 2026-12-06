'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { ChallengeDecision, PublicCounts } from '@/lib/challenge-completion'
import type { PriceBand } from '@/lib/demand-capture/types'

/**
 * The opt-in day-seven record. It records a decision, not proof of income or proof of
 * demand. No email is asked for and nothing is sent to the visitor, so the promise on
 * the rest of the page still holds. A public count appears only when the server returned
 * a real one; below the threshold this renders no number at all.
 *
 * States: the form, a recorded panel, or an honest "not available" panel when the store
 * is missing. The fields are replaced rather than left on screen, so a visitor is never
 * invited to submit again against a record that cannot be written.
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

/** Mirrors the server's rule so a mistyped hash is caught beside the field, not below the button. */
const HASH_RE = /^[0-9a-f]{64}$/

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

const labelFor = (decision: ChallengeDecision) =>
  DECISIONS.find((option) => option.value === decision)?.label ?? ''

type Status =
  | { kind: 'idle' }
  | { kind: 'recorded'; decision: ChallengeDecision; duplicate: boolean }
  /** `blocking` means the store cannot write at all, so the fields are replaced by the panel. */
  | { kind: 'unavailable'; message: string; blocking: boolean }

const NO_COUNTS: PublicCounts = { total: null, byDecision: null }

export function ChallengeCompletion() {
  const clientId = useRef<string | null>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const hashInputRef = useRef<HTMLInputElement>(null)
  const [decision, setDecision] = useState<ChallengeDecision | ''>('')
  const [manifestHash, setManifestHash] = useState('')
  const [hashError, setHashError] = useState('')
  const [wouldPayBand, setWouldPayBand] = useState<PriceBand | ''>('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [counts, setCounts] = useState<PublicCounts>(NO_COUNTS)
  /** Store presence. `null` means not known yet, so the card renders nothing rather than a dead form. */
  const [open, setOpen] = useState<boolean | null>(null)

  /**
   * Reads store presence and the public count. With no store the card says so before a
   * visitor fills anything in, and a failed read leaves the count absent rather than
   * showing a number the site cannot stand behind.
   */
  async function check() {
    try {
      const res = await fetch('/api/challenge/complete', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json().catch(() => null)) as
        | { recordingOpen?: boolean; publicCounts?: PublicCounts }
        | null
      if (data?.publicCounts) setCounts(data.publicCounts)
      if (typeof data?.recordingOpen === 'boolean') {
        setOpen(data.recordingOpen)
        if (data.recordingOpen) {
          setStatus((current) => (current.kind === 'unavailable' && current.blocking ? { kind: 'idle' } : current))
        }
      }
    } catch {
      // A check that cannot reach the route leaves the last known state alone.
    }
  }

  useEffect(() => {
    clientId.current = loadClientId()

    // Same read as `check`, written as a promise chain so the effect does not
    // synchronously set state (react-hooks/set-state-in-effect).
    let cancelled = false
    fetch('/api/challenge/complete', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { recordingOpen?: boolean; publicCounts?: PublicCounts } | null) => {
        if (cancelled || !data) return
        if (data.publicCounts) setCounts(data.publicCounts)
        if (typeof data.recordingOpen === 'boolean') setOpen(data.recordingOpen)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  const canSubmit = decision !== '' && consent && !busy
  const formVisible = status.kind !== 'recorded' && !(status.kind === 'unavailable' && status.blocking)
  const inlineMessage = status.kind === 'unavailable' && !status.blocking ? status.message : ''

  async function record() {
    if (decision === '' || !consent || busy) return
    const chosen = decision

    const hash = manifestHash.trim()
    if (hash && !HASH_RE.test(hash)) {
      setHashError('A hash is 64 lowercase hex characters.')
      if (detailsRef.current) detailsRef.current.open = true
      hashInputRef.current?.focus()
      setStatus({ kind: 'idle' })
      return
    }

    setBusy(true)
    const id = clientId.current ?? loadClientId()
    clientId.current = id
    const payload: Record<string, unknown> = { decision: chosen, consent: true, clientId: id }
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
          blocking: true,
          message:
            data.reason === 'unwired'
              ? 'Nothing was saved, so no decision was counted. Your decision still stands.'
              : 'Nothing was saved, so no decision was counted. Try again later.',
        })
        return
      }
      if (res.status === 429) {
        setStatus({ kind: 'unavailable', blocking: false, message: 'Too many attempts. Wait a minute and try again.' })
        return
      }
      if (!res.ok) {
        setStatus({
          kind: 'unavailable',
          blocking: false,
          message: data.error ?? 'That decision could not be recorded.',
        })
        return
      }
      setOpen(true)
      setStatus({ kind: 'recorded', decision: chosen, duplicate: data.duplicate === true })
    } catch {
      setStatus({
        kind: 'unavailable',
        blocking: false,
        message: 'The request did not complete. Nothing was confirmed.',
      })
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void record()
  }

  const countSentence =
    counts.total !== null && counts.byDecision
      ? { total: counts.total, ...counts.byDecision }
      : null

  // No store is no card: the free challenge returns to exactly what it was, instead of
  // showing a form that cannot record anything.
  if (open !== true) return null

  return (
    <section className="section-band max-w-3xl">
      <form onSubmit={submit} aria-labelledby="challenge-completion-title" className="card motion-reveal">
        <div className="kicker">Day seven decision</div>
        <h2
          id="challenge-completion-title"
          className="mt-3 font-display text-2xl font-bold leading-tight tracking-[-0.01em] text-[color:var(--color-ink)] sm:text-[1.75rem]"
        >
          Record the decision you made.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-muted)]">
          Day seven ends in one choice: implement, revise, or stop. Recording it is optional, and it
          stores no email. A recorded decision is not proof of income or demand.
        </p>

        {formVisible ? (
          <>
            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-[color:var(--color-ink)]">Your decision</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {DECISIONS.map((option) => (
                  <label key={option.value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="challenge-decision"
                      value={option.value}
                      checked={decision === option.value}
                      onChange={() => setDecision(option.value)}
                      disabled={busy}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center rounded-full border border-border bg-[color:var(--color-surface-2)] px-5 text-sm font-semibold text-[color:var(--color-ink)] peer-checked:border-[color:var(--color-accent)] peer-checked:bg-[color:var(--color-accent)] peer-checked:text-[color:var(--color-bg)] peer-focus-visible:ring-2 peer-focus-visible:ring-[color:var(--color-accent)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[color:var(--color-bg)] peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-[color:var(--color-muted)]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                disabled={busy}
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ accentColor: 'var(--color-accent)' }}
              />
              <span>I understand this saves my choice, and I will not be contacted.</span>
            </label>

            <details ref={detailsRef} className="mt-4 border-t border-border pt-1">
              <summary className="cursor-pointer py-3 text-sm font-semibold text-[color:var(--color-accent)] marker:text-[color:var(--color-muted)]">
                Add the hash or a price
              </summary>
              <div className="grid gap-4 pb-1 pt-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="completion-hash" className="block text-sm font-semibold text-[color:var(--color-ink)]">
                    Outcome Pack hash{' '}
                    <span className="font-normal text-[color:var(--color-muted)]">(optional)</span>
                  </label>
                  <input
                    ref={hashInputRef}
                    id="completion-hash"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={64}
                    value={manifestHash}
                    onChange={(event) => {
                      setManifestHash(event.target.value)
                      if (hashError) setHashError('')
                    }}
                    disabled={busy}
                    aria-invalid={hashError ? true : undefined}
                    aria-describedby={hashError ? 'completion-hash-error' : 'completion-hash-hint'}
                    className="w-full rounded-xl border border-border bg-[color:var(--color-surface-2)] px-4 py-3 font-mono text-sm text-[color:var(--color-ink)] placeholder:text-[color:var(--color-muted)] aria-[invalid=true]:border-[color:var(--color-gold)]"
                  />
                  {hashError ? (
                    <p id="completion-hash-error" className="text-xs text-[color:var(--color-gold)]">
                      {hashError}
                    </p>
                  ) : (
                    <p id="completion-hash-hint" className="text-xs leading-relaxed text-[color:var(--color-muted)]">
                      64 lowercase hex characters. Leave it blank if you do not have one.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="completion-band" className="block text-sm font-semibold text-[color:var(--color-ink)]">
                    What you would pay{' '}
                    <span className="font-normal text-[color:var(--color-muted)]">(optional)</span>
                  </label>
                  <select
                    id="completion-band"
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
                </div>
              </div>
            </details>

            <div className="mt-5">
              <button type="submit" disabled={!canSubmit} className="cta disabled:cursor-not-allowed disabled:opacity-50">
                {busy ? 'Recording...' : 'Record decision'}
              </button>
            </div>
          </>
        ) : null}

        {/* Always mounted so a state change is announced by the region that was already there. */}
        <div role="status" aria-live="polite">
          {status.kind === 'recorded' ? (
            <div className="mt-6 border-t border-border pt-5">
              <p className="text-sm font-semibold text-[color:var(--color-ink)]">
                {status.duplicate ? 'Already recorded.' : `Recorded: ${labelFor(status.decision)}.`}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[color:var(--color-muted)]">
                {status.duplicate ? 'Nothing was counted twice.' : 'Your decision is counted once.'}
              </p>
            </div>
          ) : null}

          {status.kind === 'unavailable' && status.blocking ? (
            <div className="mt-6 border-t border-border pt-5">
              <p className="text-sm font-semibold text-[color:var(--color-gold)]">
                Recording is not available right now.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[color:var(--color-muted)]">{status.message}</p>
              <button
                type="button"
                onClick={() => void check()}
                disabled={busy}
                className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[color:var(--color-accent)] underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? 'Checking...' : 'Check again'}
              </button>
            </div>
          ) : null}

          {inlineMessage ? (
            <p className="mt-3 text-sm text-[color:var(--color-gold)]">{inlineMessage}</p>
          ) : null}
        </div>

        {countSentence ? (
          <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-[color:var(--color-muted)]">
            <span className="font-mono text-[color:var(--color-ink)]">{countSentence.total}</span> decisions recorded
            so far:{' '}
            <span className="whitespace-nowrap">
              <span className="font-mono text-[color:var(--color-ink)]">{countSentence.implement}</span> implement,
            </span>{' '}
            <span className="whitespace-nowrap">
              <span className="font-mono text-[color:var(--color-ink)]">{countSentence.revise}</span> revise,
            </span>{' '}
            <span className="whitespace-nowrap">
              <span className="font-mono text-[color:var(--color-ink)]">{countSentence.stop}</span> stop.
            </span>
          </p>
        ) : null}
      </form>
    </section>
  )
}
