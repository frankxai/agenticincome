/** The visitor's own test of one income stream, added to the copied or downloaded plan. */
export const EVIDENCE = [
  { id: 'guess', label: 'Nothing yet, it is my guess', next: 'Talk to five people who fit before you build anything.' },
  { id: 'said', label: 'People told me they have the problem', next: 'Name a price and ask one of them for a date to start.' },
  { id: 'committed', label: 'Someone agreed to a price or a date', next: 'Confirm the smallest deliverable, acceptance criteria and an approved payment route before accepting an order.' },
  { id: 'paid', label: 'Someone paid', next: 'Deliver it, write down the hours, and ask the next person.' },
  { id: 'repeated', label: 'Someone paid again or sent another buyer', next: 'Check the margin and delivery quality before changing the price or adding customers.' },
] as const
export type EvidenceId = (typeof EVIDENCE)[number]['id']

export type TestBrief = { buyer: string; problem: string; evidence: EvidenceId; money: string; hours: string; decideBy: string; stop: string }

export const BRIEF_TEXT_LIMIT = 300
export const emptyBrief: TestBrief = { buyer: '', problem: '', evidence: 'guess', money: '', hours: '', decideBy: '', stop: '' }

export const line = (value: string) => value.replace(/\s+/g, ' ').trim().slice(0, BRIEF_TEXT_LIMIT)
const orMissing = (value: string) => line(value) || 'not written yet'

export const evidenceNext = (id: EvidenceId) => EVIDENCE.find((item) => item.id === id)!.next

/** A field left empty is printed as missing, so nobody mistakes a half-made plan for a finished one. */
export function testBriefMarkdown(brief: TestBrief): string {
  return [
    '## My test',
    [
      `- Buyer: ${orMissing(brief.buyer)}`,
      `- Problem: ${orMissing(brief.problem)}`,
      `- Evidence so far: ${EVIDENCE.find((item) => item.id === brief.evidence)!.label}`,
      `- Next step for that evidence: ${evidenceNext(brief.evidence)}`,
      `- Most money I will spend: ${orMissing(brief.money)}`,
      `- Most hours I will spend: ${orMissing(brief.hours)}`,
      `- Decide by: ${orMissing(brief.decideBy)}`,
    ].join('\n'),
  ].join('\n\n') + '\n\n' + validationWorkbookMarkdown(brief)
}

type Action = { title: string; receipt: string }

/** A bounded, evidence-led validation sprint. Inspired by the sales-stage sequence in PR #256.
 * The visitor decides the budget above; no outreach, purchases or publishing happen from this file. */
const ACTIONS: Record<EvidenceId, readonly Action[]> = {
  guess: [
    { title: 'Find five relevant people and ask about the last time the problem occurred.', receipt: 'Five dated conversations or public, attributable problem observations.' },
    { title: 'Describe a narrow result and ask whether they would buy it at a stated price.', receipt: 'Explicit yes, no or reason for hesitation; an expression of interest is not a purchase.' },
  ],
  said: [
    { title: 'Summarize the repeated problem in the buyer’s own words and confirm it with them.', receipt: 'Two independent observations of the same problem.' },
    { title: 'Show one concrete sample, propose a price and ask for a decision date.', receipt: 'An explicit price response and dated next step.' },
  ],
  committed: [
    { title: 'Agree on scope, delivery date, exclusions, acceptance criteria and refund terms.', receipt: 'Written agreement and a payment route approved by the operator.' },
    { title: 'Deliver the smallest accepted version, only after the agreed terms are met.', receipt: 'Acceptance result, actual hours and variable cost.' },
  ],
  paid: [
    { title: 'Complete delivery and record support time, failures and acceptance.', receipt: 'Delivery receipt and actual contribution per purchase.' },
    { title: 'Ask the buyer about their next problem and whether they would recommend the result.', receipt: 'Permissioned feedback; do not turn it into a testimonial without consent.' },
  ],
  repeated: [
    { title: 'Compare the last two deliveries and identify the biggest repeated bottleneck.', receipt: 'Actual hours, quality, cost and retention evidence for each.' },
    { title: 'Test one change to price, acquisition or delivery before increasing volume.', receipt: 'A before/after comparison with the same quality acceptance criteria.' },
  ],
}

/** The actual free product: a reusable workbook appended to the personalized plan. */
export function validationWorkbookMarkdown(brief: TestBrief): string {
  const actions = ACTIONS[brief.evidence]
  return [
    '### Revenue validation kit · v1',
    'Use this workbook with the assumptions and stop rule above. Keep the notes locally; review your own evidence before committing money or accepting an order. This educational tool does not run your business, guarantee sales or send messages.',
    '### Your next seven days',
    '- [ ] Day 1: Choose one buyer and one painful recurring task. Record what you already know, not what an AI guessed.',
    ...actions.map((action, i) => `- [ ] Days ${i === 0 ? '2–3' : '4–5'}: ${action.title} Evidence to keep: ${action.receipt}`),
    '- [ ] Day 6: Replace assumptions with measured costs, time and buyer responses. Mark unknowns explicitly.',
    '- [ ] Day 7: Apply the one stop rule above. Decide: continue, change one assumption, or stop. Do not spend beyond your declared limit.',
    '### Buyer conversation',
    '- When did this problem last happen? What did you do? How long did it take?\n- What is the cost of leaving it unsolved? What have you already tried?\n- Who decides and pays? What would count as an acceptable result?\n- What would make you reject this offer? Ask permission before recording or using quotes.',
    '### One-page offer',
    '- Buyer and buying trigger: ____\n- Deliverable and sample: ____\n- Outcome that can be inspected: ____\n- Price, included work and exclusions: ____\n- Delivery date and acceptance test: ____\n- Support limit, cancellation and refund terms: ____\n- What would make this offer unsuitable: ____',
    '### Evidence log',
    '| Date | Observation or source | Fact / inference / hypothesis | Confidence | Assumption to revise |\n| --- | --- | --- | --- | --- |\n| | | | | |\n| | | | | |\n| | | | | |',
    '### Verify the economics',
    'Contribution per sale = price minus payment/platform fees, variable model/tool cost, fulfillment and expected refund cost. Track labor separately and value it at your own rate. Include support and fixed monthly costs. The calculator above excludes taxes, refunds and some operating costs; reconcile these before making a decision.',
    'Illustrative arithmetic only: €100 sale − €6 fees − €12 tools − €8 expected refunds = €74 cash contribution before labor and fixed costs. At two hours of work valued at €30/hour, €14 remains before fixed costs and tax. This is a fictional example, not a result or provider fee quote.',
    '### Buyer acceptance checklist',
    '- [ ] The customer can describe the offer and inspect a representative sample.\n- [ ] Price, scope, delivery, support and refund terms match the offer.\n- [ ] A test delivery meets its written acceptance criteria, including a failure/recovery case.\n- [ ] A real payment, receipt and private delivery are separately verified before a paid launch.\n- [ ] Partner recommendations are relevant, dated, verified and disclosed; no partner is required to complete the test.',
    '### Use an AI research team',
    'Give your chosen AI assistant the offer and anonymized evidence log. Ask it to distinguish facts from hypotheses, identify the weakest assumption, propose three low-cost tests, and return source URLs, dates and counterevidence where available.\n\nRequire human approval for outreach, spending, publishing and payment activation. Then update the workbook yourself.',
    '### Decision record',
    '- What changed in my assumptions? ____\n- What did the buyer actually do? ____\n- Actual spend, hours and delivery quality: ____\n- Decision and evidence: ____\n- Next review date: ____',
  ].join('\n\n') + '\n'
}
