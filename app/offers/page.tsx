import styles from './sprint.module.css'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { checkoutPath, checkoutUrl, offers, type OfferStage } from '@/lib/offers'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { TrackedLink } from '@/components/TrackedLink'
import { CheckoutLink } from '@/components/CheckoutLink'
import { OperatorFitCheck } from '@/components/OperatorFitCheck'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { isCheckoutLive } from '@/lib/polar'

export const metadata: Metadata = {
  title: 'Free AI tool comparison kit and Blueprint preview',
  description: 'Plan a comparison of two AI tools you know in 30 minutes. Get the free Markdown guide or preview the seven Blueprint files.',
  alternates: { canonical: '/offers' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Free AI tool comparison kit and Blueprint preview',
    description: 'Turn a reader’s question into a useful AI tool comparison. Open the free Starter Kit or preview the Blueprint.',
    url: '/offers',
  },
}

const STAGE_BANDS: {
  stage: OfferStage
  index: string
  title: string
  subtitle: string
}[] = [
  {
    stage: 'entry',
    index: '01',
    title: 'The free Starter Kit',
    subtitle: 'Read the guide online or download it to work at your own pace.',
  },
  {
    stage: 'pack',
    index: '02',
    title: 'Focused skill packs ($24 to $39)',
    subtitle: 'Single-purpose packaged editions built from public MIT repositories. Inspect each product specification before checkout opens.',
  },
  {
    stage: 'system',
    index: '03',
    title: 'Blueprint and team resources',
    subtitle: 'Compare the files you can use on your own with resources for a team.',
  },
  {
    stage: 'continuity',
    index: '04',
    title: 'Research and implementation',
    subtitle: 'Read a sample of the monthly research or explore a project in your own repository.',
  },
]

