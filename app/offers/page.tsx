import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { checkoutPath, checkoutUrl, getOffer, offers, type Offer } from '@/lib/offers'
import { BUNDLE_PACKS, CLAIM_CHECK, MUSIC_PROMPT, PARTNER_RECORDS, STARTER_STEPS } from '@/lib/offer-samples'
import { KitDownload } from '@/components/KitDownload'
import { TrackedLink } from '@/components/TrackedLink'
import { CheckoutLink } from '@/components/CheckoutLink'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { isCheckoutLive } from '@/lib/polar'
import before from './implementation-sprint/before.webp'
import after from './implementation-sprint/after.webp'
import './offers.css'

const title = 'Free kits, the Blueprint and the page sprint'
const description = 'Download four free kits to plan, check and publish what you sell, or have your offer page built in ten days.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: '/offers' },
  openGraph: { ...baseOpenGraph, title, description, url: '/offers' },
}

function PartnerSample() {
  return (
    <figure className="of-sample">
      <div className="of-records">
        {PARTNER_RECORDS.map((record) => (
          <dl key={record.tool}>
            <div><dt>Tool</dt><dd><strong>{record.tool}</strong></dd></div>
            <div><dt>What it pays you</dt><dd>{record.terms}</dd></div>
            <div><dt>Option that pays you nothing</dt><dd>{record.alternative}</dd></div>
            <div><dt>Terms checked</dt><dd><time dateTime={record.checked}>{record.checked}</time></dd></div>
          </dl>
        ))}
      </div>
      <figcaption>Two of the 12 partner records in the kit. Check current terms with the provider.</figcaption>
    </figure>
  )
}

function ClaimSample() {
  return (
    <figure className="of-sample">
      <p className="of-paper">
        {CLAIM_CHECK.draft.map(([text, finding]) => finding
          ? <mark key={text}>{text}<sup>{finding}</sup></mark>
          : text)}
      </p>
      <ol className="of-findings">{CLAIM_CHECK.findings.map((finding) => <li key={finding}>{finding}</li>)}</ol>
      <figcaption>A test page written to fail. Claims Guard found {CLAIM_CHECK.total} problems. Five are shown.</figcaption>
    </figure>
  )
}

function MusicSample() {
  return (
    <figure className="of-sample">
      <code className="of-command">{MUSIC_PROMPT.command}</code>
      <p className="of-prompt">{MUSIC_PROMPT.prompt}</p>
      <dl className="of-facts">
        <div><dt>Tempo</dt><dd>{MUSIC_PROMPT.tempo}</dd></div>
        <div><dt>Key</dt><dd>{MUSIC_PROMPT.key}</dd></div>
      </dl>
      <figcaption>The prompt it wrote for deep focus, unedited.</figcaption>
    </figure>
  )
}

function BundleSample() {
  return (
    <figure className="of-sample">
      <dl className="of-packs">
        {BUNDLE_PACKS.map(([name, job]) => <div key={name}><dt>{name}</dt><dd>{job}</dd></div>)}
      </dl>
      <figcaption>The four packs in the bundle.</figcaption>
    </figure>
  )
}

type Kit = { slug: string; gain: string; text: string; look: string; sample: ReactNode }

const FREE_KITS: Kit[] = [
  {
    slug: 'claims-guard-pack', gain: 'Check a sales page before you publish it', sample: <ClaimSample />,
    text: 'It flags risky promises, numbers with no source and paid links you forgot to disclose. You decide what to change.',
    look: 'Read the files first',
  },
  {
    slug: 'abos-pack-bundle', gain: 'Give your AI tools your plans, costs and rules', sample: <BundleSample />,
    text: 'Four sets of plain text files for Claude Code, Codex and similar tools. Claims Guard is included.',
    look: 'Read the files first',
  },
  {
    slug: 'vibe-os-pack', gain: 'Turn the mood you want into a music prompt', sample: <MusicSample />,
    text: 'Name a mood such as deep focus or workout. It writes a Suno prompt with a tempo, a key and instruments. You need your own Suno account.',
    look: 'Read the files first',
  },
]

const PAID_KIT: Kit = {
  slug: 'blueprint', gain: 'Find the income stream that fits your hours', sample: <PartnerSample />,
  text: 'Put in your hours and prices. It compares three ways to be paid, prints a dated plan, and helps you do the work. It includes 12 partner records like these.',
  look: 'See the desk',
}

const LATER: { slug: string; text: string; look: string }[] = [
  { slug: 'private-intel', text: 'A monthly note on which partner programs changed their terms, with sources and dates.', look: 'Read a sample issue' },
  { slug: 'agent-team-pro', text: 'Role files and review rules for running several coding agents. We are still putting it together.', look: 'Read the outline' },
]

const QUESTIONS = [
  ['What does free mean here?', 'You download the files without a payment, a form or an account. Claims Guard and the four packs use the MIT licence. Vibe OS uses FSL-1.1: you may use and change it, but not to build a competing product.'],
  ['When can I buy the Blueprint?', 'As soon as its listing shows a buy button. Until then we take no payment.'],
  ['Can I get my money back?', 'Yes, for any kit you buy once, within 30 days. Write to the address on your receipt.'],
  ['Will a kit earn me money?', 'We cannot promise that. It depends on what you sell and who sees it.'],
] as const

const once = (offer: Offer) => (offer.price.includes('/mo') ? offer.price.replace('/mo', ' a month') : `${offer.price} once`)
const canBuy = (offer: Offer) => isCheckoutLive(offer.slug) || Boolean(checkoutUrl(offer))

function Price({ offer }: { offer: Offer }) {
  return <span><strong>{once(offer)}</strong>{canBuy(offer) ? null : ' · not on sale yet'}</span>
}

