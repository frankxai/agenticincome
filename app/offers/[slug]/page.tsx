import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { baseOpenGraph } from '@/lib/open-graph'
import { CheckoutLink } from '@/components/CheckoutLink'
import { EmailCapture } from '@/components/EmailCapture'
import { PackInspector } from '@/components/PackInspector'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { TrackOnView } from '@/components/TrackOnView'
import { checkoutPath, checkoutUrl, getOffer, offers } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import {
  catalogProductFor,
  catalogRefundPolicy,
  deliverableStateLabel,
  getOfferPage,
  offerState,
  type DeliverableRow,
} from '@/lib/offer-pages'
import { isCheckoutLive } from '@/lib/polar'

type OfferPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return offers.map((offer) => ({ slug: offer.slug }))
}

export async function generateMetadata({ params }: OfferPageProps): Promise<Metadata> {
  const { slug } = await params
  const offer = getOffer(slug)
  const page = getOfferPage(slug)

  if (!offer || !page) {
    return { title: 'Offer Not Found' }
  }

  return {
    title: offer.shortTitle,
    description: page.situationLine,
    alternates: { canonical: `/offers/${offer.slug}` },
    openGraph: {
      ...baseOpenGraph,
      title: offer.shortTitle,
      description: page.situationLine,
      url: `/offers/${offer.slug}`,
    },
  }
}

/**
 * The deliverable ledger. One row per file the page is willing to name, in the
 * order the buyer installs them. A row either carries a measured size and line
 * count from lib/pack-manifests.ts (generated from disk) or says, in the row
 * itself, that the file is named in a specification and not yet packaged.
 */
function Ledger({ rows }: { rows: DeliverableRow[] }) {
  return (
    <div className="sheet-ledger">
      {rows.map((row, index) => (
        <div key={`${row.name}-${index}`} className="sheet-row">
          <span className="sheet-row-index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div>
            <div className="sheet-row-name">{row.name}</div>
            <div className="sheet-row-role">{row.role}</div>
            {row.state === 'delivered' ? null : (
              <div className="sheet-row-note">{deliverableStateLabel(row.state)}</div>
            )}
          </div>
          <span className="sheet-row-figure">
            {row.size ?? null}
            {row.size && row.lines ? (
              <>
                <br />
                {row.lines} lines
              </>
            ) : null}
            {row.size ? null : row.state === 'named-not-packaged' ? 'planned' : 'on disk'}
          </span>
        </div>
      ))}
    </div>
  )
}

