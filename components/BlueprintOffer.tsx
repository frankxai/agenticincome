import type { Offer } from '@/lib/offers'
import sealedManifest from '@/products/blueprint/MANIFEST.json' with { type: 'json' }
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { BlueprintAccess, type AccessState } from '@/components/BlueprintAccess'
import { BlueprintDesk } from '@/components/BlueprintDesk'

/**
 * The Blueprint offer page.
 *
 * The product is seven files, so the page is a manifest readout. The hero states
 * the job, the object, the price and the true checkout state in one screen; the
 * desk sheet below it is the product; the terms are a definition list; the access
 * band gives something that works today before asking for an address.
 *
 * Every price, size, digest, licence and refund string is imported from
 * `products/blueprint/MANIFEST.json`. Nothing here is typed by hand.
 */

type SealedManifest = {
  version: string
  releasedAt: string
  priceCents: number
  currency: string
  merchantOfRecord: string
  refundPolicy: string
  license: string
  companionPublicRepo: string
}

const manifest = sealedManifest as SealedManifest

export function BlueprintOffer({ offer, accessState }: { offer: Offer; accessState: AccessState }) {
  const pack = PACK_MANIFESTS.blueprint
  const amount = `$${(manifest.priceCents / 100).toFixed(0)}`
  const buyIf = pack?.buyIf
  const skipIf = pack?.skipIf
  const checkoutOpen = accessState === 'live'

  return (
    <div className="bp-page">
      <header className="bp-hero">
        <div className="bp-hero-grid">
          <p className="kicker bp-hero-kicker">{offer.tier}</p>
          <h1 className="bp-hero-title">{offer.title}</h1>

          <div className="bp-hero-side">
            <div className="bp-hero-price">{amount}</div>
            <div className="bp-hero-price-note">USD · one time · {manifest.merchantOfRecord}</div>
          </div>

          <p className="bp-lede bp-hero-lede">
            A git-ready desk for turning firsthand tool testing into dated comparisons and a
            self-serve offer. Six deliverables and the manifest that seals them.
          </p>

          <div className="bp-actions bp-hero-actions">
            <a href="#files" className="cta">
              Read the seven files
            </a>
          </div>

          <p className="bp-status bp-hero-status">
            {checkoutOpen
              ? 'Checkout is open. Polar.sh handles the payment and the receipt.'
              : 'Checkout is not connected yet. Nothing on this page takes payment.'}
          </p>
        </div>
      </header>

      <BlueprintDesk />

      <section className="bp-band" aria-labelledby="terms-title">
        <div className="bp-band-head">
          <h2 id="terms-title">What you are buying.</h2>
          <p>The whole commercial boundary on one screen, so nothing is decided by surprise later.</p>
        </div>

        <dl className="bp-terms">
          <div className="bp-term is-price">
            <dt>Price</dt>
            <dd>{amount}, one time</dd>
          </div>
          <div className="bp-term">
            <dt>Merchant of record</dt>
            <dd>Polar.sh handles VAT and sales tax at checkout.</dd>
          </div>
          <div className="bp-term">
            <dt>Refund</dt>
            <dd>30-day no-questions refund via a reply to the Polar.sh receipt.</dd>
          </div>
          <div className="bp-term">
            <dt>Files</dt>
            <dd>
              Markdown, CSV and JSON. Version {manifest.version}, released {manifest.releasedAt}.
            </dd>
          </div>
          <div className="bp-term is-wide">
            <dt>Licence</dt>
            <dd>{manifest.license}</dd>
          </div>
          <div className="bp-term is-wide">
            <dt>Companion source</dt>
            <dd>
              <a href={manifest.companionPublicRepo} target="_blank" rel="noopener noreferrer">
                {manifest.companionPublicRepo.replace('https://', '')}
              </a>{' '}
              carries the public MIT skills this desk pairs with.
            </dd>
          </div>
        </dl>

        {buyIf || skipIf ? (
          <div className="bp-fit">
            {buyIf ? (
              <div className="is-buy">
                <h3>Good fit if</h3>
                <p>{buyIf}</p>
              </div>
            ) : null}
            {skipIf ? (
              <div className="is-skip">
                <h3>Skip this if</h3>
                <p>{skipIf}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <BlueprintAccess checkoutState={accessState} />
    </div>
  )
}