export default function Offers() {
  return (
    <div>
      <section className={styles.sprint} aria-labelledby="kit-title">
        <div>
          <div className={styles.label}>Starter Kit · Free</div>
          <h1 id="kit-title">Which AI tool would you recommend?</h1>
          <p>Turn a question your readers keep asking into a comparison they can use. In 30 minutes, outline what you tested, who each tool suits and where a referral link belongs.</p>
          <TrackedLink className="cta" href="/delivery/starter-kit" event="unpaid_route_clicked"
            payload={{ source: 'offers-intro', tool: 'starter-kit' }}>
            Open the free Starter Kit
          </TrackedLink>
          <small>Read online or download Markdown. No email required.</small>
        </div>

        <div className={styles.sheet}>
          <div className={styles.caption}><span>Inside the kit</span><span>30 min</span></div>
          {[
            ['00–05', 'Choose two tools you know', 'Use the same task for both. Try editing a 20-minute podcast, for example.'],
            ['05–12', 'Write the reader’s question', '“Which editor can remove long pauses without cutting off the next word?”'],
            ['12–20', 'Show where each tool wins', 'Compare the same clip. Note every cut you had to fix by hand.'],
            ['20–25', 'Check the referral terms', 'Would you still recommend it without a commission? Disclose any paid links.'],
            ['25–30', 'Give readers a reason to return', 'Offer the editing checklist you used, or invite readers back for the next test.'],
          ].map(([time, task, example], i) => (
            <details key={time} name="kit-steps" open={i === 1}>
              <summary><span>{time}</span>{task}</summary>
              <p>{example}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.next} aria-label="More ways to start">
        <div>
          <h2>Already publishing comparisons?</h2>
          <p>Preview the Blueprint’s seven files, including a coding tool comparison and a spreadsheet of referral programs.</p>
          <TrackedLink href="/offers/blueprint#inspect-files" event="owned_offer_clicked"
            payload={{ source: 'offers-intro', tool: 'blueprint' }}>Preview the Blueprint <span aria-hidden="true">→</span></TrackedLink>
        </div>
        <div>
          <a href="#fit-check">Find a plan for your week</a>
          <a href="#pack-ladder">Browse all {offers.length} offers</a>
          <Link href="/trust">How we review tools</Link>
        </div>
      </section>

      <section id="fit-check" className="mt-12 scroll-mt-24">
        <OperatorFitCheck />
      </section>

      <div id="pack-ladder" className="mt-16 space-y-16 scroll-mt-24">
        {STAGE_BANDS.map((band) => {
          const bandOffers = offers.filter((offer) => offer.ladderStage === band.stage)
          return (
            <section key={band.stage} aria-labelledby={`stage-${band.stage}`}>
              <div className="border-b border-border pb-4">
                <div className="font-mono text-xs font-semibold text-accent">
                  Stage {band.index}
                </div>
                <h2 id={`stage-${band.stage}`} className="mt-1 text-3xl font-semibold text-ink">
                  {band.title}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{band.subtitle}</p>
              </div>

              <div className="mt-6 grid gap-6">
                {bandOffers.map((offer) => {
                  const isFree = offer.checkout.fallback === 'delivery'
                  const isScoped = offer.accessMode === 'scope-first'
                  const polarLive = isCheckoutLive(offer.slug)
                  const staticLive = checkoutUrl(offer)
                  const checkoutReady = polarLive || staticLive
                  const manifest = PACK_MANIFESTS[offer.slug]

                  return (
                    <article
                      key={offer.slug}
                      className="rounded-2xl border border-border bg-surface/80 p-5 sm:p-6 motion-reveal"
                    >
                      <div className="grid gap-6 lg:grid-cols-[15rem_1fr_16rem] lg:items-center">
                        {manifest ? (
                          <Link
                            href={`/offers/${offer.slug}`}
                            className="group block overflow-hidden rounded-xl border border-border bg-bg/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            <Image
                              src={manifest.plateSvg}
                              alt={`${offer.title} schematic plate`}
                              width={640}
                              height={360}
                              unoptimized
                              className="aspect-video h-auto w-full transition-transform duration-150 motion-reduce:transition-none group-hover:scale-[1.015] motion-reduce:group-hover:scale-100"
                            />
                          </Link>
                        ) : null}

                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-accent">{offer.tier}</span>
                            {manifest ? (
                              <span className="rounded-full border border-border bg-bg/60 px-2.5 py-0.5 font-mono text-[11px] text-muted">
                                {manifest.totalFilesLabel} · {manifest.totalSizeLabel}
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-1.5 text-2xl font-semibold text-ink sm:text-3xl">{offer.title}</h3>
                          <div className="mt-1 font-mono text-xl font-semibold text-gold">{offer.price}</div>
                          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{offer.summary}</p>
                          <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
                            {offer.deliverables.slice(0, 4).map((item) => (
                              <li key={item} className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid gap-3">
                          {isFree ? (
                            <TrackedLink href={offer.deliveryPath} className="cta text-center"
                              event="unpaid_route_clicked" payload={{ source: 'offers-index', tool: offer.slug }}>
                              {offer.cta}
                            </TrackedLink>
                          ) : !checkoutReady ? (
                            <TrackedLink href={`/offers/${offer.slug}`} className="cta text-center"
                              event={isScoped ? 'implementation_request_clicked' : 'owned_offer_clicked'}
                              payload={isScoped ? { source: 'offers-index' } : { source: 'offers-index', tool: offer.slug }}>
                              {isScoped ? 'Review the project scope' : 'View preview and free kit'}
                            </TrackedLink>
                          ) : polarLive ? (
                            <PolarCheckoutButton
                              productId={offer.slug}
                              source="offers-index"
                              gatedHref={checkoutPath(offer)}
                              gatedCta={offer.cta}
                              buyLabel={offer.checkout.buyLabel ?? offer.cta}
                              className="cta text-center"
                            />
                          ) : (
                            <CheckoutLink
                              href={checkoutPath(offer)}
                              className="cta text-center"
                              offer={offer.slug}
                              source="offers-index"
                            >
                              {offer.cta}
                            </CheckoutLink>
                          )}
                          <Link href={`/offers/${offer.slug}#inspect-files`} className="cta-secondary text-center">
                            {manifest?.previewMode === 'deliverable-files'
                              ? 'Inspect files'
                              : manifest?.previewMode === 'sample-issue'
                                ? 'Inspect sample brief'
                                : 'Inspect specification'}
                          </Link>
                          <div className="text-center font-mono text-[11px] leading-5 text-muted">
                            {isFree
                              ? 'Instant on-site delivery'
                              : isScoped
                                ? 'No on-site payment · scope first'
                                : checkoutReady
                                  ? 'Checkout connected'
                                  : 'List price · checkout closed'}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-16 max-w-4xl border-t border-border pt-8 text-sm leading-6 text-muted">
        Review the licence and support limits on each product page. A preview gives you sample material only.
        <div className="mt-3">
          <Link href="/start" className="text-accent">
            Return to the free playbook
          </Link>
        </div>
      </section>
    </div>
  )
}
