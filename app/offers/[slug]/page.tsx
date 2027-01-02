import type { Metadata } from 'next'
import Image from 'next/image'
import { baseOpenGraph } from '@/lib/open-graph'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { TrackedLink } from '@/components/TrackedLink'
import { CheckoutLink } from '@/components/CheckoutLink'
import { EmailCapture } from '@/components/EmailCapture'
import { KitDownload } from '@/components/KitDownload'
import { PackInspector } from '@/components/PackInspector'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { checkoutPath, checkoutUrl, getOffer, offers } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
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

  if (!offer) {
    return { title: 'Offer Not Found' }
  }

  return {
    title: offer.shortTitle,
    description: offer.summary,
    alternates: { canonical: `/offers/${offer.slug}` },
    openGraph: {
      ...baseOpenGraph,
      title: offer.shortTitle,
      description: offer.summary,
      url: `/offers/${offer.slug}`,
    },
  }
}

export default async function OfferDetail({ params }: OfferPageProps) {
  const { slug } = await params
  const offer = getOffer(slug)

  if (!offer) notFound()

  const manifest = PACK_MANIFESTS[offer.slug]
  const liveCheckout = checkoutUrl(offer)
  // Server-side truth: the Polar API path is live only when the catalog permits
  // the sale AND the Polar env is set for this product. False until then, which
  // keeps the existing request-access CTA exactly as it is.
  const polarCheckoutLive = isCheckoutLive(offer.slug)
  const anyLiveCheckout = Boolean(liveCheckout || polarCheckoutLive)
  const isFree = offer.checkout.fallback === 'delivery'
  const isKit = isFree && offer.deliveryPath.endsWith('.zip')
  const isScoped = offer.accessMode === 'scope-first'
  const previewOnly = !isFree && !isScoped && !anyLiveCheckout
  const accessSteps = [
    ['01', 'Click', offer.checkoutOutcome],
    ['02', 'Deliver', `The handoff route is ${offer.deliveryPath}. ${offer.receiptInstruction}`],
    ['03', 'Support', `${offer.support} ${offer.refundPolicy}`],
  ]

  return (
    <div className="py-16">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div>
          <div className="kicker">{offer.tier}</div>
          {previewOnly && (
            <p className="mt-3 font-mono text-sm text-gold lg:hidden">
              {offer.price} list price · Checkout closed
            </p>
          )}
          <h1 className="mt-3 max-w-4xl text-4xl sm:text-5xl font-semibold leading-[1.07] [overflow-wrap:anywhere] text-ink">{offer.title}</h1>
          <p className="mt-5 max-w-3xl text-xl leading-8 text-muted">{offer.promise}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {previewOnly ? (
              <TrackedLink className="cta" href="/delivery/starter-kit" event="unpaid_route_clicked"
                payload={{ source: 'offer-detail', tool: offer.slug }}>
                Open the free Starter Kit
              </TrackedLink>
            ) : isScoped ? (
              <TrackedLink className="cta" href="#request-access" event="implementation_request_clicked"
                payload={{ source: 'offer-detail' }}>
                Prepare a project enquiry
              </TrackedLink>
            ) : isKit ? (
              <KitDownload offer={offer} source="offer-detail" className="cta" />
            ) : polarCheckoutLive ? (
              <PolarCheckoutButton
                productId={offer.slug}
                source="offer-detail"
                gatedHref={`/offers/${offer.slug}#request-access`}
                gatedCta={offer.cta}
                buyLabel={offer.checkout.buyLabel ?? offer.cta}
              />
            ) : (
              <CheckoutLink
                href={checkoutPath(offer)}
                className="cta"
                offer={offer.slug}
                source="offer-detail"
              >
                {isFree || anyLiveCheckout ? offer.cta : 'Check access options'}
              </CheckoutLink>
            )}
            {manifest ? (
              <a href="#inspect-files" className="cta-secondary">
                Inspect package files
              </a>
            ) : null}
            {isFree && !isKit ? (
              <Link href={offer.deliveryPath} className="cta-secondary">
                View delivery path
              </Link>
            ) : null}
            <Link href="/offers" className="cta-secondary">
              Compare offers
            </Link>
          </div>
        </div>

        <aside className="space-y-4">
          {manifest ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-bg/90">
              <Image
                src={manifest.plateSvg}
                alt={`${offer.title} schematic plate`}
                width={640}
                height={360}
                unoptimized
                priority
                className="aspect-video h-auto w-full"
              />
            </div>
          ) : null}

          <div className="rounded-2xl border border-border bg-surface/80 p-5">
            <div className="text-sm font-semibold text-gold">{previewOnly ? 'List price · checkout closed' : 'Access path'}</div>
            <div className="mt-3 font-mono text-3xl font-semibold text-ink">{offer.price}</div>
            <p className="mt-3 text-sm leading-6 text-muted">
              {isFree
                ? isKit ? 'One zip file. It downloads at once.' : 'Delivered immediately on-site.'
                : isScoped
                  ? 'Scope, acceptance checks, and commercial terms are agreed before implementation.'
                : polarCheckoutLive
                  ? 'Checkout is live. Polar.sh is the merchant of record and handles VAT and sales tax.'
                : liveCheckout
                  ? 'Live checkout URL is configured.'
                  : 'Purchases are currently closed.'}
            </p>
            <div className="mt-5 rounded-xl border border-border bg-bg/60 p-4 text-xs leading-6 text-muted">
              {isFree
                ? isKit ? 'No form, no account and no payment.' : 'Open the guide and save the Markdown file.'
                : isScoped
                  ? 'No payment is taken here. The intake route records interest only when the configured service is available.'
                : anyLiveCheckout
                  ? 'Secure payment provider checkout is connected.'
                  : 'The Starter Kit is free. No account or payment details required.'}
            </div>
            <Link href="/trust" className="mt-4 inline-flex text-xs font-semibold text-accent">
              Trust, support, and refunds
            </Link>
          </div>
        </aside>
      </section>

      <section className="section-band">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Audience', offer.audience],
            ['First win', offer.firstWin],
            ['Support', offer.support],
          ].map(([title, body]) => (
            <div key={title} className="card motion-reveal">
              <div className="text-sm font-semibold text-gold">{title}</div>
              <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {manifest ? (
        <section id="inspect-files" className="section-band scroll-mt-24">
          <div className="section-heading motion-reveal">
            <div className="kicker">
              {manifest.previewMode === 'deliverable-files'
                ? 'Package inspection'
                : manifest.previewMode === 'sample-issue'
                  ? 'Sample briefing'
                  : 'Product specification'}
            </div>
            <h2>
              {manifest.previewMode === 'deliverable-files'
                ? 'Read excerpts from the package.'
                : manifest.previewMode === 'sample-issue'
                  ? 'Inspect a sample brief before you decide.'
                  : 'Inspect the scope specification before you decide.'}
            </h2>
            <p>
              {manifest.previewMode === 'deliverable-files'
                ? 'Select a file to preview it. Sizes refer to the full files.'
                : manifest.previewMode === 'sample-issue'
                  ? 'Read a real sample monthly briefing and check the fit boundaries before requesting member access.'
                  : 'Read the in-repository PRODUCT.md specification and check the fit boundaries before requesting access.'}
            </p>
          </div>
          <div className="mt-8">
            <PackInspector manifest={manifest} />
          </div>
        </section>
      ) : null}

      <section className="section-band">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="kicker">Inside</div>
            <h2 className="mt-3 text-4xl font-semibold text-ink">What you get.</h2>
            <div className="mt-6 grid gap-3">
              {offer.deliverables.map((item) => (
                <div key={item} className="rounded-xl border border-border bg-surface/70 p-4 text-sm font-semibold text-ink motion-reveal">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="kicker">Outcome</div>
            <h2 className="mt-3 text-4xl font-semibold text-ink">Why it exists.</h2>
            <div className="mt-6 grid gap-3">
              {offer.outcomes.map((item) => (
                <div key={item} className="rounded-xl border border-border bg-bg/50 p-4 text-sm leading-6 text-muted motion-reveal">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {!previewOnly && !isKit && (
        <section className="section-band">
          <div className="section-heading motion-reveal">
            <div className="kicker">After the click</div>
            <h2>What happens next</h2>
            <p>Review delivery and support before you continue.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {accessSteps.map(([number, title, body]) => (
              <div key={number} className="card motion-reveal">
                <div className="font-mono text-sm font-semibold text-accent">{number}</div>
                <h3 className="mt-3 text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section-band">
        <div className="section-heading motion-reveal">
          <div className="kicker">Proof</div>
          <h2>Built from the real operating system.</h2>
          <p>{offer.upgradePath}</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {offer.proof.map((item) => (
            <div key={item} className="card motion-reveal">
              <p className="text-sm leading-6 text-muted">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {!isFree && !liveCheckout ? (
        <section id="request-access" className="section-band scroll-mt-24">
          {isScoped && (
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold text-ink">Bring one workflow.</h2>
              <p className="my-4 leading-7 text-muted">
                Describe the task, who signs off and what a good result looks like.
                You can contact Frank through his studio. Leave customer data out of your first message.
              </p>
              <TrackedLink href="https://www.frankx.ai/work-with-me" event="implementation_request_clicked"
                payload={{ source: 'sprint-studio' }} className="cta">
                Contact Frank at FrankX
              </TrackedLink>
            </div>
          )}
          {previewOnly ? (
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold text-ink">Try one comparison for free.</h2>
              <p className="my-4 leading-7 text-muted">
                Pick two tools you know. Use the Starter Kit to draft a recommendation and explain
                when you would choose the other tool. Purchases are closed.
              </p>
              <TrackedLink href="/delivery/starter-kit" event="unpaid_route_clicked"
                payload={{ source: 'offer-fallback', tool: offer.slug }} className="cta">
                Open the free Starter Kit
              </TrackedLink>
            </div>
          ) : (
            <EmailCapture
              headline={polarCheckoutLive ? `Backup access request for ${offer.shortTitle}` : `Request ${offer.shortTitle} access`}
              sub={isScoped
                ? 'Share your email to request the current scoping path. If online intake is not connected, the page will say so before claiming receipt.'
                : polarCheckoutLive
                  ? 'Use the checkout button above to continue to Polar. If checkout fails or is unavailable in your browser, leave your email here as a fallback.'
                  : 'Get notified when checkout opens and receive updates on the first-loop checklist.'}
              source={`offer-${offer.slug}`}
              buttonLabel="Request access"
              successMessage="Request received. You are on the access list."
            />
          )}
        </section>
      ) : null}
    </div>
  )
}
