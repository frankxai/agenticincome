import type { Metadata } from 'next'
import Link from 'next/link'
import { TrackOnView } from '@/components/TrackOnView'
import { checkoutUrl, getOffer } from '@/lib/offers'
import '../../offers/blueprint/blueprint.css'

export const metadata: Metadata = {
  title: 'Your Blueprint download',
  description: 'Where to find your files after you buy the Agentic Income Blueprint, and what to open first.',
  robots: { index: false, follow: false },
}

export default function BlueprintDelivery() {
  const open = Boolean(checkoutUrl(getOffer('blueprint')!))

  return (
    <div className="bp bp-chapter">
      <TrackOnView event="delivery_view" payload={{ offer: 'blueprint', source: 'delivery-page' }} />
      <p className="bp-name">Agentic Income Blueprint</p>
      <h1>Open your files</h1>
      <p className="bp-lead">
        {open
          ? 'Your download is in your Whop account, under the email address you paid with.'
          : 'The Blueprint is not on sale yet, so there is nothing to download today.'}
      </p>
      {open ? <p><a href="https://whop.com/login">Sign in to Whop</a></p> : null}
      <h2>Your first ten minutes</h2>
      <ol>
        <li>Download the zip file and unpack it. Keep the folder together.</li>
        <li>Open <b>START-HERE.html</b> in your browser, then open the desk from there.</li>
        <li>In Plan, replace the example numbers with your own.</li>
        <li>Choose one route and print the plan.</li>
      </ol>
      <h2>When something is wrong</h2>
      <p>If a file is missing or broken, write to <a href="mailto:frank@frankx.ai">frank@frankx.ai</a>. Never send card details. You can ask for a full refund within 30 days of buying.</p>
      <p><Link href="/offers/blueprint">What is in the package</Link></p>
    </div>
  )
}
