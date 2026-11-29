'use client'

/**
 * Copilot dock for agenticincome.ai.
 *
 * Phone-first, safe-area aware, 16px input (no iOS focus-zoom), motion only
 * where it explains state (panel opening, a reply arriving), reduced motion
 * turns both into instant state changes. GSAP is imported dynamically like
 * the rest of this repo's motion (MotionRuntime); content is usable without
 * any JS motion. No new dependencies.
 */

import { useEffect, useRef, useState } from 'react'
import styles from './copilot.module.css'

type Turn = { role: 'user' | 'assistant'; content: string }

const STARTERS: readonly string[] = [
  'What is the Income Architecture Blueprint?',
  'How do the revenue engines work?',
  'What does /start set up?',
]

/** Mirrors the route's MAX_MESSAGES so the client never sends more than it accepts. */
const MAX_OUTGOING_TURNS = 12
/** Per-turn resend cap: the route refuses content over 4000 chars, so a long
    streamed reply must never poison the next request. */
const MAX_OUTGOING_CHARS = 3900

const CLOSED_LABEL = 'Ask Agentic Income'
const OPEN_LABEL = 'Close the copilot'
const RISE_MESSAGE_PX = 6
const RISE_PANEL_PX = 8
const STATE_SECONDS = 0.22

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
}

