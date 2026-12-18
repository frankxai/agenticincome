import type { Metadata } from 'next'
import Link from 'next/link'
import { OfferForge } from '@/components/OfferForge'
import { baseOpenGraph } from '@/lib/open-graph'
import '../offer-brief/offer-brief.css'

const path = '/workbench/offer-forge'
const title = 'Offer designer'
const description = 'Turn a buyer and a problem into a one-page offer with three call-to-action slots, a price band to test and a list of claims to avoid. It runs in your browser.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

export default function OfferForgePage() {
  return <div className="ob-workspace">
    <nav aria-label="Breadcrumb" className="ob-breadcrumb"><Link href="/workbench">Workbench</Link><span aria-hidden="true">/</span><span aria-current="page">Offer designer</span></nav>
    <header className="ob-header">
      <h1>Design one offer.</h1>
      <p>Pick a buyer, say the problem in their words and the capability they gain. You get a first draft to test with a waitlist, not a forecast.</p>
    </header>
    <OfferForge />
    <noscript><p className="ob-note">Enable JavaScript to build the sheet.</p></noscript>
    <section className="mt-14 max-w-2xl border-t border-border pt-7 text-muted">
      <h2 className="text-2xl font-semibold text-ink">What to do with the sheet</h2>
      <p className="mt-3">Put the three calls to action on one page, ask the waitlist questions, and read the price-band answers before you build. Price bands here are starting points to test, not evidence.</p>
      <Link href="/workbench/offer-brief" className="cta-secondary mt-5">Cost the offer in a brief</Link>
    </section>
  </div>
}
