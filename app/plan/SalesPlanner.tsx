'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { EmailCapture } from '@/components/EmailCapture'
import { TrackedLink } from '@/components/TrackedLink'
import { trackClientEvent } from '@/lib/client-analytics'
import {
  answersFromHash, BLOCKED, buildSalesPlan, duration, hashFromAnswers, HOURS, PATH, salesPlanMarkdown, SELLING,
  type Answers, type SalesPlan,
} from '@/lib/sales-plan'

export type OfferCard = { title: string; price: string; live: boolean; scoped: boolean; free: boolean }

type Key = keyof Answers
type Option = { id: string; label: string; detail: string }
const QUESTIONS: { key: Key; ask: string; short: string; options: readonly Option[] }[] = [
  { key: 'selling', ask: 'What do you want to sell?', short: 'Selling', options: SELLING },
  { key: 'blocked', ask: 'Where do buyers stop?', short: 'Buyers stop', options: BLOCKED },
  { key: 'hours', ask: 'How much time do you have this week?', short: 'Time', options: HOURS },
]

function subscribe(refresh: () => void) {
  window.addEventListener('hashchange', refresh)
  window.addEventListener('popstate', refresh)
  return () => {
    window.removeEventListener('hashchange', refresh)
    window.removeEventListener('popstate', refresh)
  }
}

