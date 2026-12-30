'use client'

import { useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { CRITERIA, draftComparison, exampleComparison, type Pays, type Side } from '@/lib/comparison-draft'

const PATH = '/offers/blueprint'
const SIDES = ['a', 'b'] as const

export function ScoreDesk() {
  const [input, setInput] = useState(exampleComparison)
  const [said, setSaid] = useState('')
  const used = useRef(false)
  const draft = draftComparison(input)

  function change(next: Partial<typeof input>) {
    setInput({ ...input, ...next })
    setSaid('')
    if (used.current) return
    used.current = true
    trackClientEvent('blueprint_draft_used', { path: PATH })
  }

  function score(side: Side, index: number, value: number) {
    change({ scores: { ...input.scores, [side]: input.scores[side].map((old, i) => (i === index ? value : old)) } })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft.markdown)
      setSaid('Copied. Replace both TODO lines before you publish.')
      trackClientEvent('blueprint_draft_copied', { path: PATH })
    } catch {
      setSaid('Your browser blocked copying. Select the draft and copy it by hand.')
    }
  }

  return (
    <div className="bp-desk">
      <form className="bp-sheet" onSubmit={(event) => event.preventDefault()}>
        <label className="bp-field">The job you ran in both
          <input type="text" name="task" autoComplete="off" maxLength={120} value={input.task} onChange={(event) => change({ task: event.target.value })} />
        </label>
        <div className="bp-names">
          {SIDES.map((side) => (
            <label key={side} className="bp-field">{side === 'a' ? 'First tool' : 'Second tool'}
              <input type="text" name={`tool-${side}`} autoComplete="off" spellCheck={false} maxLength={32} value={input.names[side]}
                onChange={(event) => change({ names: { ...input.names, [side]: event.target.value } })} />
            </label>
          ))}
        </div>
        <div className="bp-scores">
          <div className="bp-score bp-score-head" aria-hidden="true"><span>Score 1 to 5</span><b>{draft.names.a}</b><b>{draft.names.b}</b></div>
          {CRITERIA.map((criterion, i) => (
            <div className="bp-score" key={criterion.name}>
              <span>{criterion.name}<small>{criterion.weight}% of the score</small></span>
              {SIDES.map((side) => (
                <div key={side} className="bp-slide">
                  <input type="range" min={1} max={5} step={1} value={input.scores[side][i]}
                    aria-label={`${draft.names[side]}: ${criterion.name}`}
                    onChange={(event) => score(side, i, Number(event.target.value))} />
                  <span aria-hidden="true">{input.scores[side][i]}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="bp-score bp-score-total"><span>Weighted score</span><b>{draft.totals.a}</b><b>{draft.totals.b}</b></div>
        </div>
        <label className="bp-field">Who pays you a commission?
          <select name="pays" value={input.pays} onChange={(event) => change({ pays: event.target.value as Pays })}>
            <option value="none">Neither</option>
            <option value="a">{draft.names.a}</option>
            <option value="b">{draft.names.b}</option>
            <option value="both">Both</option>
          </select>
        </label>
        <p className="bp-verdict" aria-live="polite">{draft.standing} {draft.againstPay}</p>
      </form>

      <div className="bp-draft">
        <article aria-label="Your draft">
          <h3>{draft.title}</h3>
          <p>{draft.pick}</p>
          <p className="bp-paid">{draft.disclosure}</p>
          <p>{draft.method}</p>
          <table>
            <thead><tr><th scope="col">Criterion</th><th scope="col">Weight</th><th scope="col">{draft.names.a}</th><th scope="col">{draft.names.b}</th></tr></thead>
            <tbody>{draft.rows.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.weight}</td><td>{row.a}</td><td>{row.b}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Weighted score</th><td /><td>{draft.totals.a}</td><td>{draft.totals.b}</td></tr></tfoot>
          </table>
          {draft.todo.map((line) => <p key={line} className="bp-todo"><b>To do</b> {line}</p>)}
        </article>
        <div className="bp-copy">
          <button type="button" className="cta-secondary" onClick={copy}>Copy the draft as Markdown</button>
          <p role="status">{said || 'What you type stays in this browser.'}</p>
        </div>
      </div>
    </div>
  )
}
