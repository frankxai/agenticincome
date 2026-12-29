/** The visitor's own test of one income stream, added to the copied or downloaded plan. */
export const EVIDENCE = [
  { id: 'guess', label: 'Nothing yet, it is my guess', next: 'Talk to five people who fit before you build anything.' },
  { id: 'said', label: 'People told me they have the problem', next: 'Name a price and ask one of them for a date to start.' },
  { id: 'committed', label: 'Someone agreed to a price or a date', next: 'Do the smallest version for that person and take the payment.' },
  { id: 'paid', label: 'Someone paid', next: 'Deliver it, write down the hours, and ask the next person.' },
  { id: 'repeated', label: 'Someone paid again or sent another buyer', next: 'Raise the price or the number of customers, one at a time.' },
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
  ].join('\n\n') + '\n'
}