/** Answers live in the address, so Back, refresh and a shared link all work. */
function goTo(answers: Answers) {
  const hash = hashFromAnswers(answers)
  window.history.pushState(null, '', hash === '#' ? window.location.pathname + window.location.search : hash)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

function BuyerPath({ plan }: { plan: SalesPlan | null }) {
  const at = plan ? PATH.findIndex((point) => point.id === plan.point) : -1
  return (
    <ol className="sp-path" aria-label="The buyer’s path">
      {PATH.map((point, index) => {
        const state = at < 0 ? 'idle' : index < at ? 'clear' : index === at ? 'stop' : 'after'
        return (
          <li key={point.id} data-state={state}>
            <span className="sp-dot" aria-hidden="true" />
            <span>{point.label}{state === 'stop' && <em>Start here</em>}</span>
          </li>
        )
      })}
    </ol>
  )
}

function StepList({ steps }: { steps: SalesPlan['now'] }) {
  return (
    <ol className="sp-steps">
      {steps.map((step) => (
        <li key={step.title}>
          <div><strong>{step.title}</strong><p>{step.detail}</p></div>
          <span>{duration(step.minutes)}</span>
        </li>
      ))}
    </ol>
  )
}

export function SalesPlanner({ cards, partnerLinks, captureOpen }: {
  cards: Record<string, OfferCard>
  partnerLinks: Record<string, string | null>
  captureOpen: boolean
}) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  const answers = answersFromHash(hash)
  const plan = buildSalesPlan(answers)
  const asked = QUESTIONS.filter((q) => !(q.key === 'blocked' && answers.selling === 'undecided'))
  const current = asked.find((q) => !answers[q.key])
  const number = current ? asked.indexOf(current) + 1 : asked.length

  const [notice, setNotice] = useState('')
  const questionRef = useRef<HTMLHeadingElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // Follow the visitor's own choice only, so a shared link opens at the top.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const target = plan ? resultRef.current : questionRef.current
    target?.focus({ preventScroll: true })
    if (window.matchMedia('(max-width: 899px)').matches) target?.scrollIntoView({ block: 'start' })
  })

  function choose(next: Answers) {
    moved.current = true
    setNotice('')
    const finished = buildSalesPlan(next)
    if (finished) trackClientEvent('sales_plan_finished', { offer: finished.offer.slug, state: finished.point })
    goTo(next)
  }

  function change(key: Key) {
    const index = QUESTIONS.findIndex((q) => q.key === key)
    choose(Object.fromEntries(QUESTIONS.slice(0, index).map((q) => [q.key, answers[q.key]])))
  }

  async function copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text)
      setNotice(done)
    } catch {
      setNotice('Copying is blocked in this browser. Select the plan and copy it by hand.')
    }
  }

  const card = plan ? cards[plan.offer.slug] : undefined
  const partnerHref = plan?.partner ? partnerLinks[plan.partner.tool] : null

  return (
    <div className="sp-grid">
      <div className="sp-ask">
        {asked.filter((q) => answers[q.key]).length > 0 && (
          <dl className="sp-answers">
            {asked.filter((q) => answers[q.key]).map((q) => (
              <div key={q.key}>
                <dt>{q.short}</dt>
                <dd>
                  {q.options.find((option) => option.id === answers[q.key])?.label}
                  <button type="button" onClick={() => change(q.key)} aria-label={`Change answer: ${q.short.toLowerCase()}`}>Change</button>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {current ? (
          <div role="group" aria-labelledby="sp-question">
            <p className="sp-count">Question {number} of {asked.length}</p>
            <h2 id="sp-question" ref={questionRef} tabIndex={-1}>{current.ask}</h2>
            <div className="sp-options">
              {current.options.map((option) => (
                <button key={option.id} type="button" onClick={() => choose({ ...answers, [current.key]: option.id })}>
                  <strong>{option.label}</strong><span>{option.detail}</span>
                </button>
              ))}
            </div>
            <p className="sp-small">No account or email needed.</p>
          </div>
        ) : plan && (
          <div className="sp-next">
            <h2>Start with the free tool</h2>
            <p>{plan.tool.what}</p>
            <Link href={plan.tool.href} className="cta">{plan.tool.label}</Link>
            <div className="sp-actions">
              <button type="button" onClick={() => {
                trackClientEvent('sales_plan_copied', { state: plan.point })
                void copy(salesPlanMarkdown(plan, window.location.href), 'Plan copied.')
              }}>Copy the plan</button>
              <button type="button" onClick={() => void copy(window.location.href, 'Link copied.')}>Copy a link to it</button>
            </div>
            <p className="sp-small" role="status">{notice}</p>
          </div>
        )}
      </div>

      <article className="sp-sheet" data-ready={plan ? '' : undefined}>
        <BuyerPath plan={plan} />
        {plan ? (
          <>
            <h2 ref={resultRef} tabIndex={-1}>{plan.headline}</h2>
            <p className="sp-why">{plan.why}</p>
            <h3>This week <span>{duration(plan.minutes)}</span></h3>
            <StepList steps={plan.now} />
            {plan.later.length > 0 && (
              <details>
                <summary>Next, when you have more time ({plan.later.length})</summary>
                <StepList steps={plan.later} />
              </details>
            )}
            <div className="sp-check"><h3>Check this number</h3><p>{plan.check}</p></div>
          </>
        ) : (
          <>
            <p className="sp-blank-title">Your plan for this week</p>
            <dl className="sp-blank">
              <div><dt>Where buyers stop</dt><dd>The one point to work on first, and why.</dd></div>
              <div><dt>This week’s steps</dt><dd>What to do, in order, with the time each step takes.</dd></div>
              <div><dt>The number to check</dt><dd>One figure that tells you whether it worked.</dd></div>
              <div><dt>A free tool</dt><dd>It helps with the plan, and it is on this site.</dd></div>
            </dl>
          </>
        )}
      </article>

      {plan && (
        <div className="sp-extra">
          {plan.partner && (
            <section aria-label="Partner tool">
              <h3>If you need a tool</h3>
              <p><strong translate="no">{plan.partner.tool}</strong></p>
              <p>{plan.partner.use}</p>
              {partnerHref && (
                <>
                  <p className="sp-small">We earn a commission if you subscribe through this link.</p>
                  <TrackedLink href={partnerHref} target="_blank" rel="sponsored nofollow noopener"
                    event="affiliate_click" payload={{ tool: plan.partner.tool, source: 'sales-plan' }}>
                    Try {plan.partner.tool} (affiliate)
                  </TrackedLink>
                </>
              )}
              <p>
                Free alternative: {plan.partner.alternativeHref
                  ? <a href={plan.partner.alternativeHref} target="_blank" rel="noopener">{plan.partner.alternative}</a>
                  : plan.partner.alternative}
              </p>
            </section>
          )}
          {!plan.partner && (
            <section aria-label="Tools"><h3>Tools to buy</h3><p>None. You can finish this week’s steps with what you have.</p></section>
          )}
          {card && (
            <section aria-label={card.free ? 'Free kit' : 'Paid help'}>
              <h3>{card.scoped ? 'Get it built with you' : card.free ? 'A free kit for this step' : 'A paid pack for this step'}</h3>
              <p><strong>{card.title}</strong> <span className="sp-price">{card.price}</span></p>
              <p>{plan.offer.why}</p>
              <TrackedLink href={`/offers/${plan.offer.slug}`} event="owned_offer_clicked"
                payload={{ source: 'sales-plan', state: card.live ? 'open' : 'closed' }}>
                {card.scoped ? 'See what is included' : card.live ? 'See the files and buy' : 'See what is inside'}
              </TrackedLink>
              {!card.live && !card.scoped && !card.free && <p className="sp-small">Checkout is closed for now. You can inspect it for free.</p>}
            </section>
          )}
        </div>
      )}

      {plan && captureOpen && (
        <div className="sp-capture">
          <EmailCapture headline="Hear when new plans are added" sub="One short email when a plan or tool changes. Leave any time."
            source={`sales-plan-${plan.point}`} buttonLabel="Keep me posted" />
        </div>
      )}
    </div>
  )
}
