import type { Metadata } from 'next'
import { baseOpenGraph } from '@/lib/open-graph'
import Link from 'next/link'

const DESCRIPTION =
  'Agentic Income refund policy: a 30-day no-questions refund on paid one-time products through Polar.sh, and first-month refunds on request for subscriptions.'

export const metadata: Metadata = {
  title: 'Refund policy',
  description: DESCRIPTION,
  alternates: { canonical: '/refund' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Refund policy',
    description: DESCRIPTION,
    url: '/refund',
  },
  twitter: {
    card: 'summary',
    title: 'Refund policy - Agentic Income',
    description: DESCRIPTION,
  },
}

export default function RefundPage() {
  return (
    <div className="py-16">
      <section className="max-w-3xl">
        <div className="kicker">Refund policy</div>
        <h1 className="mt-3 text-5xl font-semibold leading-[1.02] text-ink">30 days. No questions.</h1>
        <p className="mt-5 text-xl leading-8 text-muted">
          Paid one-time products bought on Agentic Income carry a 30-day no-questions refund through Polar.sh, our merchant of record. If a product did not fit your work, ask for your money back.
        </p>
      </section>

      <section className="section-band max-w-3xl space-y-8 text-sm leading-7 text-muted">
        <div>
          <h2 className="text-2xl font-semibold text-ink">One-time products</h2>
          <p className="mt-3">
            Every paid one-time product has a 30-day no-questions refund window from the purchase date. You do not need to give a reason. Reply to your Polar.sh receipt within 30 days of purchase, or email{' '}
            <a href="mailto:frank@frankx.ai?subject=Agentic%20Income%20refund%20request" className="underline underline-offset-4">frank@frankx.ai</a>{' '}
            with your receipt or order reference.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">How the refund is paid</h2>
          <p className="mt-3">
            Refunds are issued through Polar.sh to the original payment method. Polar.sh handles the transaction, so the time it takes for the money to appear depends on your bank or card issuer. Once the refund is approved, your access to the paid files ends.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Subscriptions</h2>
          <p className="mt-3">
            Monthly subscriptions such as Private Intel can be cancelled at any time from the Polar.sh customer portal, and access continues until the end of the paid period. If the first month was not useful, reply to the receipt or email{' '}
            <a href="mailto:frank@frankx.ai?subject=Agentic%20Income%20subscription%20refund" className="underline underline-offset-4">frank@frankx.ai</a>{' '}
            within 30 days and the first month is refunded on request.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Products with closed checkout and free resources</h2>
          <p className="mt-3">
            When an offer page says purchases are currently closed, no payment is taken and there is nothing to refund. The free Starter Kit and other free resources can be used without payment. Requesting access or joining a waitlist never creates a charge.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Scope and legal rights</h2>
          <p className="mt-3">
            This policy covers products bought directly on agenticincome.ai through Polar.sh. It does not cover third-party tools or services you buy elsewhere. This policy is offered in addition to any rights you have under mandatory consumer law, and nothing here limits those rights.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-ink">Who sells to you</h2>
          <p className="mt-3">
            Agentic Income is published by Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in Amsterdam. Polar.sh is the merchant of record for self-serve purchases and handles payment, tax, receipts, and file delivery. See the{' '}
            <a href="https://www.frankx.ai/legal/imprint" className="underline underline-offset-4">business imprint</a>{' '}
            for contact details, the{' '}
            <Link href="/terms" className="underline underline-offset-4">terms</Link>{' '}
            for the wider agreement, and the{' '}
            <Link href="/trust" className="underline underline-offset-4">trust standard</Link>{' '}
            for support boundaries.
          </p>
        </div>
      </section>
    </div>
  )
}
