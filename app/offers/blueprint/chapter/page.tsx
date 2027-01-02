import type { Metadata } from 'next'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import '../blueprint.css'

const path = '/offers/blueprint/chapter'
const title = 'Choose your route'
const description = 'A free chapter from the Agentic Income Blueprint: three ways to be paid for what you know, and how to choose one you can reach.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

const ROUTES = [
  ['Tool comparisons', 'The vendor, when a reader buys through your link', 'You already test tools and people ask you which to use', 'The vendor sets the terms and can change them'],
  ['A digital product', 'The reader, once per order', 'You have solved a job that others still do by hand', 'You learn whether people want it only by asking'],
  ['A fixed service', 'The client, once per job', 'You can do the job today and want paying work soonest', 'Every sale takes your own hours'],
] as const

export default function ChapterPage() {
  return (
    <article className="bp bp-chapter">
      <p className="bp-name"><Link href="/offers/blueprint">Agentic Income Blueprint</Link>, a free chapter</p>
      <h1>{title}</h1>
      <p className="bp-lead">You finish with one route, chosen on numbers you wrote down yourself.</p>

      <p>There are many ways to be paid for what you know. These three have something in common: you can start each one alone, test it in weeks, and stop without owing anybody anything.</p>
      <div className="bp-three">
        {ROUTES.map(([name, payer, when, but]) => (
          <section key={name} aria-label={name}>
            <h2>{name}</h2>
            <dl>
              <div><dt>Who pays you</dt><dd>{payer}</dd></div>
              <div><dt>Choose it when</dt><dd>{when}</dd></div>
              <div><dt>The catch</dt><dd>{but}</dd></div>
            </dl>
          </section>
        ))}
      </div>
      <p>They feed each other. A comparison brings readers, and their questions tell you which product to make. A service shows you the job up close before you turn it into a file.</p>

      <h2>Work out three numbers</h2>
      <p>Take one route and write down:</p>
      <ol>
        <li><b>What one sale leaves you.</b> Start with the price. Take off tax, the merchant’s fee, refunds and any hours the sale costs you.</li>
        <li><b>How many sales repay you.</b> Multiply the hours you put in first by what an hour of yours is worth. Divide that by the first number.</li>
        <li><b>How many people that takes.</b> For a page, guess how many of every 1,000 visitors buy. For a service, guess how many of every 10 people you talk with become a client. Then divide.</li>
      </ol>
      <p className="bp-example">An example: 34 hours at €60 is €2,040. If an order leaves you €22, you need 93 orders. If 10 of every 1,000 visitors buy, that is 9,300 visitors.</p>
      <p className="bp-example">The same for a service: 12 hours at €60 is €720. If a client leaves you €250, you need 3 clients. If 2 of every 10 people say yes, that is 15 conversations.</p>
      <p>The guess about buyers is the weakest number here. Nobody can look it up for you, because it depends on your readers and your offer. So cut it in half and do the sum again. If your first choice no longer leads, pick the work you would rather do.</p>

      <h2>Compare the answer with the people you can reach</h2>
      <p>A route that needs 10,000 visitors can still be a good one. It is a hard first route for someone who can reach 200. Count the people you can reach this month: your newsletter, the groups you already take part in, the people who write to you. Divide the number you worked out by it, and you know how many months the route takes.</p>
      <p>When all three routes are out of reach, change something real. Raise the price, shorten the job, or pick a question with fewer readers who need it more.</p>

      <h2>Write down when you will stop</h2>
      <p>Choose a date 30 days after your page goes live, or later if you need longer to reach enough people. Then write how many people must have seen it, how many must have asked, and what you will do on the date. Decide this today, before you have a result to defend.</p>

      <div className="bp-next">
        <h2>Let the desk do the sums</h2>
        <p>The Blueprint compares all three routes on your numbers, adds fees and running costs, and prints a plan with every date on it. Its other guides cover the work that follows, from the first 20 people to the count that decides.</p>
        <div className="bp-go">
          <Link href="/offers/blueprint#try" className="cta">Try the first sum</Link>
          <Link href="/offers/blueprint" className="cta-secondary">See the Blueprint</Link>
        </div>
      </div>
    </article>
  )
}
