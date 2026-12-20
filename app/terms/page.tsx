import type { Metadata } from 'next'
import { baseOpenGraph } from '@/lib/open-graph'
import Link from 'next/link'

const DESCRIPTION =
  'Terms for using Agentic Income: publisher identity, orders, delivery, licence, refunds, and acceptable use.'

export const metadata: Metadata = {
  title: 'Terms',
  description: DESCRIPTION,
  alternates: { canonical: '/terms' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Terms',
    description: DESCRIPTION,
    url: '/terms',
  },
  twitter: {
    card: 'summary',
    title: 'Terms - Agentic Income',
    description: DESCRIPTION,
  },
}

export default function TermsPage() {
  return (
    <div className="py-16">
      <section className="max-w-3xl">
        <div className="kicker">Terms</div>
        <h1 className="mt-3 text-5xl font-semibold leading-[1.02] text-ink">Clear terms before you buy.</h1>
        <p className="mt-5 text-xl leading-8 text-muted">
          These terms apply when you use Agentic Income or buy a product from this site. They state who publishes the site, how orders are handled, what each licence covers, and how refunds work.
        </p>
      </section>

      <section className="section-band max-w-3xl space-y-8 text-sm leading-7 text-muted">
        <div>
          <h2 className="text-2xl font-semibold text-ink">Who publishes this site</h2>
          <p className="mt-3">
            Agentic Income is published by Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in Amsterdam. For questions about these terms or an order, use the contact details in the{' '}
            <a href="https://www.frankx.ai/legal/imprint" className="underline underline-offset-4">business imprint</a>{' '}
            or email{' '}
            <a href="mailto:frank@frankx.ai?subject=Agentic%20Income%20terms%20question" className="underline underline-offset-4">frank@frankx.ai</a>.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">What this site offers</h2>
          <p className="mt-3">
            Agentic Income offers scoped implementation services, digital products, and disclosed editorial research. Free resources are marked as free. Paid products are sold only where checkout is open. When an offer page says purchases are currently closed, no order can be placed and no payment is taken. Nothing on this site promises income or a specific business outcome.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Orders, payment, and tax</h2>
          <p className="mt-3">
            Self-serve purchases are processed by Polar.sh, which acts as merchant of record and handles payment, VAT and sales tax, receipts, and file delivery. Prices are shown in US dollars unless the offer page states otherwise. Polar.sh issues your receipt.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Delivery and licence</h2>
          <p className="mt-3">
            Digital products are delivered as described on their offer page, normally as downloadable files through the Polar.sh receipt. Each offer page states its licence. Unless the page says otherwise, paid editions carry a personal licence for your own business and may not be resold or redistributed. Where the underlying source is published under the MIT licence, that MIT licence continues to apply to the source.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Refunds and cancellations</h2>
          <p className="mt-3">
            Paid one-time products carry a 30-day no-questions refund through Polar.sh. Subscriptions can be cancelled at any time, and the first month is refunded on request. The{' '}
            <Link href="/refund" className="underline underline-offset-4">refund policy</Link>{' '}
            explains how to request a refund.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Acceptable use</h2>
          <p className="mt-3">
            Use the site lawfully. Do not attempt to disrupt it, bypass checkout or access controls, or republish paid editions. Editorial research and checklists are provided for information. They are not legal, financial, or tax advice. Some outbound links are affiliate links and are disclosed on the{' '}
            <Link href="/disclosure" className="underline underline-offset-4">disclosure page</Link>.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Third-party links and tools</h2>
          <p className="mt-3">
            Links to other sites, tools, and payment providers are provided for reference. Those services operate under their own terms and privacy practices.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Privacy</h2>
          <p className="mt-3">
            How the site handles access requests, analytics events, and outbound links is described in the{' '}
            <Link href="/privacy" className="underline underline-offset-4">privacy policy</Link>. The{' '}
            <Link href="/trust" className="underline underline-offset-4">trust standard</Link>{' '}
            describes the recommendation, delivery, and support boundaries.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Limits and consumer rights</h2>
          <p className="mt-3">
            Content and tools are provided as described on each product page. Nothing in these terms limits rights you have under mandatory consumer law.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Changes and contact</h2>
          <p className="mt-3">
            These terms may be updated. The version published on this page applies when you use the site. Questions can be sent to{' '}
            <a href="mailto:frank@frankx.ai?subject=Agentic%20Income%20terms%20question" className="underline underline-offset-4">frank@frankx.ai</a>.
          </p>
        </div>
      </section>
    </div>
  )
}
