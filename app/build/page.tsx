import type { Metadata } from 'next'
import { baseOpenGraph } from '@/lib/open-graph'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Turn customer requests into quotes',
  description:
    'Set up agents that read a customer request, ask for what is missing and draft the scope. You approve the price and every message.',
  alternates: { canonical: '/build' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Turn customer requests into quotes',
    description:
      'Set up agents that read a customer request, ask for what is missing and draft the scope. You approve the price and every message.',
    url: '/build',
  },
}

const buildStages = [
  {
    number: '01',
    title: 'Write down the request',
    body: 'What the customer needs, how you handle it today, what a good result looks like and who may say yes.',
    artifact: 'Request brief',
  },
  {
    number: '02',
    title: 'Decide who does what',
    body: 'List the steps an agent can prepare, the steps you decide, and what happens when something goes wrong.',
    artifact: 'Work plan',
  },
  {
    number: '03',
    title: 'Build it',
    body: 'Build the workflow and the customer page in a repository you own. Nothing goes live without your approval.',
    artifact: 'Working preview',
  },
  {
    number: '04',
    title: 'Test it with a real request',
    body: 'Run the checks you agreed, write down what it cannot do yet and decide whether to use it.',
    artifact: 'Test record',
  },
] as const

const outcomePack = [
  ['Customer sends', 'A request, in their own words.'],
  ['Agent prepares', 'A list of missing details, a draft scope and a quote brief.'],
  ['You decide', 'The scope, the price, the contract wording and every message sent.'],
  ['You keep', 'The request, each version, the checks, your decisions and the delivery record.'],
] as const

export default function BuildPage() {
  return (
    <>
      <section className="section-band pt-20">
        <div className="max-w-4xl">
          <h1 className="text-5xl font-semibold leading-[1.02] text-ink sm:text-6xl">
            Turn a customer request into a quote you can approve.
          </h1>
          <p className="mt-5 max-w-3xl text-xl leading-8 text-muted">
            Set up agents that read the request, ask for what is missing and draft the scope.
            You approve the price and every message a customer receives.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/build/request-to-quote" className="cta">
              Try it with one request
            </Link>
            <Link href="/workbench" className="cta-secondary">
              See all free tools
            </Link>
            <Link href="/offers/implementation-sprint" className="cta-secondary">
              Have a page built for you
            </Link>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
            It runs in your browser and sends nothing. You get a draft scope to edit. You set the price yourself.
          </p>
        </div>
      </section>

      <section className="section-band" aria-labelledby="build-path-title">
        <div className="section-heading">
          <h2 id="build-path-title">How to set it up</h2>
          <p>Four steps. Each one leaves you with something you can check.</p>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {buildStages.map((stage) => (
            <li key={stage.number} className="card">
              <div className="font-mono text-sm font-semibold text-accent">{stage.number}</div>
              <h3 className="mt-4 text-2xl font-semibold text-ink">{stage.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{stage.body}</p>
              <div className="mt-5 border-t border-border pt-4 text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                You get · {stage.artifact}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section-band" aria-labelledby="outcome-pack-title">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="section-heading">
            <h2 id="outcome-pack-title">What the agent does and what you decide</h2>
            <p>
              The example is a service business. The request becomes a complete brief before the agent
              drafts any scope for the customer.
            </p>
            <a
              href="https://github.com/frankxai/agentic-income-skills/tree/main/examples/request-to-quote-desk"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex text-sm font-semibold text-accent underline underline-offset-4"
            >
              See the example on GitHub
            </a>
            <Link
              href="/build/request-to-quote#n8n-workflow-prompt"
              className="mt-3 block text-sm font-semibold text-accent underline underline-offset-4"
            >
              Adapt the n8n planning prompt
            </Link>
          </div>
          <dl className="grid gap-3">
            {outcomePack.map(([term, description]) => (
              <div key={term} className="grid gap-2 rounded-xl border border-border bg-surface/70 p-5 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold text-ink">{term}</dt>
                <dd className="text-sm leading-6 text-muted">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-band">
        <div className="rounded-2xl border border-gold/30 bg-surface p-6 sm:p-8">
          <div className="kicker text-gold">Authority boundary</div>
          <h2 className="mt-3 text-3xl font-semibold text-ink">Agents prepare. An authorized principal commits.</h2>
          <p className="mt-4 max-w-3xl leading-7 text-muted">
            Research, triage, drafts, tests, and evidence gathering can run automatically. Pricing,
            contracts, public income claims, production promotion, customer sends, credential grants,
            and movement of money require explicit authority and an auditable approval.
          </p>
        </div>
      </section>
    </>
  )
}
