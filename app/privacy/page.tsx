import type { Metadata } from 'next'
import { baseOpenGraph } from '@/lib/open-graph'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How Agentic Income handles access requests, analytics events, and outbound links.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Privacy',
    description: 'How Agentic Income handles access requests, analytics events, and outbound links.',
    url: '/privacy',
  },
  twitter: {
    card: 'summary',
    title: 'Privacy · Agentic Income',
    description: 'How Agentic Income handles access requests, analytics events, and outbound links.',
  },
}

// Set by vite.config.mts in the Cloudflare build only. Vercel analytics is left out of that build.
const onCloudflare = process.env.CLOUDFLARE_BUILD === '1'

export default function PrivacyPage() {
  return (
    <div className="py-16">
      <section className="max-w-3xl">
        <div className="kicker">Privacy</div>
        <h1 className="mt-3 text-5xl font-semibold leading-[1.02] text-ink">Data boundaries you can inspect.</h1>
        <p className="mt-5 text-xl leading-8 text-muted">
          Agentic Income is published by Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in Amsterdam. For questions about the site or your data, use the contact details in the{' '}
          <a href="https://www.frankx.ai/legal/imprint" className="underline underline-offset-4">business imprint</a>.
        </p>
        <p className="mt-3 text-xl leading-8 text-muted">
          Agentic Income uses minimal first-party events to understand which public routes are useful. Access requests are handled according to the runtime state shown below.
        </p>
      </section>

      <section className="section-band max-w-3xl space-y-8 text-sm leading-7 text-muted">
        <div>
          <h2 className="text-2xl font-semibold text-ink">Access requests</h2>
          <p className="mt-3">
            When an intake webhook is configured, the email address and source are sent to that configured service. When a concierge address is configured, the site can prepare a mail message for you to send. When neither exists, the site does not retain the address and says so in the interface.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-ink">Analytics</h2>
          <p className="mt-3">
            Interaction events can include the page, the destination link, offer, source label, and an opaque request ID. Raw email addresses are not placed in analytics events.{' '}
            {onCloudflare ? (
              <>This site runs on Cloudflare, which processes the technical details of each request, such as your internet address, to deliver and protect it. Vercel Web Analytics and Speed Insights are not used. Cloudflare Web Analytics counts page views and loading times. It sets no cookies and does not follow you to other sites. Interaction events go to our own server and are forwarded only when an analytics service is configured.</>
            ) : (
              <>Page views and these interaction events are measured with Vercel Web Analytics, which does not use third-party cookies: Vercel counts visitors with a hash of the incoming request that it discards after 24 hours, and reports only aggregated statistics. Interaction events sent to Vercel carry at most two labels (for example the tool and source) and never the destination URL, request ID, or email address. Speed Insights measures page performance under Vercel&apos;s own terms. Cloudflare Web Analytics also counts page views and loading times. It sets no cookies and does not follow you to other sites.</>
            )}
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-ink">Site reviews</h2>
          <p className="mt-3">
            When you start a <Link href="/workbench/site-review" className="underline underline-offset-4">site review</Link>, a browser on our server opens up to three public pages of the address you enter. It fills in forms with made-up details and stops them before anything is sent. The pages&apos; words and screenshots are sent to an AI model through Vercel AI Gateway to be read. The result goes to your browser and is not stored here. To limit use, we keep a scrambled form of your internet address and of the site&apos;s name for one day. The reviewed address is never placed in analytics events. If you ask for a review or for help by email, Frank gets your message and uses it only to answer you.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-ink">External destinations</h2>
          <p className="mt-3">
            GitHub repositories, tool providers, and future payment providers operate under their own privacy terms. A disclosed affiliate route may identify Agentic Income as the referrer; the recommendation standard remains available on the Trust page.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-ink">Your privacy rights</h2>
          <p className="mt-3">For privacy requests, <a href="mailto:frank@frankx.ai?subject=Agentic%20Income%20privacy%20request">email Frank Riemer</a>. You can request access, correction, erasure, restriction or portability where applicable, object to processing, or withdraw consent. You may lodge a complaint with the <a href="https://www.autoriteitpersoonsgegevens.nl/">Dutch Data Protection Authority</a>.</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-ink">Current runtime state</h2>
          <p className="mt-3">
            The no-secret readiness page shows whether intake, paid checkout, and analytics forwarding are configured without exposing credentials.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/readiness" className="cta-secondary">Inspect readiness</Link>
            <Link href="/trust" className="cta-secondary">Read trust standard</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
