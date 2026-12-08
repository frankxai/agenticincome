import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelFlowClient } from '@/components/FunnelFlowClient'
import { BoundaryNote } from '@/components/funnel/BoundaryNote'
import { FunnelRail } from '@/components/funnel/FunnelRail'
import { FunnelSection } from '@/components/funnel/FunnelSection'
import { PriceLine } from '@/components/funnel/PriceLine'
import { StatusTag } from '@/components/funnel/StatusTag'
import { AGITATION, CHAPTER_PARTS, CLOCKS, OBJECTIONS, SCARCITY } from '@/components/funnel/funnel-copy'
import styles from '@/components/funnel/dossier.module.css'

export const metadata: Metadata = {
  title: 'Agentic Income Secrets Â· build the order',
  description:
    'Six streams, one field manual, one order. Choose the $47 playbook, add the $17 workbook, or add the skill packs that fit the stream you are building. Checkout is not connected.',
  alternates: { canonical: '/funnel' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Agentic Income Secrets Â· build the order',
    description:
      'Six streams, six clocks, and one field manual. Pick the stream, then add only the packs that fit it.',
    url: '/funnel',
  },
}

export default function FunnelPage() {
  return (
    <div className={styles.shell}>
      <FunnelRail current={1} />

      <section className={`${styles.hero} dos-section-first`} aria-labelledby="funnel-title">
        <div className="dos-hero-copy">
          <p className="dos-product-line">
            Agentic Income Secrets
            <span>/ the order, step 01</span>
          </p>
          <h1 id="funnel-title" className="dos-hero-title">
            You can get an agent to draft the work. The missing piece is a buyer, a price, and a gate.
          </h1>
          <p className="dos-lede">
            Six streams, six different clocks, and one field manual for choosing the right one before
            you spend a month building.
          </p>
          <div className="dos-price-row">
            <PriceLine amount="$47" note="one payment, no subscription" />
            <StatusTag state="proposed">proposed build</StatusTag>
          </div>
          <div className="dos-actions">
            <a href="#docket" className="btn-solid">
              Build the order
            </a>
            <Link href="/secrets" className="btn-quiet">
              Read the six streams
            </Link>
            <a href="#mechanism" className="btn-text btn-hero-tertiary">
              See what each chapter carries
            </a>
          </div>
          <BoundaryNote label="Checkout is not connected">
            No payment recorded. Your selection stays in this browser, and no card is charged today.
          </BoundaryNote>
          <p className="dos-meta hidden sm:block">
            Six streams, five steps per workflow, four gate checks per chapter. No countdown timer.
          </p>
        </div>

        <div>
          <p className="dos-meta">the six clocks, one line each</p>
          <ol className={`${styles.clockList} mt-3`}>
            {CLOCKS.map((clock, index) => (
              <li key={clock.lead} className={styles.clockItem}>
                <span className={styles.clockNum}>{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{clock.lead}</strong> {clock.rest}
                </span>
              </li>
            ))}
          </ol>
          <p className="dos-meta mt-4">
            Each clock is the floor the chapter states. The playbook names the clock before it names a
            price.
          </p>
        </div>
      </section>

      <FunnelSection
        id="field-note"
        marker="i"
        markerLabel="field note / the usual advice"
        title="More prompts is not a business model."
        lede="The gap is not generation. It is the buyer, the offer, the running cost, and the approval a person has to own."
      >
        <div className="dos-columns">
          <div className="grid gap-3.5">
            {AGITATION.map((paragraph) => (
              <p key={paragraph} className="dos-body max-w-2xl">
                {paragraph}
              </p>
            ))}
          </div>
          <div>
            <p className="dos-note-head">the costly part</p>
            <div className={`${styles.pull} mt-4`}>
              <p>
                It is the month you spend on the wrong stream, with real work and no invoice at the
                end.
              </p>
            </div>
            <div className="mt-7">
              <BoundaryNote label="What this page does not fix">
                No prompt pack here promises a customer. The playbook is the reasoning and the gate
                list. The work is still yours.
              </BoundaryNote>
            </div>
          </div>
        </div>
      </FunnelSection>

      <FunnelSection
        id="mechanism"
        marker="ii"
        markerLabel="what each chapter carries"
        title="Five things in every chapter, in the same order."
        lede="The playbook gives each stream a five-step workflow, an architecture table, labeled illustrative economics with the assumptions attached, three failure modes, and a four-point approval checklist. You pick the stream your evidence supports, then run the steps."
      >
        {CHAPTER_PARTS.map((part, index) => (
          <div key={part.title} className={styles.giftRow}>
            <span className={styles.giftNum}>{String(index + 1).padStart(2, '0')}</span>
            <h3>{part.title}</h3>
            <p>{part.body}</p>
          </div>
        ))}
        <p className="dos-body mt-6 max-w-2xl">
          Thirty workflow steps and twenty-four gate checks across the six chapters. Stream 01 is
          readable in full on the field manual page.
        </p>
        <div className="mt-4">
          <Link href="/secrets#stream-01" className="btn-text">
            Read stream 01 in full
          </Link>
        </div>
      </FunnelSection>

      <Suspense
        fallback={
          <section className="dos-section" aria-busy="true">
            <p className="dos-meta">Loading the order docket.</p>
          </section>
        }
      >
        <FunnelFlowClient />
      </Suspense>

      <FunnelSection
        id="limits"
        marker="iv"
        markerLabel="what is actually limited"
        title="Three things are limited. One thing is not."
        lede="No timer, no seat counter, no price that changes at midnight. The limits below are the build, the review list, and the calendar."
      >
        <div className="dos-columns">
          <div className="grid gap-3.5">
            {SCARCITY.map((paragraph) => (
              <p key={paragraph} className="dos-body max-w-2xl">
                {paragraph}
              </p>
            ))}
          </div>
          <div>
            <p className="dos-note-head">what is not limited</p>
            <div className={`${styles.pull} mt-4`}>
              <p>
                Your decision time. There is no seats counter, no price that doubles at midnight, and
                no bonus that disappears. If you need a week, take a week.
              </p>
            </div>
            <div className="mt-7">
              <BoundaryNote label="If the build runs late">
                You can take a refund before it ships. No explanation needed.
              </BoundaryNote>
            </div>
          </div>
        </div>
      </FunnelSection>

      <FunnelSection
        id="questions"
        marker="v"
        markerLabel="questions"
        title="Twelve questions, answered plainly."
        lede="Placed before the last button, because an honest answer is cheaper than a refund."
      >
        <div className="objections">
          {OBJECTIONS.map(([question, answer]) => (
            <details key={question} className="objection">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>

        <div className={styles.closing}>
          <div>
            <PriceLine amount="$47" note="one payment, no subscription" />
            <p className="dos-body mt-2 max-w-xl">
              One payment. A 30-day refund through the merchant. No subscription, and no card charged
              in this preview.
            </p>
            <a href="#docket" className="btn-text mt-1">
              Back to the order
            </a>
          </div>
          <div className="dos-actions">
            <a href="#docket" className="btn-solid">
              Build the order
            </a>
          </div>
        </div>
      </FunnelSection>
    </div>
  )
}

