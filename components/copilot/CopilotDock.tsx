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

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (open && panelRef.current) {
      panelRef.current.scrollTop = panelRef.current.scrollHeight
    }
  }, [turns, open])

  // Panel opening: the one motion that explains a state change. Closing is an
  // instant display:none from the dialog element; CSS holds the panel hidden
  // until the first frame so the dynamic gsap import never flashes.
  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !open) return
    let tween: { kill(): void } | null = null
    let cancelled = false
    ;(async () => {
      if (reducedMotion()) {
        panel.style.opacity = '1'
        panel.style.visibility = 'visible'
        return
      }
      const { gsap } = await import('gsap')
      if (cancelled) return
      tween = gsap.fromTo(
        panel,
        { y: RISE_PANEL_PX, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: STATE_SECONDS, ease: 'power3.out' },
      )
    })()
    return () => {
      cancelled = true
      tween?.kill()
    }
  }, [open])

  // A reply arriving: six pixels of motion, never more.
  useEffect(() => {
    const reply = replyRef.current
    if (!reply || reducedMotion()) return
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
  }, [turns])

  async function ask(text: string) {
    const content = text.trim()
    if (!content || busy) return
    const history: Turn[] = [...turns, { role: 'user', content }]
    setTurns(history)
    setDraft('')
    setBusy(true)
    setNotice(null)
    try {
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(({ role, content: c }) => ({ role, content: c })),
        }),
      })
      const body = (await response.json()) as { reply?: string; error?: string }
      if (response.ok && typeof body.reply === 'string') {
        setTurns([...history, { role: 'assistant', content: body.reply }])
      } else if (body.error === 'copilot_unconfigured') {
        setNotice('The copilot is not configured on this deployment yet. The route refuses to answer without its key.')
        setTurns([...history, { role: 'assistant', content: '' }])
      } else {
        setNotice('The copilot could not reach its model. Try again in a moment.')
      }
    } catch {
      setNotice('The copilot could not be reached. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const lastReplyIndex = turns.reduce((acc, t, i) => (t.role === 'assistant' && t.content ? i : acc), -1)

  return (
    <>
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
      </dialog>
    </>
  )
}
