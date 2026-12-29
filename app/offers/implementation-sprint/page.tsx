import type { Metadata } from 'next'
import { getOffer } from '@/lib/offers'
import { baseOpenGraph } from '@/lib/open-graph'
import { BeforeAfter } from './BeforeAfter'
import { BriefForm } from './BriefForm'
import { Stage, type StageName } from './Stage'
import './sprint.css'

const path = '/offers/implementation-sprint'
// The catalog owns the number, so this page, /offers and /plan cannot disagree.
const price = getOffer('implementation-sprint')?.price ?? ''
const title = 'Your offer page, built in ten days'
const description = `We plan, write and build one offer page in your own repository, test it on phone and desktop, and hand it over with a live preview. ${price}, excluding VAT.`

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

const DAYS: { days: string; stage: StageName; name: string; does: string; get: string }[] = [
  { days: 'Days 1 and 2', stage: 'plan', name: 'Agree the plan', does: 'Who buys, what they need, what each sale costs you and when you would stop.', get: 'A written scope and a cost sheet' },
  { days: 'Days 3 and 4', stage: 'words', name: 'Write the page', does: 'The words, the layout, and the proof that sits beside each claim.', get: 'The page plan and its copy' },
  { days: 'Days 5 to 8', stage: 'build', name: 'Build it', does: 'Your page, in your repository, on its own branch. Your live site stays as it is.', get: 'Working code with tests' },
  { days: 'Days 9 and 10', stage: 'check', name: 'Check and hand over', does: 'Links, disclosures and claims are tested. The page is checked on phone and desktop.', get: 'A live preview and a care checklist' },
]

const HANDOVER = [
  'The written scope and the cost sheet',
  'The finished page, on its own branch in your repository',
  'Tests for links, disclosures and public claims, and the command that runs them',
  'A live preview, checked on phone and desktop',
  'The decisions we made, anything still open, and a weekly care checklist',
] as const

const CHANGES = [
  ['The headline', 'Revenue System Implementation Sprint', 'Get your offer page built in ten days.', 'It named our product. Now it says what you get.'],
  ['The scope', 'A raw text file with line numbers', 'Four steps, each with its days and what you receive', 'You can read it in under a minute.'],
  ['The last thing you saw', 'Access requests are paused', 'A brief you can send today', 'The page now ends with something you can do.'],
] as const

const QUESTIONS = [
  ['What does it cost?', `${price}, excluding VAT. That covers one page and everything in the ten days above. If your page needs more, the price goes up and you see it in writing before work starts. If it does not suit you, say no. No payment is taken on this site.`],
  ['Will it increase my sales?', 'We cannot promise that. Sales also depend on your offer and on who visits. The plan names the number to watch and the point at which you would stop.'],
  ['Who owns the work?', 'You do: the code, the domain, the analytics and the payment accounts. We never hold your payment account, your domain settings or your customer email.'],
  ['What happens after day ten?', 'You can run the page without us. The handover has a weekly care checklist and a note of anything still open. Ongoing help is optional.'],
] as const

export default function SprintPage() {
  return (
    <div className="ps">
      <header className="ps-hero">
        <div>
          <h1>Get your offer page built in ten days.</h1>
          <p className="ps-lead">
            We plan it, write it and build it in your own repository. You agree the scope and the price in writing
            before we start, and you keep everything we make.
          </p>
          <div className="ps-go">
            <a href="#brief" className="cta">Write your brief</a>
            <a href="#days" className="ps-link">See the ten days</a>
          </div>
          <p className="ps-price"><strong>{price}</strong> for one page, excluding VAT</p>
        </div>
        <BeforeAfter />
      </header>

      <section id="days" aria-labelledby="days-title">
        {/* Older links and the /offers cards still point at these two names. */}
        <span id="inspect-files" className="ps-anchor" />
        <h2 id="days-title">What happens in ten days</h2>
        <ol className="ps-days">
          {DAYS.map(({ days, stage, name, does, get }) => (
            <li key={stage}>
              <p className="ps-when">{days}</p>
              <Stage name={stage} />
              <h3>{name}</h3>
              <p>{does}</p>
              <p className="ps-get"><span>You get</span> {get}</p>
            </li>
          ))}
        </ol>
        <details className="ps-scope">
          <summary>Everything you receive on day ten</summary>
          <ul>
            {HANDOVER.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </details>
      </section>

      <section aria-labelledby="changes-title">
        <h2 id="changes-title">How we rebuilt this page</h2>
        <p className="ps-intro">These are the three changes that mattered most, with the old words beside the new ones.</p>
        <dl className="ps-changes">
          {CHANGES.map(([part, before, after, why]) => (
            <div key={part}>
              <dt>{part}</dt>
              <dd className="ps-old"><span>Before</span>{before}</dd>
              <dd className="ps-new"><span>Now</span>{after}</dd>
              <dd className="ps-why">{why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="ps-fit" aria-label="Is this for you?">
        <div>
          <h2>A good fit if</h2>
          <ul>
            <li>You already sell something, or people already follow your work.</li>
            <li>You can name one page that has to do a better job.</li>
            <li>You want working code you can keep running yourself.</li>
          </ul>
        </div>
        <div>
          <h2>Skip it if</h2>
          <ul>
            <li>You want a strategy document and no build.</li>
            <li>You have not chosen what to sell. The <a href="/plan">free one-week plan</a> is a better start.</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="questions-title">
        <h2 id="questions-title">Price, results and ownership</h2>
        <dl className="ps-questions">
          {QUESTIONS.map(([question, answer]) => (
            <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>
          ))}
        </dl>
      </section>

      <section id="brief" className="ps-brief" aria-labelledby="brief-title">
        <span id="request-access" className="ps-anchor" />
        <h2 id="brief-title">Write your brief</h2>
        <p className="ps-intro">Fill this in and it becomes an email to Frank Riemer, who runs Agentic Income. Nothing is saved here, and nothing is sent until you send it.</p>
        <BriefForm />
      </section>
    </div>
  )
}
