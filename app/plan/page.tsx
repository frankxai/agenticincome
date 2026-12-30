import type { Metadata } from 'next'
import Link from 'next/link'
import { getLink } from '@/lib/affiliate'
import { checkoutUrl, offers } from '@/lib/offers'
import { baseOpenGraph } from '@/lib/open-graph'
import { isCheckoutLive } from '@/lib/polar'
import { PATH, RULES } from '@/lib/sales-plan'
import { getSubscribeDestination } from '@/lib/subscribe-security'
import { SalesPlanner, type OfferCard } from './SalesPlanner'
import './plan.css'

const path = '/plan'
const title = 'One-week sales plan'
const description = 'Answer three questions to find what is blocking your next sale. Get this week’s steps, the time each one takes and the number to check.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

export default function PlanPage() {
  const cards = Object.fromEntries(offers.map((offer): [string, OfferCard] => [offer.slug, {
    title: offer.accessMode === 'scope-first' ? 'Page sprint' : offer.title,
    price: offer.price,
    // The same server-side test the offer page uses, so the two never disagree.
    live: Boolean(checkoutUrl(offer) || isCheckoutLive(offer.slug)),
    scoped: offer.accessMode === 'scope-first',
    free: offer.price === 'Free',
  }]))
  const partnerLinks = Object.fromEntries(['Higgsfield', 'ElevenLabs', 'Circle'].map((tool) => [tool, getLink(tool)]))

  return (
    <div className="sp">
      <header className="sp-head">
        <h1>Find what is blocking your next sale.</h1>
        <p>Answer three questions and get a plan for this week: what to do, how long it takes and which number to check.</p>
      </header>

      <SalesPlanner cards={cards} partnerLinks={partnerLinks} captureOpen={getSubscribeDestination().mode !== 'unwired'} />

      <section className="sp-rules" aria-labelledby="sp-rules-title">
        <h2 id="sp-rules-title">How the plan is chosen</h2>
        <p>
          The rules are fixed and listed here. The plan starts at the first point where buyers stop, because work
          further along cannot help until that point is clear. It does not predict what you will earn.
        </p>
        <dl>
          {PATH.map(({ id, label }) => {
            const tool = RULES[id].tool('service')
            return (
              <div key={id}>
                <dt>{label}</dt>
                <dd>
                  <strong>{RULES[id].headline}</strong>
                  <span>Free tool: <Link href={tool.href}>{tool.label}</Link></span>
                </dd>
              </div>
            )
          })}
        </dl>
        <p className="sp-small">
          Some plans mention a partner tool. We earn a commission if you subscribe through that link, and a free
          alternative is always named beside it. <Link href="/disclosure">How affiliate links work here</Link>
        </p>
      </section>
    </div>
  )
}
