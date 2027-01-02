import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckoutLink } from '@/components/CheckoutLink'
import { PackInspector } from '@/components/PackInspector'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { TrackedLink } from '@/components/TrackedLink'
import { baseOpenGraph } from '@/lib/open-graph'
import { checkoutPath, checkoutUrl, getOffer } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { checkoutRelease, isCheckoutLive } from '@/lib/polar'
import { LedgerTrial } from './LedgerTrial'
import { ScoreDesk } from './ScoreDesk'
import './blueprint.css'

const path = '/offers/blueprint'
const title = 'Agentic Income Blueprint: files for publishing tool comparisons'
const description = 'Seven files for people who test tools and write about them: a scoring template, a dated partner record, disclosure wording, an offer ladder and written stop rules.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

const FILE_JOBS: Record<string, string> = {
  '00-README.md': 'Install it in an hour',
  'operating-desk-architecture.md': 'Weekly routine and stop rules',
  'coding-tool-comparison-matrix.md': 'Coding tools compared, plus the page template',
  'recurring-payer-catalog.csv': 'Twelve partner programs with dates and sources',
  'offer-and-waitlist-ladder.md': 'What to sell next, and when to drop it',
  'polar-fulfillment-checklist.md': 'Take payment and deliver a file',
  'MANIFEST.json': 'Checksums, so you know nothing is missing',
}

const FIRST_HOUR = [
  ['0 to 10 min', 'Check the files', 'Copy the folder into your repository and run the checksum command.'],
  ['10 to 25 min', 'Set your stop rule', 'Pick a weekly time budget. Write down what has to happen by day 30.'],
  ['25 to 45 min', 'Start scoring three tools', 'Use a category you work with every week. Name the best option that pays you nothing.'],
  ['45 to 60 min', 'Give readers a next step', 'Attach one free file and describe one thing you might sell later.'],
] as const

const VERSUS = [
  ['One comparison', 'A 30-minute plan and a page outline', 'A page template with the weighted table and disclosure wording in place'],
  ['Partner programs', 'Five questions to ask about a program', 'Twelve programs with terms, source, main risk and an option that pays you nothing'],
  ['Weekly routine', 'Not included', 'A Monday to Friday plan for under 5, 5 to 10, or more than 10 hours a week'],
  ['When to stop', 'Not included', 'A 30-day and a 90-day sheet you fill in before you start'],
  ['Something to sell', 'One reason for readers to sign up', 'A four-step offer ladder and a checklist for payment and delivery'],
] as const

