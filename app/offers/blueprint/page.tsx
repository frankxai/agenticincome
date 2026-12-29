import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckoutLink } from '@/components/CheckoutLink'
import { EmailCapture } from '@/components/EmailCapture'
import { PackInspector } from '@/components/PackInspector'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { TrackedLink } from '@/components/TrackedLink'
import { baseOpenGraph } from '@/lib/open-graph'
import { checkoutPath, checkoutUrl, getOffer } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { isCheckoutLive } from '@/lib/polar'
import { LedgerTrial } from './LedgerTrial'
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
  'coding-tool-comparison-matrix.md': 'Four coding tools compared, plus the page template',
  'recurring-payer-catalog.csv': 'Twelve partner programs with dates and sources',
  'offer-and-waitlist-ladder.md': 'What to sell next, and when to drop it',
  'polar-fulfillment-checklist.md': 'Take payment and deliver a file',
  'MANIFEST.json': 'Checksums, so you know nothing is missing',
}

const FIRST_HOUR = [
  ['0 to 10 min', 'Check the files', 'Copy the folder into your repository and run the checksum command.'],
  ['10 to 25 min', 'Set your stop rule', 'Pick a weekly time budget. Write down what has to happen by day 30.'],
  ['25 to 45 min', 'Score three tools', 'Use a category you work with every week. Name the best option that pays you nothing.'],
  ['45 to 60 min', 'Give readers a next step', 'Attach one free file and describe one thing you might sell later.'],
] as const

export default function BlueprintPage() {
  const offer = getOffer('blueprint')!
  const manifest = PACK_MANIFESTS.blueprint
  const liveCheckout = checkoutUrl(offer)
  const polarCheckoutLive = isCheckoutLive(offer.slug)
  const open = Boolean(liveCheckout || polarCheckoutLive)

  return (
    <div className="bp">
      <section className="bp-hero">
        <div>
          <p className="bp-name">{offer.title}</p>
          <h1>Publish tool comparisons your readers can check</h1>
          <p className="bp-lead">
            Seven files for people who test tools and write about them. They cover how you score, how you record partner terms, how you state a commission and when you stop.
          </p>
          <div className="bp-actions">
            {polarCheckoutLive ? (
              <PolarCheckoutButton productId={offer.slug} source="blueprint-page" gatedHref={`${path}#request-access`}
                gatedCta={offer.cta} buyLabel={`${offer.checkout.buyLabel ?? offer.cta}, ${offer.price}`} />
            ) : liveCheckout ? (
              <CheckoutLink href={checkoutPath(offer)} className="cta" offer={offer.slug} source="blueprint-page">
                {`${offer.checkout.buyLabel ?? offer.cta}, ${offer.price}`}
              </CheckoutLink>
            ) : (
              <TrackedLink className="cta" href="/delivery/starter-kit" event="unpaid_route_clicked"
                payload={{ source: 'blueprint-page', tool: offer.slug }}>
                Open the free Starter Kit
              </TrackedLink>
            )}
            <a href="#inspect-files" className="cta-secondary">Look inside the files</a>
          </div>
          <p className="bp-state">
            {open
              ? 'One payment. Polar is the seller and adds VAT or sales tax where it applies. Full refund within 30 days.'
              : 'Checkout is closed, so nothing can be bought today. The Starter Kit covers the first comparison at no cost.'}
          </p>
        </div>

        <div className="bp-package">
          <div className="bp-package-head">
            <p>What arrives</p>
            <p className="bp-price">{offer.price}<small>{open ? 'one payment' : 'list price, checkout closed'}</small></p>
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

      <section className="bp-section" aria-labelledby="bp-trial">
        <div className="bp-intro">
          <h2 id="bp-trial">Watch one rule decide which links you may use</h2>
          <p>Partner terms change quietly. The desk treats any record older than 90 days as unknown until someone reads the vendor’s page again. Move the days and see what happens to the link.</p>
        </div>
        <LedgerTrial />
        <p className="bp-note">These three tools are made up. In the package you get the written rule and a CSV with twelve real programs, and you apply it yourself. Those programs were last read between 16 August and 29 September 2026, so read each vendor’s page again before you use one.</p>
      </section>

      <section id="inspect-files" className="bp-section" aria-labelledby="bp-files">
        <div className="bp-intro">
          <h2 id="bp-files">Read the opening of every file</h2>
          <p>Each preview is cut from the file you would receive. The sizes are for the full file. The comparison of coding tools lists prices and features as of 28 September 2026. It contains no test scores, because running the tests is your part of the work.</p>
        </div>
        <PackInspector manifest={manifest} />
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
            <li>You want client work, a community or software. Those are <Link href="/streams">different income streams</Link>.</li>
            <li>You need money this month. New pages often earn close to nothing for the first few months.</li>
            <li>You want lessons, coaching or someone to do it for you.</li>
          </ul>
        </div>
      </section>

      <section className="bp-section" aria-labelledby="bp-terms">
        <h2 id="bp-terms">Before you pay</h2>
        <dl className="bp-terms">
          <div><dt>Delivery</dt><dd>Polar emails a receipt and a download link after payment.</dd></div>
          <div><dt>Refund</dt><dd>{offer.refundPolicy}</dd></div>
          <div><dt>Licence</dt><dd>Use it in your own business. Do not resell or publish the files.</dd></div>
          <div><dt>Support</dt><dd>Broken files, wrong checksums and corrections. Consulting is separate.</dd></div>
          <div><dt>Results</dt><dd>The tables inside are worked examples. We make no income promise.</dd></div>
        </dl>
      </section>

      <section id="request-access" className="bp-section bp-last">
        {open ? (
          <EmailCapture
            headline={`Backup access request for ${offer.shortTitle}`}
            sub="Use the checkout button above first. If it fails in your browser, leave your email here."
            source={`offer-${offer.slug}`}
            buttonLabel="Request access"
            successMessage="Request received. You are on the access list."
          />
        ) : (
          <>
            <h2>Try one comparison for free</h2>
            <p>Pick two tools you know. Use the Starter Kit to write a recommendation and say when you would choose the other one. If that feels like work you want to repeat, the Blueprint is the next step.</p>
            <TrackedLink href="/delivery/starter-kit" event="unpaid_route_clicked"
              payload={{ source: 'blueprint-fallback', tool: offer.slug }} className="cta">
              Open the free Starter Kit
            </TrackedLink>
          </>
        )}
      </section>
    </div>
  )
}
