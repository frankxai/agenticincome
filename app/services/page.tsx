/// <reference types="next/image-types/global" />
import type { Metadata } from 'next'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { answersFromSearch, searchFromAnswers } from '@/lib/first-fix'
import { baseOpenGraph } from '@/lib/open-graph'
import { priceOf, SERVICES } from '@/lib/services'
import { getSubscribeDestination } from '@/lib/subscribe-security'
import { TrackedLink } from '@/components/TrackedLink'
import before from '../offers/implementation-sprint/before.webp'
import after from '../offers/implementation-sprint/after.webp'
import frank from '../offers/implementation-sprint/frank-riemer.webp'
import { Guide } from './Guide'
import { ProposalForm } from './ProposalForm'
import checks from './checks.webp'
import decide from './decide.webp'
import draws from './draws.webp'
import academy from './work-academy.webp'
import frankx from './work-frankx.webp'
import gencreator from './work-gencreator.webp'
import starlight from './work-starlight.webp'
import studio from './work-studio.webp'
import workshop from './workshop.webp'
import './services.css'

const title = 'See what to fix first on your website or in your team'
const description = 'Answer two questions and get one priority, this week’s steps and a ready-made file, free. Then do it yourself, have it checked, or have it built.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: '/services' },
  openGraph: { ...baseOpenGraph, title, description, url: '/services' },
}

const WORK: { name: string; what: string; href: string; image: StaticImageData; alt: string }[] = [
  { name: 'Arcanea Author Studio', what: 'Reads a whole book series and shows where it contradicts itself. The manuscript stays on the writer’s computer.', href: 'https://www.arcanea.ai/author-studio', image: studio, alt: 'Arcanea Author Studio: two passages from Sherlock Holmes side by side, joined by a red line where the wound moves from shoulder to leg.' },
  { name: 'Starlight Intelligence', what: 'Say what you need done. It plans a team of AI agents and gives you the files.', href: 'https://starlightintelligence.ai', image: starlight, alt: 'Starlight Intelligence: a job typed on the left and an eight-step plan on the right.' },
  { name: 'GenCreator', what: 'A director’s desk for creative briefs, with a person approving before anything is exported.', href: 'https://gencreator.ai', image: gencreator, alt: 'GenCreator: a cream page with a four-stage workflow and the headline What are we making.' },
  { name: 'Starlight Academy', what: 'Six free lessons on giving an AI agent a task, limiting it and testing the result.', href: 'https://starlightintelligence.academy', image: academy, alt: 'Starlight Academy: a moonlit city behind the headline Learn to engineer AI agent systems.' },
  { name: 'FrankX', what: 'Music, books and AI architecture, with a record player on the first screen.', href: 'https://www.frankx.ai', image: frankx, alt: 'FrankX: the headline Build a world you can hear beside a music player.' },
]

// Pull request 256 of this site, read from GitHub on 30 December 2026.
const RECORD: { when: string; what: string; detail: string }[] = [
  { when: '29 December, 08:32', what: 'An AI agent sends in a new version', detail: 'The new page sprint. At 1,865 new lines in the end, it was larger than we advise.' },
  { when: '08:33', what: 'A check stops it', detail: 'It worked on one computer and failed in a clean copy. Nothing reached visitors.' },
  { when: '08:36', what: 'The repaired version passes', detail: 'The fault is gone and the build works in a clean copy.' },
  { when: '30 December, 00:26', what: 'A second AI reads all of it', detail: 'It comes from another company. Its code and security reviews took five minutes and found no major issue.' },
  { when: '00:32', what: 'It goes live', detail: 'Frank had asked for it once the review was clean. This last version passed all 398 tests and all six required checks. One optional design check was still red, because nobody had been assigned to it yet.' },
]

const QUESTIONS = [
  ['Who does the work?', 'Frank Riemer agrees the scope with you and answers for the result. AI agents write much of the code, and it goes through the checks shown above.'],
  ['Which AI tools do you use?', 'Claude Code and Codex, from two different companies, so one can review the other. Your team can keep the tools it already pays for.'],
  ['What happens to our code and data?', 'The work happens in your repository, under your accounts. Customer data and passwords stay out of it.'],
  ['What if it does not work out?', 'Every service has a written finish line. You see the work as it is built and can stop at any stage. What happens to payments then is agreed in the scope, before you start.'],
  ['Will this make us faster or increase sales?', 'We cannot promise that. We agree one measure with you, such as enquiries per week or days per feature, and compare it before and after.'],
] as const

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

