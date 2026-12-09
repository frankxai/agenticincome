import type { Metadata } from 'next'
import Link from 'next/link'
import { AppBuilderCost } from '@/components/AppBuilderCost'
import { baseOpenGraph } from '@/lib/open-graph'
import '../offer-brief/offer-brief.css'

const path = '/workbench/app-builder-cost'
const title = 'AI app builder credit-to-cost calculator'
const description = 'Compare the cost to deliver the same application in Replit, Manus, Kimi, Kilo and Emergent using your own receipts, hosting charges and hands-on time.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

export default function AppBuilderCostPage() {
  return <div className="ob-workspace">
    <nav aria-label="Breadcrumb" className="ob-breadcrumb"><Link href="/workbench">Workbench</Link><span aria-hidden="true">/</span><span aria-current="page">App builder costs</span></nav>
    <header className="ob-header">
      <h1>What did the build cost?</h1>
      <p>One application, five possible builders. Turn your credit receipt, hosting bill and hands-on time into a comparable delivery cost.</p>
    </header>
    <AppBuilderCost />
    <noscript><p className="ob-note">Enable JavaScript to calculate and download your receipts. The allocation formula is below.</p></noscript>
    <section className="mt-14 max-w-2xl border-t border-border pt-7 text-muted">
      <h2 className="text-2xl font-semibold text-ink">From build cost to a client quote</h2>
      <p className="mt-3">Write one buyer acceptance test before starting. Keep the same inputs, deployment target, hourly rate and hosting window across builders. Include every retry required to pass.</p>
      <p className="mt-3">Divide the credit-bearing price by the granted credits, then multiply by the included credits consumed. Add separate charges, hosting and hours worked at your rate. This allocates a share of a subscription to one job. The cash required to buy the plan can be higher.</p>
      <p className="mt-3">For subscriptions without a comparable meter, choose direct billing and enter a documented share of the fee. Keep maintenance and support outside this build receipt, then price both explicitly in the offer.</p>
      <Link href="/workbench/offer-brief" className="cta-secondary mt-5">Build a costed offer brief</Link>
    </section>
  </div>
}
