'use client'

import { useEffect, useRef, useState, type FormEvent, type Ref } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { BASIS, HELP_ADDRESS, STOPS, askForHelp, askForReview, reviewAsText } from '@/lib/site-review/text'
import type { Fix, Picture, Review, Update } from '@/lib/site-review/types'

const SKILL_URL = 'https://github.com/frankxai/claude-skills-library/tree/main/packs/web-excellence/skills/site-review'
const PATH = '/workbench/site-review'
const LOST = 'The connection was lost before the review finished. Try once more.'

type State =
  | { at: 'example' }
  | { at: 'running'; site: string; steps: string[] }
  | { at: 'done'; review: Review }
  | { at: 'stopped'; reason: string }

export function SiteReview({ open, example }: { open: boolean; example: Review }) {
  const [asked, setAsked] = useState(false)
  const [state, setState] = useState<State>({ at: 'example' })
  const [address, setAddress] = useState('')
  const [allowed, setAllowed] = useState(false)
  const [problem, setProblem] = useState<{ field: 'address' | 'allowed'; text: string } | null>(null)
  const running = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => () => running.current?.abort(), [])
  useEffect(() => { if (state.at === 'done' || state.at === 'stopped') heading.current?.focus() }, [state.at])

  async function start(event: FormEvent) {
    event.preventDefault()
    const missing = !address.trim() ? { field: 'address' as const, text: 'Enter the address of your website, such as example.com.' }
      : !allowed ? { field: 'allowed' as const, text: 'Tick the box to confirm you may have this site checked.' } : null
    setProblem(missing)
    if (missing) return document.getElementById(`sr-${missing.field}`)?.focus()
    if (!open) {
      trackClientEvent('site_review_asked', { path: PATH })
      setAsked(true)
      window.location.href = askForReview(address.trim())
      return
    }

    const control = new AbortController()
    running.current = control
    setState({ at: 'running', site: address.trim(), steps: ['Starting a browser'] })
    trackClientEvent('site_review_started', { path: PATH })
    const stop = (reason: string) => { setState({ at: 'stopped', reason }); trackClientEvent('site_review_stopped', { path: PATH }) }
    try {
      const response = await fetch('/api/site-review', {
        method: 'POST', signal: control.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: address, allowed }),
      })
      if (!response.ok || !response.body) {
        const answer = (await response.json().catch(() => null)) as { error?: string } | null
        return stop(answer?.error ?? LOST)
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
      let rest = ''
      for (;;) {
        const { done, value } = await reader.read()
        const lines = (rest + (value ?? '')).split('\n')
        rest = done ? '' : (lines.pop() ?? '')
        for (const line of lines.filter(Boolean)) {
          const update = JSON.parse(line) as Update
          if (update.type === 'step') setState((s) => (s.at === 'running' ? { ...s, steps: [...s.steps, update.text] } : s))
          if (update.type === 'error') return stop(update.text)
          if (update.type === 'review') {
            trackClientEvent('site_review_finished', { path: PATH })
            return setState({ at: 'done', review: update.review })
          }
        }
        if (done) return stop(LOST)
      }
    } catch {
      if (!control.signal.aborted) stop(LOST)
    }
  }

  function cancel() {
    running.current?.abort()
    setState({ at: 'example' })
  }

  return (
    <>
      <form className="sr-form" onSubmit={start} noValidate>
        <div className="ob-field sr-address">
          <label htmlFor="sr-address">Your website</label>
          <input id="sr-address" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} value={address}
            onChange={(e) => setAddress(e.target.value)} aria-invalid={problem?.field === 'address'} aria-describedby="sr-note sr-problem" />
        </div>
        <button type="submit" className="cta sr-start" disabled={state.at === 'running'}>{state.at === 'running' ? 'Reviewing' : open ? 'Review my site' : 'Ask for my review'}</button>
        <label className="sr-check" htmlFor="sr-allowed">
          <input id="sr-allowed" type="checkbox" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} aria-invalid={problem?.field === 'allowed'} aria-describedby="sr-problem" />
          <span>This is my site, or its owner asked me to check it.</span>
        </label>
        <p id="sr-problem" className="sr-problem" role="alert">{problem?.text}</p>
        <p id="sr-note" className="ob-note sr-note">
          {open ? 'Takes one to four minutes. No email needed.' : 'This opens an email to Frank, who runs the review and replies with the result.'} Up to three pages. Your forms are tried but never sent. <a href="/privacy">What happens to the data</a>
        </p>
        <p className="sr-problem sr-asked" role="status">{asked && <>Your mail program should have opened. If not, write to <a href={`mailto:${HELP_ADDRESS}`}>{HELP_ADDRESS}</a>.</>}</p>
      </form>

      <section className="ob-paper sr-paper" aria-busy={state.at === 'running'} aria-label="Review">
        {state.at === 'running' && <Running site={state.site} steps={state.steps} onCancel={cancel} />}
        {state.at === 'stopped' && (
          <div className="sr-body">
            <h2 ref={heading} tabIndex={-1}>The review stopped</h2>
            <p className="ob-buyer">{state.reason}</p>
            <p className="sr-links"><a href={SKILL_URL}>Get the free skill</a><button type="button" onClick={() => setState({ at: 'example' })}>Show the example again</button></p>
          </div>
        )}
        {state.at === 'example' && <Result review={example} label="Real review of our own site, 22 December 2026" />}
        {state.at === 'done' && <Result review={state.review} heading={heading} own />}
      </section>
    </>
  )
}

