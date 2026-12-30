/**
 * What the /offers page shows beside each kit. These are copied from real files and real runs, never
 * written for the page. tests/offers-index.test.mjs compares the first two with their files here.
 */

/** public/downloads/agentic-income-starter-kit.md, the five timed steps. */
export const STARTER_STEPS = [
  ['00-05', 'Pick a tool type you know'],
  ['05-12', 'Write the question people ask'],
  ['12-20', 'Draft the comparison'],
  ['20-25', 'Check which tools pay you'],
  ['25-30', 'Offer readers a reason to sign up'],
] as const

/** products/blueprint/previews/partners--partners.csv.preview, both sample rows. */
export const PARTNER_RECORDS = [
  {
    tool: 'Higgsfield',
    terms: '10% to 25% of eligible subscription payments, set by lifetime referred revenue (starts at 10%; 25% needs US$100,000 or more)',
    alternative: 'ComfyUI (GPL-3.0) running Wan 2.2 (Apache-2.0) locally; needs your own GPU.',
    checked: '2026-12-30',
  },
  {
    tool: 'Systeme.io',
    terms: '60% for as long as the customer stays',
    alternative: 'Ghost (MIT), self-hosted. You still pay for hosting.',
    checked: '2026-12-30',
  },
] as const

/**
 * Run on 2026-12-29 in frankxai/agentic-business-os at ba404c3, packs/claims-guard-pack:
 *   node scripts/claims-guard.mjs fixtures/failing-launch-page.md
 * It reported 16 findings. The page shows lines 4, 5 and 6 of that test file and five of the findings.
 */
export const CLAIM_CHECK = {
  total: 16,
  draft: [
    ['This '], ['clinically proven', 1], [' system guarantees '], ['guaranteed returns', 2], [' with a '], ['47% boost', 3], [' in output. Even better, it is '],
    ['100% sustainable', 4], [' and achieves a 312% increase in team velocity. Let\'s dive into the details: TBD [INSERT_PRICE] - '],
    ['only 3 spots left', 5], [' before tonight.'],
  ] as [text: string, finding?: number][],
  findings: ['Medical claim', 'Promise of returns', 'Number with no source', 'Green claim with no proof', 'False urgency'],
} as const

/**
 * Run on 2026-12-29 in frankxai/vibe-os at dcc76c9:
 *   python vibe-prompt-generator.py --state deep_focus
 */
export const MUSIC_PROMPT = {
  command: 'python vibe-prompt-generator.py --state deep_focus',
  prompt: 'minimal, 90 BPM, G Major, soft piano, nature sounds, minimal percussion, warm and comforting, gently flowing, no vocals, complex drums',
  tempo: '90 BPM',
  key: 'G Major',
} as const

/** products/abos-pack-bundle/PRODUCT.md, "Four Skill Packs Included". */
export const BUNDLE_PACKS = [
  ['Claims Guard', 'Checks your copy before you publish'],
  ['Business Intelligence', 'Keeps decisions, offers and tool costs in one place'],
  ['Design Contract', 'Writes down how your pages should look'],
  ['Weekly Rhythm', 'Plans Monday and reviews Friday'],
] as const
