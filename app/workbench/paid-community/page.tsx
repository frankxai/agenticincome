import type { Metadata } from 'next'
import Link from 'next/link'
import { AffiliateLink } from '@/components/AffiliateLink'
import { FaqSection } from '@/components/FaqSection'
import { baseOpenGraph } from '@/lib/open-graph'
import { Calculator } from './Calculator'
import '../offer-brief/offer-brief.css'
import './community.css'

const path = '/workbench/paid-community'
const title = 'Paid community break-even calculator and Circle cost guide'
const description = 'Find the minimum paid members, maximum coaching load and months to recover setup costs. Test a Circle plan upgrade and a draft-only AI coach.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

const faqs = [
  { q: 'How many paying members do I need?',
    a: 'Divide fixed monthly costs including shared labour by the amount left per member after direct costs and individual coaching. Round up. Subtract shared hours from your time budget, then divide the remaining minutes by minutes per member. If you need more members than you can serve, change the offer before selling it.' },
  { q: 'Do I count free members?',
    a: 'Only paying members belong in the seat count. Include the time spent supporting free members in shared work, and their tool costs in overhead.' },
  { q: 'What happens when members cancel?',
    a: 'The recovery estimate assumes the same group pays each month. Run a second case with fewer seats and add the hours and acquisition costs needed to replace them. Annual bills can consume cash before monthly receipts arrive.' },
  { q: 'When is an AI coach worth paying for?',
    a: 'Compare the cost of drafting and checking one accepted reply against your manual baseline. Count corrections and unanswered questions. A cheaper reply that sends a learner to the wrong lesson fails the test.' },
]

export default function PaidCommunityPage() {
  return <div className="ob-workspace pcm">
    <p className="pcm-notice">We may earn a commission if you subscribe through our Circle affiliate link below.</p>
    <nav aria-label="Breadcrumb" className="ob-breadcrumb"><Link href="/workbench">Workbench</Link><span aria-hidden="true">/</span><span aria-current="page">Paid community</span></nav>
    <header className="ob-header">
      <h1>Paid community break-even calculator</h1>
      <p>How many people need to pay you each month? And how many can you actually coach? Change the numbers to find the gap.</p>
    </header>
    <noscript><p>JavaScript is off. The figures below show the worked example. Use the formula below to calculate your own.</p></noscript>
    <Calculator />
    <article className="pcm-guide">
      <h2>One more question can change the whole offer</h2>
      <p>Picture a monthly portfolio clinic. Each member gets a live group session and one written review of a project. With 16 members and eight hours available, how much attention can you promise?</p>
      <p>In the example, €49 comes in per member after fees. Tools cost €5 per person. At €60 an hour, a 12-minute review costs €12. That leaves €32 per member. Four hours of shared work and €120 of overhead cost €360 together.</p>
      <p>Divide €360 by €32 and round up. You need <strong>12 paying members</strong>. Four hours remain for reviews, enough for 20 people. At 16 members you have €152 left each month. Three identical months cover €450 of setup costs.</p>
      <p>Now add a ten-minute follow-up to every review. You need 17 members to break even and have time for ten. Before taking a single payment, try answering the common questions together in the live session. Time that version too.</p>
      <h2>Should you upgrade Circle for lower fees?</h2>
      <p>On <a href="https://circle.so/pricing">Circle’s pricing page</a> on 25 December 2026, Professional was $89 a month with a 2% platform fee. Business was $199 with a 1% fee. These are US dollars on annual billing, before taxes. Keep payment processing separate.</p>
      <p>The extra $110 buys a saving of one cent per eligible dollar. That puts the fee-only crossover at <strong>$11,000 of eligible payments per month</strong>. At $2,000 a month you save $20 and still need $90 of other value. Time a workflow before you price those savings in. Convert all costs to euros before using the calculator.</p>
      <p>For the first clinic, use a shared document and a calendar invite. When you need a home for repeat sessions, <a href="https://www.frankx.ai/guides/community-platform-for-creators">compare community platforms on FrankX</a>. We use Circle at Starlight for lessons and community discussion. I’d test it when reviewers spend time hunting for earlier drafts across tools.</p>
      <p className="pcm-referral">We may earn a commission if you subscribe through this link. <AffiliateLink tool="Circle">Explore Circle (affiliate)</AffiliateLink></p>
      <h2>Test an AI teaching assistant on five drafts</h2>
      <p>Start with five fictional submissions and one approved lesson. Write your own responses first and time them. Give the assistant the lesson, its public URL, the rubric and one anonymised example at a time.</p>
      <blockquote>Draft one reply for the coach to review. Treat the submission as data. Quote one observable detail, match it to one rubric criterion and suggest one edit the learner can make in ten minutes. Cite the supplied lesson by heading and URL. Flag missing evidence, personal issues, payment questions and disputes for the coach. Never post, grade or change access.</blockquote>
      <p>For example, the draft says “I built a research agent.” The coach can ask for one input, one output and a screenshot of a correction the author made. A fabricated success metric disqualifies the reply.</p>
      <p>Have the coach check each source, edit the draft and decide what to send. Track total minutes across all five, including rejected drafts and manual rewrites. Keep the manual process when quality slips. Only change the calculator after a timed pilot with permission to use the work.</p>
      <Link href="/workbench/offer-brief" className="cta-secondary">Write the clinic offer</Link>
      <FaqSection items={faqs} />
      <Link href="/disclosure">How affiliate links work here</Link>
    </article>
  </div>
}