export default async function OfferDetail({ params }: OfferPageProps) {
  const { slug } = await params
  const offer = getOffer(slug)
  const page = getOfferPage(slug)

  if (!offer || !page) notFound()

  const manifest = PACK_MANIFESTS[offer.slug]
  const product = catalogProductFor(offer.slug)
  const liveCheckout = checkoutUrl(offer)
  // Server-side truth: the Polar API path is live only when the catalog permits
  // the sale AND the Polar env is set for this product. False until then, which
  // keeps the existing request-access CTA exactly as it is.
  const polarCheckoutLive = isCheckoutLive(offer.slug)
  const isFree = offer.checkout.fallback === 'delivery'
  const isScoped = offer.accessMode === 'scope-first'
  const state = offerState(offer)

  const refundPolicy = product ? catalogRefundPolicy() : null
  const figure = [manifest?.totalFilesLabel, manifest?.totalSizeLabel, manifest?.licenseShort]
    .filter(Boolean)
    .join(' · ')

  return (
    <article className="sheet">
      <TrackOnView event="offer_view" payload={{ offer: offer.slug, state: state.kind }} />

      {/* 1 situation, 2 the one action */}
      <header className="sheet-hero">
        <div>
          <span className="sheet-state" data-kind={state.kind}>
            {state.label}
          </span>
          <h1 className="sheet-title">{page.situation.headline}</h1>
          <p className="sheet-lede">{page.situation.body}</p>

          <div className="sheet-product">
            <span className="sheet-product-name">{offer.title}</span>
            <span className="sheet-price">{offer.price}</span>
          </div>
          <div className="sheet-meta">
            <span>{offer.tier}</span>
            {manifest?.totalFilesLabel ? <span>{manifest.totalFilesLabel}</span> : null}
            {manifest?.totalSizeLabel ? <span>{manifest.totalSizeLabel}</span> : null}
            {manifest?.licenseShort ? <span>{manifest.licenseShort}</span> : null}
          </div>

          <div className="sheet-actions">
            {polarCheckoutLive ? (
              <PolarCheckoutButton
                productId={offer.slug}
                source="offer-detail"
                gatedHref={`/offers/${offer.slug}#request-access`}
                gatedCta={offer.cta}
                buyLabel={offer.checkout.buyLabel ?? offer.cta}
              />
            ) : liveCheckout ? (
              <CheckoutLink
                href={checkoutPath(offer)}
                className="cta"
                offer={offer.slug}
                source="offer-detail"
              >
                {offer.checkout.buyLabel ?? offer.cta}
              </CheckoutLink>
            ) : isFree ? (
              <CheckoutLink
                href={offer.deliveryPath}
                className="cta"
                offer={offer.slug}
                source="offer-detail"
              >
                {offer.cta}
              </CheckoutLink>
            ) : (
              <a href="#request-access" className="cta">
                {offer.cta}
              </a>
            )}
          </div>
          <p className="sheet-gate">{state.detail}</p>
        </div>

        <aside className="sheet-panel" aria-label={`${offer.title} package`}>
          <span className="sheet-label">{manifest ? 'The package' : 'What this is'}</span>
          {figure ? <div className="sheet-meta"><span>{figure}</span></div> : null}
          <Ledger rows={page.deliverables.rows.slice(0, 3)} />
          <a href="#deliverables" className="sheet-panel-link">
            {page.deliverables.rows.length > 3
              ? `All ${page.deliverables.rows.length} rows, with sizes`
              : 'Read the full list'}
          </a>
        </aside>
      </header>

      {!isFree && !liveCheckout ? (
        <section id="request-access" className="sheet-section scroll-mt-24">
          <span className="sheet-label">The one action</span>
          <h2 className="sheet-h2">{state.label}</h2>
          <p className="sheet-intro">{state.detail}</p>
          <EmailCapture
            headline={isScoped ? `Request a scoped plan` : `Request ${offer.shortTitle} access`}
            sub={
              isScoped
                ? 'Share your email to open a scoping conversation. No payment is taken on this site, and the written scope comes first.'
                : 'One email when access opens. Nothing is charged today, and nothing is charged by this form.'
            }
            source={`offer-${offer.slug}`}
            buttonLabel="Request access"
            successMessage="Request received. You are on the access list."
          />
        </section>
      ) : null}

      {/* 3 deliverables */}
      <section id="deliverables" className="sheet-section scroll-mt-24">
        <span className="sheet-label">Deliverables</span>
        <h2 className="sheet-h2">
          {page.deliverables.rows.every((row) => row.state === 'delivered')
            ? `${page.deliverables.rows.length} files, in the order you install them.`
            : 'What exists today.'}
        </h2>
        <p className="sheet-intro">{page.deliverables.intro}</p>
        <Ledger rows={page.deliverables.rows} />
        {page.deliverables.note ? <p className="sheet-note">{page.deliverables.note}</p> : null}

        {manifest ? (
          <div className="mt-10">
            <span className="sheet-label">
              {manifest.previewMode === 'deliverable-files'
                ? 'Verbatim excerpts'
                : manifest.previewMode === 'sample-issue'
                  ? 'The sample brief'
                  : 'The specification'}
            </span>
            <div className="mt-4">
              <PackInspector manifest={manifest} />
            </div>
          </div>
        ) : null}
      </section>

      {/* 4 proof */}
      <section id="proof" className="sheet-section scroll-mt-24">
        <span className="sheet-label">Proof</span>
        <h2 className="sheet-h2">{page.proof.heading}</h2>
        <div className="sheet-proof">
          {page.proof.items.map((item) => (
            <div key={item.fact} className="sheet-proof-item">
              <p>{item.fact}</p>
              <span className="sheet-proof-source">{item.source}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5 boundaries, 6 economics */}
      <section className="sheet-section">
        <div className="sheet-split">
          <div>
            <span className="sheet-label">Boundaries</span>
            <h2 className="sheet-h2">What this will not do.</h2>
            <ul className="sheet-list">
              {page.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="sheet-label">Economics</span>
            <h2 className="sheet-h2">Where the numbers come from.</h2>
            <p className="sheet-prose">{page.economics}</p>
            {manifest?.plateSvg ? (
              <div className="mt-6 overflow-hidden rounded-xl border border-border">
                <Image
                  src={manifest.plateSvg}
                  alt={`${offer.title} schematic plate`}
                  width={640}
                  height={360}
                  unoptimized
                  className="aspect-video h-auto w-full"
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 7 refund and support */}
      <section id="refund" className="sheet-section scroll-mt-24">
        <div className="sheet-split">
          <div>
            <span className="sheet-label">Refund</span>
            <h2 className="sheet-h2">The refund policy, as the catalog states it.</h2>
            {refundPolicy ? <p className="sheet-prose">{refundPolicy}</p> : null}
            <p className="sheet-prose">{offer.refundPolicy}</p>
            <p className="sheet-intro">{offer.receiptInstruction}</p>
          </div>
          <div>
            <span className="sheet-label">Support</span>
            <h2 className="sheet-h2">What is answered, and what is not.</h2>
            <p className="sheet-prose">{offer.support}</p>
            <p className="sheet-intro">
              <Link href="/trust" className="text-accent">
                Trust standard, support boundaries, and refund route
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 8 cross-sell */}
      <footer className="sheet-foot">
        <p>
          <span className="sheet-label">Next rung</span>
          {page.next.line}
        </p>
        <Link href={`/offers/${page.next.slug}`}>
          {getOffer(page.next.slug)?.shortTitle ?? 'The next offer'}
        </Link>
      </footer>
    </article>
  )
}