export default function BlueprintPage() {
  const offer = getOffer('blueprint')!
  const manifest = PACK_MANIFESTS.blueprint
  const liveCheckout = checkoutUrl(offer)
  const polarCheckoutLive = isCheckoutLive(offer.slug)
  // isCheckoutLive is also true against Polar's sandbox, where no money moves.
  const testing = polarCheckoutLive && checkoutRelease() === 'sandbox'
  const open = !testing && Boolean(liveCheckout || polarCheckoutLive)

  function mainAction(source: string) {
    if (polarCheckoutLive) {
      return (
        <PolarCheckoutButton productId={offer.slug} source={source} gatedHref="/trust" gatedCta="Support and refunds"
          buyLabel={testing ? 'Open the test checkout' : `${offer.checkout.buyLabel ?? offer.cta}, ${offer.price}`} />
      )
    }
    if (liveCheckout) {
      return (
        <CheckoutLink href={checkoutPath(offer)} className="cta" offer={offer.slug} source={source}>
          {`${offer.checkout.buyLabel ?? offer.cta}, ${offer.price}`}
        </CheckoutLink>
      )
    }
    return (
      <TrackedLink className="cta" href="/delivery/starter-kit" event="unpaid_route_clicked" payload={{ source, tool: offer.slug }}>
        Open the free Starter Kit
      </TrackedLink>
    )
  }

  return (
    <div className="bp">
      <section className="bp-hero">
        <div>
          <p className="bp-name">{offer.title}, {offer.price}{open ? '' : testing ? '. Test checkout' : '. Checkout closed'}</p>
          <h1>Publish tool comparisons your readers can check</h1>
          <p className="bp-lead">
            Seven files for people who test tools and write about them. They cover how you score, how you record partner terms, how you state a commission and when you stop.
          </p>
          <div className="bp-actions">
            {mainAction('blueprint-page')}
            <a href="#score" className="cta-secondary">Score two tools now</a>
          </div>
          <p className="bp-state">
            {open
              ? 'One payment. Polar is the seller and adds VAT or sales tax where it applies. Full refund within 30 days.'
              : testing
                ? 'This is a test checkout for test cards. No money is taken, and nothing is sold or refunded.'
                : 'Checkout is closed, so nothing can be bought today. The Starter Kit covers the first comparison at no cost.'}
          </p>
        </div>

        <div className="bp-package">
          <div className="bp-package-head">
            <p>What arrives</p>
            <p className="bp-price">{offer.price}<small>{open ? 'one payment' : testing ? 'list price, test checkout' : 'list price, checkout closed'}</small></p>
          </div>
          <ol>
            {manifest.files.map((file) => {
              const name = file.path.split('/').pop()!
              return <li key={file.path}><span>{FILE_JOBS[name]}</span><code>{name}</code><small>{file.sizeLabel}</small></li>
            })}
          </ol>
          <p className="bp-package-foot">Markdown, CSV and JSON. {manifest.totalSizeLabel} in total. No app, no videos, no calls.</p>
        </div>
      </section>

      <section id="score" className="bp-section" aria-labelledby="bp-score">
        <div className="bp-intro">
          <h2 id="bp-score">Score two tools and leave with a draft</h2>
          <p>Run one real job in both tools, then move the scores. The page writes the pick, the commission line and the table. The five criteria and their weights come from the package, in plainer words. The tools and scores you see first are made up.</p>
        </div>
        <ScoreDesk />
      </section>

      <section id="inspect-files" className="bp-section" aria-labelledby="bp-files">
        <div className="bp-intro">
          <h2 id="bp-files">Read the opening of every file</h2>
          <p>Each preview is cut from the file you would receive. The sizes are for the full file. The comparison of coding tools lists prices and features as of 28 September 2026. It contains no test scores, because running the tests is your part of the work.</p>
        </div>
        <PackInspector manifest={manifest} showFit={false} />
      </section>

      <section className="bp-section" aria-labelledby="bp-trial">
        <div className="bp-intro">
          <h2 id="bp-trial">See when a paid link has to come off the page</h2>
          <p>Partner terms change quietly. The package has a rule for that: a record older than 90 days counts as unverified until someone reads the vendor’s page again. Move the days and watch the link.</p>
        </div>
        <LedgerTrial />
        <p className="bp-note">These three tools are made up. In the package you get the written rule and a CSV with twelve real programs, and you apply it yourself. Those programs were read again on 30 December 2026.</p>
      </section>

      <section className="bp-section" aria-labelledby="bp-versus">
        <h2 id="bp-versus">What the free kit covers and what {offer.price} adds</h2>
        <table className="bp-versus">
          <thead><tr><td /><th scope="col">Starter Kit<small>Free</small></th><th scope="col">Blueprint<small>{offer.price}</small></th></tr></thead>
          <tbody>
            {VERSUS.map(([job, free, paid]) => (
              <tr key={job}><th scope="row">{job}</th><td data-in="Starter Kit">{free}</td><td data-in="Blueprint">{paid}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bp-section" aria-labelledby="bp-hour">
        <h2 id="bp-hour">Your first hour with it</h2>
        <ol className="bp-hour">
          {FIRST_HOUR.map(([time, name, text]) => <li key={name}><p className="bp-time">{time}</p><h3>{name}</h3><p>{text}</p></li>)}
        </ol>
      </section>

      <section className="bp-section bp-fit" aria-label="Who it is for">
        <div>
          <h2>Buy it when</h2>
          <ul>
            <li>You already test tools for your own work.</li>
            <li>You are comfortable editing Markdown and CSV in a repository.</li>
            <li>You can give it a few hours every week for three months.</li>
          </ul>
        </div>
        <div>
          <h2>Leave it when</h2>
          <ul>
                        <li>You need money this month. New pages often earn close to nothing for the first few months.</li>
            <li>You want lessons or coaching. There are none.</li>
            <li>You want it built for you. That is the <Link href="/offers/implementation-sprint">page sprint</Link>.</li>
          </ul>
        </div>
      </section>

      <section className="bp-section" aria-labelledby="bp-terms">
        <h2 id="bp-terms">Before you pay</h2>
        <dl className="bp-terms">
          <div><dt>Delivery</dt><dd>{open ? 'Polar emails a receipt and a download link after payment.' : testing ? 'This is a test checkout, so no purchase is made. When sales open, you get a receipt and a private download link after payment.' : 'Checkout is closed. When it opens, you get a receipt and a private download link after payment.'}</dd></div>
          <div><dt>Refund</dt><dd>{open ? offer.refundPolicy : testing ? 'Test payments cannot be refunded. The 30-day policy applies to future real purchases only.' : 'No purchase is available today. The 30-day policy applies to future real purchases only.'}</dd></div>
          <div><dt>Licence</dt><dd>Use it in your own business. Do not resell or publish the files.</dd></div>
          <div><dt>Support</dt><dd>Broken files, wrong checksums and corrections. Consulting is separate.</dd></div>
          <div><dt>Results</dt><dd>The money tables inside are worked examples. We make no income promise.</dd></div>
        </dl>
      </section>

      <section id="request-access" className="bp-section bp-last">
        <h2>{open ? 'Publish your first comparison this week' : testing ? 'Check payment and delivery' : 'Try one comparison for free'}</h2>
        <p>
          {open
            ? 'You have seen the opening of every file, the first hour and the refund rule. Trouble with checkout? Write to customer support, linked at the bottom of this page.'
            : testing
              ? 'Use a Polar test card to run one purchase from payment to download. No money is taken.'
              : 'Pick two tools you know. Use the Starter Kit to write a recommendation and say when you would choose the other one. If that feels like work you want to repeat, the Blueprint is the next step.'}
        </p>
        {mainAction('blueprint-end')}
      </section>
    </div>
  )
}