function OfferLink({ offer, className, children }: { offer: Offer; className: string; children: ReactNode }) {
  const isScoped = offer.accessMode === 'scope-first'
  return (
    <TrackedLink href={`/offers/${offer.slug}`} className={className}
      event={isScoped ? 'implementation_request_clicked' : 'owned_offer_clicked'}
      payload={isScoped ? { source: 'offers-index' } : { source: 'offers-index', tool: offer.slug }}>
      {children}
    </TrackedLink>
  )
}

function Buy({ offer }: { offer: Offer }) {
  if (isCheckoutLive(offer.slug)) {
    return (
      <PolarCheckoutButton productId={offer.slug} source="offers-index" gatedHref={checkoutPath(offer)} gatedCta={offer.cta}
        buyLabel={offer.checkout.buyLabel ?? offer.cta} className="cta" />
    )
  }
  return checkoutUrl(offer)
    ? <CheckoutLink href={checkoutPath(offer)} className="cta" offer={offer.slug} source="offers-index">{offer.checkout.buyLabel ?? offer.cta}</CheckoutLink>
    : null
}

export default function Offers() {
  const free = getOffer('starter-kit')
  const sprint = getOffer('implementation-sprint')
  const find = (slug: string) => offers.filter((offer) => offer.slug === slug)

  return (
    <div className="of">
      <header>
        <h1>Get help selling what you know.</h1>
        <p className="of-lead">Do it yourself with four free kits, or have us build the page.</p>
      </header>

      <div className="of-doors">
        {free ? (
          <section aria-labelledby="door-free" className="of-door">
            <ol className="of-paper of-steps">
              {STARTER_STEPS.map(([minutes, step]) => (
                <li key={minutes}><span>{minutes.replace('-', ' to ').replace('00 to 05', '0 to 5').replace('05', '5')} min</span>{step}</li>
              ))}
            </ol>
            <h2 id="door-free">Plan your first product comparison in 30 minutes</h2>
            <p>Five short steps for a tool you already know. Read it here or download it. We do not ask for your email.</p>
            <p className="of-price"><strong>Free</strong></p>
            <CheckoutLink href={checkoutPath(free)} className="cta" offer={free.slug} source="offers-index">Open the free kit</CheckoutLink>
          </section>
        ) : null}
        {sprint ? (
          <section aria-labelledby="door-sprint" className="of-door">
            <div className="of-pages">
              <figure><Image src={before} alt="The old sprint page on a phone, headed Revenue System Implementation Sprint." sizes="220px" /><figcaption>Before</figcaption></figure>
              <figure><Image src={after} alt="The same page rebuilt, headed Get your offer page built in ten days." sizes="220px" /><figcaption>After</figcaption></figure>
            </div>
            <h2 id="door-sprint">Have your offer page built in ten days</h2>
            <p>We plan, write and build it in your own repository. You work with Frank Riemer, agree the price in writing first and keep everything.</p>
            <p className="of-price"><strong>{sprint.price}</strong>, excluding VAT</p>
            <OfferLink offer={sprint} className="cta-secondary">See the ten days</OfferLink>
          </section>
        ) : null}
      </div>

      <section id="pack-ladder" aria-labelledby="kits-title">
        <h2 id="kits-title">Three more free kits</h2>
        <p className="of-intro">One click downloads the files. There is no form and no account.</p>
        {FREE_KITS.map(({ slug, gain, text, look, sample }) => find(slug).map((offer) => (
          <article key={slug} className="of-kit">
            <div>
              <h3>{gain}</h3>
              <p>{text}</p>
              <p className="of-price"><strong>{offer.price}</strong><span>{offer.title}</span></p>
              <div className="of-go">
                <KitDownload offer={offer} source="offers-index" className="cta" />
                <OfferLink offer={offer} className="of-link">{look}</OfferLink>
              </div>
            </div>
            {sample}
          </article>
        )))}
      </section>

      <section aria-labelledby="paid-title">
        <h2 id="paid-title">One paid kit</h2>
        {find(PAID_KIT.slug).map((offer) => (
          <article key={offer.slug} className="of-kit">
            <div>
              <h3>{PAID_KIT.gain}</h3>
              <p>{PAID_KIT.text}</p>
              <p className="of-price"><Price offer={offer} /><span>{offer.title}</span></p>
              <div className="of-go">
                <Buy offer={offer} />
                <OfferLink offer={offer} className="cta-secondary">{PAID_KIT.look}</OfferLink>
              </div>
            </div>
            {PAID_KIT.sample}
          </article>
        ))}
      </section>

      <section id="fit-check" className="of-plan" aria-labelledby="plan-title">
        <h2 id="plan-title">Get a plan for this week</h2>
        <p className="of-intro">Say what you sell, where buyers stop and how much time you have. You get steps that fit, a number to check and a free tool to start with.</p>
        <Link href="/plan" className="cta-secondary">Answer three questions</Link>
      </section>

      <section aria-labelledby="later-title">
        <h2 id="later-title">In preparation</h2>
        <div className="of-later">
          {LATER.map(({ slug, text, look }) => find(slug).map((offer) => (
            <article key={slug}>
              <h3>{offer.title}</h3>
              <p>{text}</p>
              <p className="of-price"><Price offer={offer} /></p>
              <div className="of-go"><Buy offer={offer} /><OfferLink offer={offer} className="of-link">{look}</OfferLink></div>
            </article>
          )))}
        </div>
      </section>

      <section aria-labelledby="questions-title">
        <h2 id="questions-title">Before you buy</h2>
        <dl className="of-questions">
          {QUESTIONS.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
        </dl>
        <p className="of-more"><Link href="/trust">How we check what we publish</Link></p>
      </section>
    </div>
  )
}