// Rendered per visit, so a shared link to a result opens on the result.
export default async function Services({ searchParams }: Props) {
  const asked = await searchParams
  const opened = searchFromAnswers(answersFromSearch(`?need=${String(asked.need)}&now=${String(asked.now)}`))
  const service = (id: string) => SERVICES.find((item) => item.id === id)!
  const [page, agents, review, partner] = ['page', 'agents', 'review', 'partner'].map(service)
  const costs = SERVICES.map((item) => `${item.name}: ${priceOf(item).toLowerCase()}.`).join(' ')

  return (
    <div className="sv">
      <Guide
        opened={opened}
        scene={<Image src={workshop} alt="" priority sizes="(max-width: 899px) 100vw, 1300px" className="sv-scene" />}
        helper={<Image src={draws} alt="" sizes="110px" />}
        captureOpen={getSubscribeDestination().mode !== 'unwired'}
      />

      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">Built by us, and live today</h2>
        <p className="sv-intro">These five are our own products. Open any of them. Client work will appear here once a client agrees to show it.</p>
        <ul className="sv-work">
          {WORK.map(({ name, what, href, image, alt }, index) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener">
                <Image src={image} alt={alt} sizes={index < 2 ? '(max-width: 767px) 100vw, 620px' : '(max-width: 767px) 100vw, 410px'} />
                <h3>{name}</h3>
              </a>
              <p>{what}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="services-title">
        <h2 id="services-title">What we can do for you</h2>

        <article className="sv-offer">
          <div>
            <h3>Get one page built in ten days</h3>
            <p className="sv-price">One page, {page.time.toLowerCase()}</p>
            <ul>{page.gets.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link href="/offers/implementation-sprint" className="sv-link">See the ten days</Link>
          </div>
          <div className="sv-phones">
            <figure><Image src={before} alt="Our sprint page before: a long product name and no clear result." sizes="240px" /><figcaption>Our page before</figcaption></figure>
            <figure><Image src={after} alt="The same page after: Get your offer page built in ten days, one button and the price." sizes="240px" /><figcaption>After</figcaption></figure>
          </div>
        </article>

        <article className="sv-offer">
          <div>
            <h3>Get your developers building with AI agents</h3>
            <p className="sv-price">One repository, {agents.time.toLowerCase()}</p>
            <ul>{agents.gets.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <figure className="sv-files">
            <dl>
              <div><dt>AGENTS.md</dt><dd>How your project works, and what no agent may do</dd></div>
              <div><dt>Tests and build</dt><dd>Run on every change, in a clean copy</dd></div>
              <div><dt>Review by a second AI</dt><dd>From a different company than the one that wrote it</dd></div>
              <div><dt>Secret scan</dt><dd>Finds passwords and keys saved in the code by mistake</dd></div>
              <div><dt>Protected pages</dt><dd>A change to a price or a promise needs a written reason</dd></div>
              <div><dt>Your approval</dt><dd>The last step before visitors see anything</dd></div>
            </dl>
            <figcaption>The setup this website runs on. Yours is fitted to your code.</figcaption>
          </figure>
        </article>

        <div className="sv-more">
          {[
            { item: review, head: 'Find out what to fix first', text: 'A written review of your code and of how your team works with AI, with the five changes worth making first.' },
            { item: partner, head: 'Keep us at your side', text: 'Reviews, working sessions and answers between them, after a sprint or on their own.' },
          ].map(({ item, head, text }) => (
            <article key={item.id}>
              <h3>{head}</h3>
              <p className="sv-price">{item.time}</p>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <a href="#proposal" className="sv-link">Put together your proposal</a>
      </section>

      <section className="sv-paper" aria-labelledby="record-title">
        <div>
          <h2 id="record-title">How one change went live</h2>
          <p>This is the real record of a page on this website, faults included.</p>
          <Image src={decide} alt="Illustration: a small copper robot and Mini Frank look at a card together before it joins one of three stacks." sizes="(max-width: 899px) 100vw, 480px" className="sv-decide" />
        </div>
        <div>
          <div className="sv-crew" aria-hidden="true">
            <Image src={draws} alt="" sizes="150px" />
            <Image src={checks} alt="" sizes="130px" />
          </div>
          <ol>
            {RECORD.map(({ when, what, detail }) => (
              <li key={when}><span>{when}</span><h3>{what}</h3><p>{detail}</p></li>
            ))}
          </ol>
          <p className="sv-source">
            Times are UTC, read from the change record of this website. Ask, and we walk you through it.
          </p>
        </div>
      </section>

      <section id="proposal" aria-labelledby="proposal-title">
        <h2 id="proposal-title" tabIndex={-1}>Your proposal, ready to send</h2>
        <p className="sv-intro">Choose what you need. The document fills in as you go, with what you get, when it is finished and what it costs. Nothing is saved or sent until you send it.</p>
        <ProposalForm />
      </section>

      <section className="sv-who" aria-labelledby="who-title">
        <Image src={frank} alt="Frank Riemer speaking on stage with a microphone" sizes="(max-width: 767px) 100vw, 340px" />
        <div>
          <h2 id="who-title">You work with Frank Riemer</h2>
          <p>Frank is an AI Architect in Amsterdam. He designed enterprise AI Centers of Excellence across EMEA, and he runs Agentic Income.</p>
          <p>He agrees the scope with you, puts the price in writing and answers for the result.</p>
          <a href="https://www.frankx.ai/about" className="sv-link">More about Frank</a>
        </div>
      </section>

      <section aria-labelledby="questions-title">
        <h2 id="questions-title">Before you ask</h2>
        <dl className="sv-questions">
          {QUESTIONS.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
          <div><dt>What does it cost?</dt><dd>{costs} All prices exclude VAT. The final price is agreed in writing before work starts.</dd></div>
        </dl>
      </section>

      <section className="sv-free" aria-labelledby="free-title">
        <h2 id="free-title">More free tools</h2>
        <ul>
          <li><TrackedLink href="/workbench/site-review" event="unpaid_route_clicked" payload={{ source: 'services' }}>Get your website reviewed</TrackedLink><p>The three fixes that matter most, with pictures.</p></li>
          <li><TrackedLink href="/plan" event="unpaid_route_clicked" payload={{ source: 'services' }}>Plan this week’s sales work</TrackedLink><p>Three questions, then steps that fit your hours.</p></li>
          <li><TrackedLink href="/offers" event="unpaid_route_clicked" payload={{ source: 'services' }}>Download four free kits</TrackedLink><p>Including the check we run on our own sales pages.</p></li>
        </ul>
      </section>
    </div>
  )
}
