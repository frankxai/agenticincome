import type { Metadata } from 'next'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { checkoutPath, checkoutUrl, getOffer } from '@/lib/offers'
import { CheckoutLink } from '@/components/CheckoutLink'
import { TrackedLink } from '@/components/TrackedLink'
import edition from '@/products/blueprint/paid-hashes.json'
import frank from '../implementation-sprint/frank-riemer.webp'
import { RouteTrial } from './RouteTrial'
import deskPlan from './desk-plan.webp'
import deskCompare from './desk-compare.webp'
import deskCheck from './desk-check.webp'
import deskPartner from './desk-partner.webp'
import deskPrice from './desk-price.webp'
import deskDecide from './desk-decide.webp'
import printedPlan from './printed-plan.webp'
import finishedPage from './finished-page.webp'
import './blueprint.css'

const path = '/offers/blueprint'
const offer = getOffer('blueprint')!
const title = 'Find the income stream that fits your hours'
const description = `Compare three ways to be paid for what you know, see what a sale leaves after fees, and print a dated plan. ${offer.price} once, VAT included.`

export const metadata: Metadata = {
  title: offer.title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

const VIEWS: { name: string; text: string; image: StaticImageData; alt: string; note: string }[] = [
  {
    name: 'Compare tools and publish the result',
    text: 'Say what counts and how much. The desk scores each tool, tells you how firm the winner is, and writes the finished page with its sources.',
    image: deskCompare, note: 'From the site generator test in the package.',
    alt: 'The Compare view. Hugo leads with 4.44 of 5, then Eleventy, Astro and Next.js. A line below says at which weight Astro would win.',
  },
  {
    name: 'Check a page before readers do',
    text: 'Paste a page. It points to undated prices, hidden commissions, pressure and unfinished lines, and says how to fix each one.',
    image: deskCheck, note: 'The first three of nine findings. This is a bad example with invented tools, included so you can try it.',
    alt: 'The Check a page view with nine findings. The first three are no free route named, nobody told to skip it, and a price without a date.',
  },
  {
    name: 'Choose partners whose terms you can use',
    text: 'Twelve partner programs, each with its rate, its catch, a free alternative and a link to the terms. Four were clear enough to use as they stand.',
    image: deskPartner, note: 'Terms read on 30 December 2026. Read them again before you rely on one.',
    alt: 'The partner record for Framer: 50% of subscription payments for the first 12 months, a click counts for 90 days, a free alternative, what is banned and the date the terms were read.',
  },
  {
    name: 'See what one order leaves you',
    text: 'Tax, the merchant fee, foreign cards, refunds and your own support time come off the price. You see what is left before you build.',
    image: deskPrice, note: 'Example numbers with Whop’s published rates.',
    alt: 'The price view. A buyer pays 39 euros. After tax, fees, refunds and support time each order leaves 21.82 euros.',
  },
  {
    name: 'Count what happens, then decide',
    text: 'Set your own lines first. Add a count each week, and the desk tells you to go on, change the offer once or stop. It also says how far off a small count can be.',
    image: deskDecide, note: 'Example counts from the service in the package.',
    alt: 'The Decide view says Take the work, because 3 people asked to start and the line was 3. Below, 1 client from 21 people could mean anything from 0.1 to 2.3 in every 10.',
  },
]

const FILES = [
  ['The desk', 'Plan, compare, check a page, choose partners, price an offer and decide. It opens in your browser, needs no account and works offline.'],
  ['A handbook of eight guides', 'Each one ends with something finished. It comes as a PDF and a web page.'],
  ['One finished service', 'A real job done before and after, with the page and its price, the messages, the plan and the count. The seller and the numbers are invented.'],
  ['One finished product offer', 'A small product offered before it was built, rewritten once and then stopped, with both pages and both counts. The seller and the numbers are invented.'],
  ['Help with your first 20 people', 'Seven messages to adapt, a sheet for the names, and a guide on where to look.'],
  ['Two finished comparisons', 'Real tests of free tools, with the raw results and the scripts to run them again.'],
  ['Twelve partner records', 'A spreadsheet with the terms, the source and the day each page was read.'],
  ['A checkout rehearsal', 'Runs your delivery code through 27 situations, such as a refund or a payment message that arrives twice. This part needs Node 20 and some coding.'],
  ['Templates and AI instructions', 'Blank files for a plan, a comparison, an offer and your stop rules, and a guide for an AI assistant that works in the folder.'],
] as const

const TERMS = [
  ['Delivery', 'You get the download in your Whop account after payment. Unpack the folder and open START-HERE.html.'],
  ['Updates', 'Every update to version 5 is included.'],
  ['Client work', 'Use it in your own business and for your own clients. Do not resell or share the files themselves.'],
  ['Refund', offer.refundPolicy],
  ['Privacy', 'The desk runs on your computer. What you type stays in your browser.'],
  ['Results', 'We do not promise income. Every sum in the desk uses numbers you can see and change.'],
] as const

const size = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`)

export default function BlueprintPage() {
  const open = Boolean(checkoutUrl(offer))

  function mainAction(source: string) {
    return open ? (
      <CheckoutLink href={checkoutPath(offer)} className="cta" offer={offer.slug} source={source}>
        Get the Blueprint
      </CheckoutLink>
    ) : (
      <a href="#try" className="cta">Try the first sum</a>
    )
  }

  return (
    <div className="bp">
      <header className="bp-hero">
        <div>
          <p className="bp-name">{offer.title}</p>
          <h1>{title}</h1>
          <p className="bp-lead">
            Enter your hours and prices. The desk compares three ways to be paid for what you know, shows what a sale leaves
            after fees, and prints a dated plan for the one you choose.
          </p>
          <div className="bp-go">
            {mainAction('blueprint-hero')}
            <TrackedLink href="/offers/blueprint/chapter" className="cta-secondary" event="unpaid_route_clicked"
              payload={{ source: 'blueprint-hero', tool: 'chapter' }}>
              Read a free chapter
            </TrackedLink>
          </div>
          <p className="bp-price">
            <strong>{offer.price} once, VAT included.</strong>{' '}
            {open ? 'Version 5 updates are free.' : 'It is not on sale yet, so nobody can pay today.'}
          </p>
        </div>
        <figure className="bp-stage">
          <Image className="bp-sheet" src={printedPlan} priority sizes="(max-width: 959px) 88vw, 460px"
            alt="A printed one-page Blueprint: who it is for, what each sale leaves, the conversations needed, five dated steps and the lines that decide whether to go on." />
          <Image className="bp-panel" src={deskPlan} priority sizes="(max-width: 959px) 62vw, 330px"
            alt="The Plan view. Three routes sorted by how long each takes to repay you: fixed service 4 months, comparisons 20, digital product 23." />
          <figcaption>The desk and the plan it prints. The numbers are an example.</figcaption>
        </figure>
      </header>

      <section id="try" aria-labelledby="try-title">
        <h2 id="try-title">Try the first sum now</h2>
        <p className="bp-intro">
          See how many people one route needs before it repays your time. The full desk puts all three side by side, adds fees
          and running costs, shows how long it takes with the people you can reach, and turns your choice into dates.
        </p>
        <RouteTrial />
      </section>

      <section id="inspect-files" aria-labelledby="views-title">
        <h2 id="views-title">After the plan, the desk helps with the work</h2>
        <div className="bp-views">
          {VIEWS.map(({ name, text, image, alt, note }) => (
            <article key={name}>
              <div><h3>{name}</h3><p>{text}</p></div>
              <figure><Image src={image} alt={alt} sizes="(max-width: 719px) 92vw, 524px" /><figcaption>{note}</figcaption></figure>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="service-title">
        <h2 id="service-title">One finished service, from the job to the count</h2>
        <p className="bp-intro">
          A service needs no code and no audience. The package shows one with every piece in place. The job is real: the
          notice US airlines hand to passengers who lose their seat, rewritten in plain words.
        </p>
        <div className="bp-pair">
          <figure>
            <figcaption>Before</figcaption>
            <blockquote cite="https://www.ecfr.gov/current/title-14/section-250.9">
              Except as provided below, the airline must give each passenger who qualifies for involuntary denied boarding
              compensation a payment by cash or check for the amount specified above, on the day and at the place the
              involuntary denied boarding occurs.
            </blockquote>
          </figure>
          <figure>
            <figcaption>After</figcaption>
            <blockquote>You get cash or a check on the same day, at the airport.</blockquote>
          </figure>
        </div>
        <dl className="bp-scores bp-measured">
          <div><dt>Words in the whole notice</dt><dd>1,075 to 475</dd></div>
          <div><dt>Longest sentence, in words</dt><dd>58 to 24</dd></div>
          <div><dt>US school grade needed to read it</dt><dd>12 to 4</dd></div>
        </dl>
        <p className="bp-soft">
          An AI assistant did the rewrite for this example, and nobody paid for it. You also get the page with the price, the
          messages to possible clients and the count that decides, with an invented seller and invented numbers.
        </p>
      </section>

      <section className="bp-proof" aria-labelledby="proof-title">
        <div>
          <h2 id="proof-title">A real test, written up by the desk</h2>
          <p>
            Four free site generators each turned the same 50 pages into a website, seven times over, on two passes. The desk
            did the scoring and wrote the page.
          </p>
          <dl className="bp-scores">
            <div><dt>Hugo</dt><dd>4.44</dd></div>
            <div><dt>Eleventy</dt><dd>3.91</dd></div>
            <div><dt>Astro</dt><dd>3.75</dd></div>
            <div><dt>Next.js</dt><dd>2.37</dd></div>
          </dl>
          <p>
            The second test compares four free tools that turn a guide into a PDF. Typst scored 4.69 and WeasyPrint 4.67, so
            its page calls the result close and says when to pick the other one.
          </p>
          <h3>What the site generator test does not show</h3>
          <ul>
            <li>It says nothing about sites much larger than 50 pages.</li>
            <li>We chose the weights after seeing the results. The page says so, and you can move them.</li>
            <li>An AI agent ran the test on a cloud computer. Your times will differ.</li>
          </ul>
        </div>
        <figure className="bp-paper">
          <Image src={finishedPage} sizes="(max-width: 859px) 92vw, 500px"
            alt="The top of the finished comparison page: the short answer, a line saying no link earns a commission, a bar chart of four scores and a table with prices and who should skip each tool." />
          <figcaption>The top of the finished page. The whole page and its raw results are in the package.</figcaption>
        </figure>
      </section>

      <section aria-labelledby="files-title">
        <h2 id="files-title">What you download</h2>
        <dl className="bp-list">{FILES.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <details className="bp-all">
          <summary>See all {edition.all.length} files in version {edition.edition}</summary>
          <ul>{edition.all.map((file) => <li key={file.path}><span>{file.path}</span><span>{size(file.bytes)}</span></li>)}</ul>
        </details>
      </section>

      <section className="bp-fit" aria-label="Is this for you?">
        <div>
          <h2>Made for you if</h2>
          <ul>
            <li>You have a skill, a few hours a week and nothing on sale yet.</li>
            <li>You want to choose with numbers before you spend a month building.</li>
            <li>You would publish work that people can check.</li>
          </ul>
        </div>
        <div>
          <h2>Skip it if</h2>
          <ul>
            <li>You need money this month. New pages take time to find readers.</li>
            <li>You want video lessons or coaching. There are none.</li>
            <li>You already know what to sell and only need the page. See the <Link href="/offers/implementation-sprint">page sprint</Link>.</li>
          </ul>
        </div>
      </section>

      <section className="bp-who" aria-labelledby="who-title">
        <Image src={frank} alt="Frank Riemer speaking on stage with a microphone" sizes="(max-width: 719px) 92vw, 360px" />
        <div>
          <h2 id="who-title">Made by Frank Riemer</h2>
          <p>
            Frank is an AI Architect in Amsterdam and runs Agentic Income. AI agents did much of the building, ran the tests
            and read the partner pages. That is why the raw results and sources are in the folder: you can check them.
          </p>
          <p>This edition is new and has no customer results yet. Judge it by the chapter, the sum above and the pictures of the real desk.</p>
          <p><a href="https://www.frankx.ai/about">More about Frank</a></p>
        </div>
      </section>

      <section aria-labelledby="terms-title">
        <h2 id="terms-title">Before you pay</h2>
        <dl className="bp-list">{TERMS.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>

      <section id="request-access" className="bp-last" aria-label={open ? 'Buy the Blueprint' : 'Start for free'}>
        {open ? (
          <>
            <h2>Choose your first route this week</h2>
            <p>{offer.price} once, VAT included. Your first plan takes about ten minutes.</p>
            {mainAction('blueprint-end')}
          </>
        ) : (
          <>
            <h2>Start with the free chapter</h2>
            <p>The Blueprint is not on sale yet. The chapter shows you how to choose a route with pen and paper, and asks for no email.</p>
            <Link href="/offers/blueprint/chapter" className="cta">Read the chapter</Link>
          </>
        )}
      </section>
    </div>
  )
}
