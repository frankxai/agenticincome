'use client'

import { claimExample, disclosure, trialResult } from '@/lib/offer-trial'
import { useState, useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const client = () => true
const server = () => false

export function OfferTrial({ blueprint }: { blueprint: boolean }) {
  const interactive = useSyncExternalStore(subscribe, client, server)
  const [score, setScore] = useState(5)
  const [fixed, setFixed] = useState(false)
  const [missing, setMissing] = useState(false)
  const { decision, followUp } = trialResult(blueprint, score, missing, fixed)

  function download() {
    const lines = [
      '# Fictional editorial exercise',
      new Date().toISOString().slice(0, 10),
      ...(blueprint ? [
        `Patches accepted without edits • Ash 7/8, Cedar ${score}/8. Same tasks and tests.`,
        'I earn a commission on Cedar purchases. Ash has no paid link.',
        missing ? 'Test log missing. Scores are unverified.' : '',
      ] : claimExample(fixed)),
      decision,
      followUp,
    ]
    const url = URL.createObjectURL(new Blob([lines.filter(Boolean).join('\n\n')], { type: 'text/markdown' }))
    const link = document.createElement('a')
    link.href = url
    link.download = blueprint ? 'comparison.md' : 'editor-review.md'
    link.hidden = true
    document.body.append(link)
    try {
      link.click()
    } finally {
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    }
  }
  return (
    <section id="try" className="scroll-mt-24 rounded-2xl border border-border bg-surface p-5">
      <div className="kicker">Worked example · Fictional</div>
      <h2 className="my-3 text-2xl font-semibold">{blueprint ? 'Does the paid link win?' : 'Can a clean scan miss a paid link?'}</h2>
      {blueprint ? (
        <>
          <p>Cedar pays a commission. Both tools tried the same eight fixes. Count only patches that passed every test without edits.</p>
          <div className="mt-4 flex justify-between"><span>Ash · No commission</span><strong>7/8</strong></div>
          <div className="my-2 flex gap-1" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-sm ${i < 7 ? 'bg-slate-300' : 'bg-border'}`} />)}
          </div>
          <label className="block"><span className="flex justify-between"><span>Cedar · Move the slider</span><strong>{score}/8</strong></span>
            <input disabled={!interactive} type="range" min="0" max="8" value={score} onChange={event => setScore(Number(event.target.value))} className="block h-11 w-full accent-emerald-400" />
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input disabled={!interactive} type="checkbox" checked={missing} onChange={event => setMissing(event.target.checked)} />
            The test log is missing
          </label>
        </>
      ) : (
        <>
          <p>The free <a className="text-accent underline" href="https://github.com/frankxai/agentic-business-os/blob/ba404c30d0d3aff49586a1257b2e441f005aaf6e/packs/claims-guard-pack/scripts/claims-guard.mjs">v0.2.0 scanner</a> passed the original draft. The word affiliate appeared only in the link address.</p>
          <div className="my-3 rounded-xl bg-bg p-4">
            {fixed && <p>{disclosure}</p>}
            <span>Link text • Get this tool</span>
            <code className="block break-all text-sm text-muted">?affiliate=sponsor</code>
          </div>
          <label className="flex min-h-11 items-center gap-3"><input disabled={!interactive} type="checkbox" checked={fixed} onChange={e => setFixed(e.target.checked)} />Add a visible disclosure</label>
        </>
      )}
      <p role="status" className="mt-3 text-lg font-semibold text-ink">{decision}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{followUp}</p>
      <noscript>Enable JavaScript to change and save this example.</noscript>
      <button disabled={!interactive} type="button" className="cta-secondary mt-4" onClick={download}>Save example (.md)</button>
      <button disabled={!interactive} type="button" className="ml-2 min-w-11 min-h-11 text-sm underline" onClick={() => {
        setScore(5)
        setFixed(false)
        setMissing(false)
      }}>Reset</button>
    </section>
  )
}
