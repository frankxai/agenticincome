'use client'

import { useRef, useState } from 'react'
import { trackClientEvent } from '@/lib/client-analytics'
import { LIMITS, ROUTES, clampField, runTrial, type FieldKey, type RouteKey } from '@/lib/route-trial'

const FIELDS: { key: FieldKey; label: string; hint: string }[] = [
  { key: 'hours', label: 'Hours you will put in first', hint: 'Making it, publishing it and telling people' },
  { key: 'rate', label: 'What an hour of yours is worth, in €', hint: 'What someone would pay you for it' },
  { key: 'leaves', label: 'What one sale leaves you, in €', hint: 'After tax, fees and refunds' },
  { key: 'buyers', label: '', hint: 'A guess until you have counted' },
]
const count = (value: number) => value.toLocaleString('en-GB')
const startText = (route: RouteKey) =>
  Object.fromEntries(FIELDS.map(({ key }) => [key, String(ROUTES[route].start[key])])) as Record<FieldKey, string>

export function RouteTrial() {
  const [route, setRoute] = useState<RouteKey>('product')
  const [text, setText] = useState(() => startText('product'))
  const counted = useRef(false)

  const numbers = Object.fromEntries(FIELDS.map(({ key }) => [key, clampField(key, Number.parseFloat(text[key]), ROUTES[route].per)])) as Record<FieldKey, number>
  const { sale, sales: many, people: who, per, guess } = ROUTES[route]
  const { repay, sales, people, peopleIfHalf } = runTrial(numbers, per)

  function used() {
    if (counted.current) return
    counted.current = true
    trackClientEvent('blueprint_trial_used', { path: '/offers/blueprint' })
  }

  return (
    <div className="bp-trial">
      <form onSubmit={(event) => event.preventDefault()}>
        <fieldset className="bp-routes">
          <legend>What would you sell?</legend>
          {(Object.keys(ROUTES) as RouteKey[]).map((key) => (
            <label key={key}>
              <input type="radio" name="route" value={key} checked={route === key}
                onChange={() => { setRoute(key); setText(startText(key)); used() }} />
              <span>{ROUTES[key].name}</span>
            </label>
          ))}
        </fieldset>
        <div className="bp-fields">
          {FIELDS.map(({ key, label, hint }) => (
            <label key={key}>
              <span>{key === 'buyers' ? guess : label}</span>
              <input type="number" inputMode="decimal" min={LIMITS[key].min} max={key === 'buyers' ? per : LIMITS[key].max} step="any" value={text[key]}
                aria-describedby={`bp-hint-${key}`}
                onChange={(event) => { setText({ ...text, [key]: event.target.value }); used() }}
                onBlur={() => setText({ ...text, [key]: String(numbers[key]) })} />
              <small id={`bp-hint-${key}`}>{hint}</small>
            </label>
          ))}
        </div>
      </form>
      <div className="bp-answer">
        <div aria-live="polite" aria-atomic="true">
          <p className="bp-big"><strong>{count(people)}</strong> {who}</p>
          <p>
            You need {count(sales)} {sales === 1 ? sale : many} to repay €{count(repay)} of your time. If only half as many
            people say yes, that becomes {count(peopleIfHalf)} {who}.
          </p>
        </div>
        <p className="bp-soft">
          The starting numbers are made up. This is a sum on what you type, and it does not predict income. Nothing you type is sent to us.
        </p>
      </div>
    </div>
  )
}
