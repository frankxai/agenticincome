/** The visitor's own test of one income stream, added to the copied or downloaded plan. */
export const EVIDENCE = [
  { id: 'guess', label: 'Nothing yet, it is my guess', next: 'Talk to five people who fit before you build anything.' },
  { id: 'said', label: 'People told me they have the problem', next: 'Name a price and ask one of them for a date to start.' },
  { id: 'committed', label: 'Someone agreed to a price or a date', next: 'Write down the smallest version, how you both will check it, and how they pay.' },
  { id: 'paid', label: 'Someone paid', next: 'Deliver it, write down the hours, and ask the next person.' },
  { id: 'repeated', label: 'Someone paid again or sent another buyer', next: 'Check what you keep and how well it went before you raise the price or add customers.' },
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

/** What to do on days two to five, by the evidence the visitor already has. */
const ACTIONS: Record<EvidenceId, readonly Action[]> = {
  guess: [
    { title: 'Find five relevant people and ask about the last time the problem occurred.', receipt: 'Five dated conversations or public, attributable problem observations.' },
    { title: 'Describe a narrow result and ask whether they would buy it at a stated price.', receipt: 'A yes, a no or the reason they hesitate. Interest is not a purchase.' },
  ],
  said: [
    { title: 'Write the problem in the buyer’s own words and check it with them.', receipt: 'Two independent observations of the same problem.' },
    { title: 'Show one concrete sample, propose a price and ask for a decision date.', receipt: 'An explicit price response and dated next step.' },
  ],
  committed: [
    { title: 'Agree on what is included, what is not, the date, how you both will check it, and refunds.', receipt: 'The agreement in writing, and a way to pay that you have tested.' },
    { title: 'Deliver the smallest version you agreed on.', receipt: 'Whether they accepted it, your hours and what it cost you.' },
  ],
  paid: [
    { title: 'Finish the delivery. Write down support time, mistakes and whether they accepted it.', receipt: 'What you kept from this sale after its costs.' },
    { title: 'Ask the buyer about their next problem and whether they would recommend the result.', receipt: 'Their answer. Ask before you quote them anywhere.' },
  ],
  repeated: [
    { title: 'Compare your last two deliveries and find what slowed both down.', receipt: 'Hours, cost and result for each one.' },
    { title: 'Change one thing: the price, how people find you, or how you deliver.', receipt: 'The result before and after, checked the same way.' },
  ],
}

/** The free workbook that follows the visitor's own plan in the same file. */
export function validationWorkbookMarkdown(brief: TestBrief): string {
  const actions = ACTIONS[brief.evidence]
  return [
    '## Revenue validation kit',
    'Version 1. Use it with the numbers and the stop rule above. It cannot promise a sale, and it sends nothing to anyone.',
    '### Your next seven days',
    '- [ ] Day 1: Choose one buyer and one problem that keeps coming back. Write down what you know yourself. Leave out what an AI guessed.',
    ...actions.map((action, i) => `- [ ] Days ${i === 0 ? '2–3' : '4–5'}: ${action.title} Keep: ${action.receipt}`),
    '- [ ] Day 6: Replace your guesses with the costs, hours and answers you now have. Mark what you still do not know.',
    '- [ ] Day 7: Apply the one stop rule above. Continue, change one thing, or stop. Keep to your limit.',
    '### Buyer conversation',
    '- When did this problem last happen? What did you do? How long did it take?\n- What is the cost of leaving it unsolved? What have you already tried?\n- Who decides and pays? What would count as an acceptable result?\n- What would make you say no to this offer?\n\nAsk before you record someone or quote them.',
    '### One-page offer',
    '- Buyer, and what makes them look now: ____\n- What they receive, with a sample: ____\n- Result they can check: ____\n- Price, what is included and what is not: ____\n- Delivery date, and how you both check it: ____\n- Support, cancellation and refund: ____\n- Who should not buy it: ____',
    '### Evidence log',
    '| Date | What I saw or heard, and where | Fact, reading or guess | How sure | Number it changes |\n| --- | --- | --- | --- | --- |\n| | | | | |\n| | | | | |\n| | | | | |',
    '### Check what you keep',
    'Kept from each sale = price minus fees, model and tool cost, delivery cost and the refunds you expect. Then take off your hours at your own rate, support and fixed monthly costs. The numbers above leave out tax and refunds, so add them here.',
    'A fictional example: €100 sale − €6 fees − €12 tools − €8 expected refunds = €74. Two hours at €30 leave €14, before fixed costs and tax.',
    '### Before you take money',
    '- [ ] A buyer can say in their own words what they get, and has seen a sample.\n- [ ] Price, contents, support and refund are the same everywhere.\n- [ ] A test delivery passed its check, and you know what happens when one fails.\n- [ ] You have paid, received and refunded your own product once.\n- [ ] Any paid recommendation is dated, checked and disclosed. The test works without one.',
    '### Ask an AI assistant to challenge it',
    'Take names out first. Then paste your offer and evidence log with this request:\n\n> Separate facts from guesses. Name the weakest assumption. Suggest three cheap tests. Give a link and a date for every outside claim, and look for evidence against me.\n\nMessages, spending, publishing and payments stay your decision.',
    '### Decision record',
    '- What the buyer did: ____\n- What I spent, in money and hours: ____\n- Which guess changed: ____\n- My decision, and why: ____\n- Next date: ____',
  ].join('\n\n') + '\n'
}
