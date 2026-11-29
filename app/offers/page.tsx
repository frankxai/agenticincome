import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { offers } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { checkoutReadiness } from '@/lib/polar'
import { OperatorFitCheck } from '@/components/OperatorFitCheck'
import sealedManifest from '@/products/blueprint/MANIFEST.json' with { type: 'json' }

export const metadata: Metadata = {
  title: 'Offers',
  description:
    'One finished operating desk, one free starter kit, and the packs still being built. Every offer states its files, its price and its access state before you decide.',
  alternates: { canonical: '/offers' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Offers',
    description: 'A finished operating desk, a free starter kit, and the packs still being built.',
    url: '/offers',
  },
}

type SealedManifest = {
  priceCents: number
  currency: string
  files: { filename: string; bytes: number }[]
}

const blueprintManifest = sealedManifest as SealedManifest

type Tone = 'live' | 'ready' | 'free' | 'gated' | 'scoped'

/**
 * The sale state comes from the same server-side function the buy button uses,
 * so this page cannot claim a product is buyable when `/api/checkout` would
 * refuse it. `checkoutReadiness` reads env presence only, never a value.
 */
function saleState(slug: string): { label: string; tone: Tone } {
  const { state } = checkoutReadiness(slug)
  switch (state) {
    case 'live':
      return { label: 'Checkout open', tone: 'live' }
    case 'checkout_unconfigured':
    case 'checkout_unreleased':
      return { label: 'Finished · checkout not open', tone: 'ready' }
    case 'free_product':
      return { label: 'Free · delivered on this site', tone: 'free' }
    case 'checkout_gated':
      return { label: 'Not for sale yet', tone: 'gated' }
    default:
      return { label: 'By written scope', tone: 'scoped' }
  }
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`

export default function Offers() {
  const blueprint = offers.find((offer) => offer.slug === 'blueprint')
  const starterKit = offers.find((offer) => offer.slug === 'starter-kit')
  const notForSale = offers.filter((offer) => offer.slug !== 'blueprint' && offer.slug !== 'starter-kit')
  const blueprintPack = PACK_MANIFESTS.blueprint
  const blueprintPrice = `$${(blueprintManifest.priceCents / 100).toFixed(0)} ${blueprintManifest.currency}`
  const blueprintState = saleState('blueprint')

  return (
    <div className="bp-page">
      <header className="bp-hero">
        <p className="kicker">Offers</p>
        <h1>One desk is finished. One kit is free.</h1>
        <p className="bp-lede">
          Seven verified files for $67. A free 30-minute kit. Six more that are not for sale yet,
          labelled as such.
        </p>
        <div className="bp-actions">
          <Link href="/offers/blueprint" className="cta">
            Open the Blueprint
          </Link>
        </div>
        <p className="bp-status">No checkout is open on this site today.</p>
      </header>

      <section id="ready" className="bp-band scroll-mt-24" aria-labelledby="ready-title">
        <div className="bp-band-head">
          <h2 id="ready-title">Finished</h2>
          <p>
            These two have their files on this site. One is priced and waiting on a payment
            connection. One is free and downloads now.
          </p>
        </div>

        {blueprint ? (
          <article className="bp-feature">
            {blueprintPack ? (
              <div className="bp-feature-media">
                <Image
                  src={blueprintPack.plateSvg}
                  alt="Schematic of the seven-file operating desk and its SHA-256 manifest"
                  width={640}
                  height={360}
                  unoptimized
                  className="h-auto w-full"
                />
              </div>
            ) : null}

            <div>
              <p className="kicker">{blueprint.tier}</p>
              <h3 className="bp-feature-title">{blueprint.title}</h3>
              <div className="bp-feature-price">
                {blueprintPrice} · one time
              </div>
              <p className="bp-feature-copy">
                Six deliverables, one manifest, and the digests that let you check the download
                yourself. Markdown, CSV and JSON.
              </p>

              <ul className="bp-filelist">
                {blueprintManifest.files.map((file, position) => (
                  <li key={file.filename}>
                    <span>{String(position + 1).padStart(2, '0')}</span>
                    <span>
                      {file.filename} · {kb(file.bytes)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="bp-feature-actions">
                <Link href="/offers/blueprint#files" className="cta-secondary">
                  Read the seven files
                </Link>
                <span className="bp-state" data-tone={blueprintState.tone}>
                  {blueprintState.label}
                </span>
              </div>
            </div>
          </article>
        ) : null}

        {starterKit ? (
          <ul className="bp-rows">
            <li>
              <Link href={`/offers/${starterKit.slug}`} className="bp-row">
                <span className="bp-row-n">01</span>
                <span className="bp-row-name">{starterKit.title}</span>
                <span className="bp-row-price">Free</span>
                <span className="bp-row-copy">{starterKit.firstWin}</span>
                <span className="bp-row-meta">
                  <span className="bp-state" data-tone={saleState(starterKit.slug).tone}>
                    {saleState(starterKit.slug).label}
                  </span>
                  <span className="bp-row-link">Open the kit</span>
                </span>
              </Link>
            </li>
          </ul>
        ) : null}
      </section>

      <section className="bp-band" aria-labelledby="building-title">
        <div className="bp-band-head">
          <h2 id="building-title">Not for sale yet</h2>
          <p>
            The catalog refuses checkout for every product below. Open one to read its specification
            or its scope before you ask for anything.
          </p>
        </div>

        <ul className="bp-rows">
          {notForSale.map((offer, position) => {
            const state = saleState(offer.slug)
            return (
              <li key={offer.slug}>
                <Link href={`/offers/${offer.slug}`} className="bp-row">
                  <span className="bp-row-n">{String(position + 1).padStart(2, '0')}</span>
                  <span className="bp-row-name">{offer.title}</span>
                  <span className="bp-row-price">{offer.price}</span>
                  <span className="bp-row-copy">{offer.firstWin}</span>
                  <span className="bp-row-meta">
                    <span className="bp-state" data-tone={state.tone}>
                      {state.label}
                    </span>
                    <span className="bp-row-link">Inspect</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="bp-band" aria-labelledby="fit-title">
        <div className="bp-band-head">
          <h2 id="fit-title">Not sure which depth</h2>
          <p>
            Four questions, answered in your browser. It recommends one product above and gives you a
            five-step week-one plan before it asks for an address.
          </p>
        </div>
        <OperatorFitCheck />
      </section>

      <section className="bp-band">
        <p className="bp-close">
          Every offer on this page states its files, its price and its access state before you decide
          anything. <Link href="/trust">How the trust standard works</Link>.
        </p>
      </section>
    </div>
  )
}