export function CopilotDock() {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const panelRef = useRef<HTMLDialogElement | null>(null)
  const replyRef = useRef<HTMLParagraphElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  // Focus lands with the reveal, not before it: the panel is visibility:hidden
  // until GSAP's first frame (or the reduced-motion branch makes it visible),
  // and browsers refuse to focus a hidden input (codex review, gencreator #402).
  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !open) return
    let tween: { kill(): void } | null = null
    let cancelled = false
    ;(async () => {
      if (reducedMotion()) {
        panel.style.opacity = '1'
        panel.style.visibility = 'visible'
        inputRef.current?.focus()
        return
      }
      const { gsap } = await import('gsap')
      if (cancelled) return
      tween = gsap.fromTo(
        panel,
        { y: RISE_PANEL_PX, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: STATE_SECONDS,
          ease: 'power3.out',
          onStart: () => inputRef.current?.focus(),
        },
      )
    })()
    return () => {
      cancelled = true
      tween?.kill()
    }
  }, [open])

  // Keep the newest turn in view whenever the transcript grows.
  useEffect(() => {
    if (open && panelRef.current) {
      panelRef.current.scrollTop = panelRef.current.scrollHeight
    }
  }, [turns, open])

  // A reply arriving: six pixels of motion, never more. Skipped while
  // streaming: the typed-out deltas are the live feedback, and a per-chunk
  // tween restart would flicker.
  useEffect(() => {
    const reply = replyRef.current
    if (!reply || reducedMotion() || busy) return
    let tween: { kill(): void } | null = null
    let cancelled = false
    ;(async () => {
      const { gsap } = await import('gsap')
      if (cancelled) return
      tween = gsap.fromTo(
        reply,
        { y: RISE_MESSAGE_PX, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: STATE_SECONDS, ease: 'power3.out' },
      )
    })()
    return () => {
      cancelled = true
      tween?.kill()
    }
  }, [turns, busy])

  async function ask(text: string) {
    const content = text.trim()
    if (!content || busy) return
    // Only real turns travel: the unconfigured placeholder is dropped, and the
    // window is bounded to what the route accepts.
    const realTurns = turns.filter((t) => t.content.length > 0)
    const window = realTurns.length >= MAX_OUTGOING_TURNS ? realTurns.slice(realTurns.length - (MAX_OUTGOING_TURNS - 1)) : realTurns
    const history: Turn[] = [...window, { role: 'user' as const, content }].map((t): Turn => ({
      role: t.role,
      content: t.content.slice(0, MAX_OUTGOING_CHARS),
    }))
    // Display keeps the full local transcript; only the request window is bounded.
    const displayTurns: Turn[] = [...turns, { role: 'user', content }]
    setTurns(displayTurns)
    setDraft('')
    setBusy(true)
    setNotice(null)
    try {
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(({ role, content: c }) => ({ role, content: c })),
          stream: true,
        }),
      })
      const contentType = response.headers.get('content-type') ?? ''
      if (response.ok && contentType.startsWith('text/plain') && response.body) {
        // Streamed reply: each delta lands the moment the model writes it.
        setTurns([...displayTurns, { role: 'assistant', content: '' }])
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let received = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          const piece = decoder.decode(value, { stream: true })
          if (piece.length === 0) continue
          received += piece.length
          setTurns((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last && last.role === 'assistant') {
              next[next.length - 1] = { ...last, content: last.content + piece }
            }
            return next
          })
        }
        // A stream that yielded nothing is an unavailable copilot, not an empty
        // bubble (codex round 3).
        if (received === 0) {
          setTurns(displayTurns)
          setNotice('The copilot could not answer just now. Try again in a moment.')
        }
      } else {
      const body = (await response.json()) as { reply?: string; error?: string }
      if (response.ok && typeof body.reply === 'string') {
        setTurns([...displayTurns, { role: 'assistant', content: body.reply }])
      } else if (body.error === 'copilot_unconfigured') {
        // Customer-facing only: no environment, key or configuration language.
        setNotice('The copilot is not available on this site yet.')
        setTurns([...displayTurns, { role: 'assistant', content: '' }])
      } else {
        setNotice('The copilot could not answer just now. Try again in a moment.')
      }
      }
    } catch {
      setNotice('The copilot could not be reached. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const lastReplyIndex = turns.reduce((acc, t, i) => (t.role === 'assistant' && t.content ? i : acc), -1)

  return (
    // One wrapper so any global `body > *` rule meets one inert element
    // instead of restyling the launcher and panel.
    <div className={styles.dock}>
      <button
        type="button"
        className={styles.launcher}
        aria-expanded={open}
        aria-controls="copilot-panel"
        aria-label={open ? OPEN_LABEL : CLOSED_LABEL}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? '\u00D7' : '?'}
      </button>

      <dialog
        id="copilot-panel"
        ref={panelRef}
        className={styles.panel}
        aria-label="Agentic Income copilot"
        open={open}
      >
        {turns.length === 0 && (
          <div className={styles.intro}>
            <p className={styles.introTitle}>Ask about revenue engines, playbooks, the Blueprint.</p>
            <div className={styles.starters}>
              {STARTERS.map((s) => (
                <button key={s} type="button" className={styles.starter} onClick={() => ask(s)} disabled={busy}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((turn, i) =>
          turn.role === 'assistant' && turn.content === '' ? null : (
            <p
              key={i}
              ref={i === lastReplyIndex ? replyRef : undefined}
              className={turn.role === 'user' ? styles.userTurn : styles.assistantTurn}
            >
              {turn.content}
            </p>
          ),
        )}

        {notice && <p className={styles.notice}>{notice}</p>}
        {busy && <p className={styles.notice}>Thinking&hellip;</p>}

        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault()
            void ask(draft)
          }}
        >
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            value={draft}
            maxLength={2000}
            placeholder="Ask about the Blueprint, the engines, /start&hellip;"
            aria-label="Your question for the Agentic Income copilot"
            onChange={(e) => setDraft(e.target.value)}
            disabled={busy}
            style={{ fontSize: '16px' }}
          />
          <button className={styles.send} type="submit" disabled={busy || draft.trim().length === 0}>
            Ask
          </button>
        </form>

        {/* Screen readers hear replies, failures and the thinking state without
            hunting for DOM changes. <output> carries the status role natively.
            Never rendered visually. */}
        <output className={styles.srStatus} aria-live="polite">
          {notice ?? (busy ? 'Thinking' : (lastReplyIndex >= 0 ? turns[lastReplyIndex].content : ''))}
        </output>
      </dialog>
    </div>
  )
}
