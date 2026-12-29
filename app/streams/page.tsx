import type { Metadata } from 'next'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { isCheckoutLive } from '@/lib/polar'
import { StreamFinder } from './StreamFinder'
import './streams.css'

const path = '/streams'
const title = 'Compare six ways to earn with AI agents'
const description = 'Set your hours, your target and your reach. See how many customers client work, monthly service, kits, communities, software and comparisons would each need.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

export default function StreamsPage() {
  return (
    <div className="sf">
      <header className="sf-head">
        <h1>See which income stream fits the month you have</h1>
        <p>Compare six ways to earn with AI agents. Each one shows the customers it needs, the hours it takes and the people you would have to reach.</p>
      </header>
      <noscript><p className="sf-noscript">JavaScript is off, so the sliders do not work. The page shows the example of 12 hours a week, €2,000 a month and 400 people.</p></noscript>
      <StreamFinder blueprintNote={isCheckoutLive('blueprint') ? '$67' : '$67, checkout closed'} />
      <section className="sf-limits">
        <h2>What the numbers leave out</h2>
        <div>
          <p>Every starting value on this page is one of our starting guesses, set on 29 December 2026. No customer data sits behind them. They exist so you have something specific to disagree with.</p>
          <p>The result is arithmetic for one steady month. Tax, refunds, sick weeks and slow payers are missing. A stream marked “Fits” can still fail because nobody wants the offer. Test that first.</p>
          <p>We sell products for some of these streams and earn commission from some tools. Neither changes a result here, and there are no partner links on this page. <Link href="/disclosure">Read how we disclose</Link>.</p>
        </div>
      </section>
    </div>
  )
}