function Running({ site, steps, onCancel }: { site: string; steps: string[]; onCancel: () => void }) {
  return (
    <div className="sr-body">
      <h2>Reviewing {site}</h2>
      <ol className="sr-steps">
        {steps.map((step, i) => <li key={i} data-now={i === steps.length - 1 || undefined}>{step}</li>)}
      </ol>
      <p className="ob-sr" role="status">{steps.at(-1)}</p>
      <p className="sr-links"><button type="button" onClick={onCancel}>Stop</button></p>
    </div>
  )
}

function Result({ review, label, heading, own = false }: { review: Review; label?: string; heading?: Ref<HTMLHeadingElement>; own?: boolean }) {
  const [copied, setCopied] = useState('')
  const count = review.fixes.length
  async function copy() {
    try { await navigator.clipboard.writeText(reviewAsText(review)); setCopied('Copied.') } catch { setCopied('Your browser did not allow copying. Use the download.') }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([reviewAsText(review)], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `site-review-${review.site.replace(/[^a-z0-9.-]/gi, '')}.txt`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="sr-body">
      {label && <p className="ob-tag sr-label">{label}</p>}
      <h2 ref={heading} tabIndex={heading ? -1 : undefined}>{!own ? 'What it found on this website' : count === 0 ? 'Nothing to fix was found' : `Fix ${count === 1 ? 'this' : 'these'} first on ${review.site}`}</h2>
      {label && <p className="ob-buyer">We have since fixed all three. This is the review as it was.</p>}
      {count === 0 && <p className="ob-buyer">None of our checks found a problem on {review.pages.length === 1 ? 'the page' : `the ${review.pages.length} pages`} we opened. That is not a promise that there are none.</p>}
      {own && count > 0 && review.fixes.every((f) => f.stops < 3) && <p className="ob-buyer">We found nothing that stops a customer from acting. These are the most useful improvements.</p>}
      {review.read !== 'yes' && <p className="sr-warning">{review.read === 'off' ? 'No AI read your pages this time.' : 'The AI that reads your pages did not answer.'} This list holds only what a program can measure. It says nothing about an unclear offer, missing facts or two places that disagree.</p>}
      <ol className="sr-fixes">{review.fixes.map((fix, i) => <FixItem key={i} fix={fix} n={i + 1} />)}</ol>
      {review.more.length > 0 && <details className="sr-more"><summary>{review.more.length} more found</summary><ul>{review.more.map((title, i) => <li key={i}>{title}</li>)}</ul></details>}
      {own && review.notChecked.length > 0 && <details className="sr-more"><summary>What was not checked</summary><ul>{review.notChecked.map((text, i) => <li key={i}>{text}</li>)}</ul></details>}
      {own && (
        <div className="sr-next">
          <h3>What now?</h3>
          <p>Give the list to whoever looks after your site, or paste it into your coding agent. This page does not keep a copy.</p>
          <p className="sr-links"><button type="button" onClick={copy}>Copy the list</button><button type="button" onClick={download}>Download it</button></p>
          <p role="status" className="ob-note">{copied}</p>
          <h3>Rather have it done?</h3>
          <p>That is paid work. The email already holds this list. You get a scope and a price first, and you decide then.</p>
          <a href={askForHelp(review)} onClick={() => trackClientEvent('site_review_help_asked', { path: PATH })} className="cta">Ask Frank to fix these</a>
          <p className="ob-note">Or write to {HELP_ADDRESS}.</p>
        </div>
      )}
    </div>
  )
}

function FixItem({ fix, n }: { fix: Fix; n: number }) {
  return (
    <li className="sr-fix">
      <div>
        <h3><span aria-hidden="true">{n}</span>{fix.title}</h3>
        <p className="sr-effect" data-stops={fix.stops}>{STOPS[fix.stops] ?? STOPS[1]}</p>
        <p>{fix.why}</p>
        <p className="sr-change"><strong>Change this:</strong> {fix.fix}</p>
        <div className="sr-evidence">{fix.evidence.split(/ against (?=")/).map((part, i) => <p key={i}>{part}</p>)}</div>
        <p className="ob-note">{fix.where}{fix.places > 1 ? `, and ${fix.places - 1} more ${fix.places === 2 ? 'place' : 'places'}` : ''}. {BASIS[fix.basis]}.</p>
      </div>
      {fix.picture && <Crop picture={fix.picture} />}
    </li>
  )
}

/** The part of the screenshot around the marked element, or its first screen. */
function Crop({ picture: { src, width, height, mark } }: { picture: Picture }) {
  const w = Math.min(width, Math.max(width < 600 ? width : 640, (mark?.w ?? 0) + 60))
  const h = Math.min(height, Math.max(Math.round(w * (width < 600 ? 1.25 : 0.7)), Math.min((mark?.h ?? 0) + 60, 900)))
  const x = mark ? Math.max(0, Math.min(mark.x + mark.w / 2 - w / 2, width - w)) : 0
  const y = mark ? Math.max(0, Math.min(mark.y + Math.min(mark.h, h) / 2 - h / 2, height - h)) : 0
  return (
    <svg className="sr-crop" viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={mark ? 'Screenshot with the place marked' : 'Screenshot of the moment it happened'}>
      <image href={src} width={width} height={height} />
      {mark && <rect x={mark.x - 4} y={mark.y - 4} width={mark.w + 8} height={mark.h + 8} rx="4" />}
    </svg>
  )
}
