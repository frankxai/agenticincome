import type { Metadata } from 'next'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { offers, type Offer, type OfferStage } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { getOfferPage, offerState } from '@/lib/offer-pages'
import { OperatorFitCheck } from '@/components/OperatorFitCheck'

export const metadata: Metadata = {
  title: 'Offers',
  description:
    'Seven products and one scoped service. Every row states its price and its access state, and every deliverable traces to a file in the catalog.',
  alternates: { canonical: '/offers' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Offers',
    description: 'Seven products and one scoped service, each with its price and its access state stated up front.',
    url: '/offers',
  },
}

const STAGE_BANDS: { stage: OfferStage; label: string }[] = [
  { stage: 'entry', label: 'Free entry' },
  { stage: 'pack', label: 'Focused packs' },
  { stage: 'system', label: 'Operating systems' },
  { stage: 'continuity', label: 'Continuity and scoped work' },
]

function ShelfRow({ offer, index }: { offer: Offer; index: number }) {
  const page = getOfferPage(offer.slug)
  const manifest = PACK_MANIFESTS[offer.slug]
  const state = offerState(offer)

  return (
    <article className="shelf-row">
      <span className="shelf-index" aria-hidden="true">
        {String(index).padStart(2, '0')}
      </span>
      <div>
        <h3 className="shelf-name">
          <Link href={`/offers/${offer.slug}`}>{offer.title}</Link>
        </h3>
        <p className="shelf-situation">{page?.situationLine ?? offer.summary}</p>
        <div className="shelf-figures">
          <span className="shelf-price">{offer.price}</span>
          {manifest ? <span>{manifest.totalFilesLabel}</span> : null}
          {manifest ? <span>{manifest.totalSizeLabel}</span> : null}
        </div>
      </div>
      <div className="shelf-side">
        <span className="shelf-state" data-kind={state.kind}>
          {state.label}
        </span>
        <Link href={`/offers/${offer.slug}`} className="shelf-link">
          Open
        </Link>
      </div>
    </article>
  )
}

export default function Offers() {
  const bands: { label: string; rows: { offer: Offer; index: number }[] }[] = []
  let index = 0
  for (const band of STAGE_BANDS) {
    const bandOffers = offers.filter((offer) => offer.ladderStage === band.stage)
    if (bandOffers.length === 0) continue
    bands.push({
      label: band.label,
      rows: bandOffers.map((offer) => {
        index += 1
        return { offer, index }
      }),
    })
  }

  return (
    <div className="sheet">
      <section className="max-w-3xl">
        <span className="sheet-label">Offers</span>
        <h1 className="sheet-title">Seven products and one scoped service, held to one standard.</h1>
        <p className="sheet-lede">
          Every row states its price and its access state before you click. Where a file exists, the page shows its
          size and its opening lines. Where it does not, the page says so instead of listing it.
        </p>
        <div className="sheet-actions">
          <Link href="/delivery/starter-kit" className="cta">
            Start with the free 30-minute loop
          </Link>
        </div>
        <p className="sheet-meta">
          <span>
            Not sure which depth fits?{' '}
            <a href="#fit-check" className="text-accent">
              Answer four questions
            </a>
          </span>
        </p>
      </section>

      <div className="mt-14 space-y-14">
        {bands.map((band) => (
          <section key={band.label} aria-label={band.label}>
            <span className="sheet-label">{band.label}</span>
            <div className="shelf mt-3">
              {band.rows.map(({ offer, index: rowNumber }) => (
                <ShelfRow key={offer.slug} offer={offer} index={rowNumber} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section id="fit-check" className="sheet-section mt-14 scroll-mt-24">
        <span className="sheet-label">Fit check</span>
        <h2 className="sheet-h2">Four questions, one recommendation.</h2>
        <p className="sheet-intro">
          The check reads your hours, audience, tooling, and budget, then names one rung. It does not open a checkout.
        </p>
        <div className="mt-8">
          <OperatorFitCheck />
        </div>
      </section>

      <footer className="sheet-foot">
        <p>
          Every offer follows one standard: concrete scope, inspectable files or a published specification, an honest
          access state, and no unsupported income claims.
        </p>
        <Link href="/start">Return to the free playbook</Link>
      </footer>
    </div>
  )
}
