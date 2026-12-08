/**
 * /funnel copy, transcribed from docs/funnel/COPY-DECK.md sections 8, 13 and
 * the offer lines in 5. No number here is invented; the deck is the source.
 */

export const CLOCKS = [
  { lead: 'Services', rest: 'close in days and need a signature.' },
  { lead: 'Packs', rest: 'close in weeks and need a manifest.' },
  { lead: 'Partner systems', rest: 'pay in months and need dated sources.' },
  { lead: 'Metered endpoints', rest: 'close in minutes and need a spend cap.' },
  { lead: 'Briefings', rest: 'renew monthly on fresh primary sources.' },
  { lead: 'Templates', rest: 'sell when a demo runs and the archive is clean.' },
] as const

export const AGITATION = [
  'The usual advice is more prompts. Prompt packs are cheap to make and easy to sell, and they leave you with a folder of clever text and no customer path. Nothing in them tells you who pays, what the offer says, what the workflow costs to run, or what happens when the model guesses wrong in front of a buyer.',
  'So you pick a stream by mood. Services feels safe, so you write a proposal with no stopping point and it becomes consulting. Packs look passive, so you ship a bundle with a stale file and the first refund arrives before the first review. Comparisons look like traffic, so you publish twelve pages and check the dashboard for ninety days. None of these are talent failures. They are clock mismatches, and they are predictable.',
] as const

export const CHAPTER_PARTS = [
  {
    title: 'Five-step workflow',
    body: 'From one narrow pain point to a preview link and a handoff note the client can operate.',
  },
  {
    title: 'Architecture table',
    body: 'Input, agent work, human gate, customer output. Four columns, in that order, for every stream.',
  },
  {
    title: 'Labeled economics',
    body: 'Illustrative scenario math with the assumptions attached, never a revenue promise.',
  },
  {
    title: 'Three failure modes',
    body: 'What breaks for this mechanism, named before you spend a month on it.',
  },
  {
    title: 'Four-point approval checklist',
    body: 'The part a person owns, printed instead of implied.',
  },
] as const

export const SCARCITY = [
  'The product is limited by the build. This playbook is proposed and not shipped, and the site says so on every page. The founding cohort is the list that forms before the first edition lands, and founding buyers are first in line for the written review of their stream score and first offer draft. The list opens at /start; joining it is separate from the preview order and costs nothing.',
  'Capacity is limited at the top of the ladder. The implementation sprint is capped at two a month, and that number comes from my calendar, not from a marketing plan.',
] as const

export const OBJECTIONS: readonly (readonly [string, string])[] = [
  [
    '$47 feels high for a document.',
    'It is a book, not a document: six chapters, thirty workflow steps, twenty-four gate checks, and the arithmetic behind each stream. When checkout opens, the merchant refunds it within 30 days if it does not change how you choose.',
  ],
  [
    'I am not technical.',
    'Then streams one, two, three and five are your range. Streams four and six assume you can read a schema or ship a site. The book says which is which, and it does not pretend the technical streams are for everyone.',
  ],
  [
    'AI content is slop.',
    'Most of it is, because nobody checked it. Every chapter ends with a gate list and a claims audit for that reason. The product is the checking, not the generation.',
  ],
  [
    'I do not have time for this.',
    'The book is short by design. The first decision takes one sitting, and the sprint plans are sized to real weeks, not retreats. If you have no hour this month, wait.',
  ],
  [
    'Will this work in my niche?',
    'The six streams are mechanisms, not niches, and the book names the vertical each one suits. If your niche has no buyer with a budget and a search habit, no playbook fixes that. It will tell you early.',
  ],
  [
    'What if I want a refund?',
    'When checkout opens, write one line to the merchant within 30 days and the $47 comes back. No form, no interview. The guarantee covers the price, not your hours or any revenue result.',
  ],
  [
    'I already bought a course like this.',
    'Then check whether it named the human gate for each stream. Most stop at prompts and leave you to discover the money rules during a live launch. This one starts there and stays there.',
  ],
  ["Aren't these just prompts?", 'No. Each chapter is a mechanism: who pays, what the deliverable is, what it costs to run, what fails, and what a person must approve. Prompts are the smallest part and the easiest to replace.'],
  [
    'Why pay when the MIT skills are free?',
    'The open pack gives you schemas and a quote desk to inspect. The playbook gives you the commercial reasoning across all six streams, including the failure modes. Use both. Start free and see whether you want the map.',
  ],
  [
    'Is it built yet?',
    'Not yet. It is a proposed build and the site says so above the button. The preview records your choices in this browser only. The founding-cohort list opens at /start when the first edition is dated.',
  ],
  [
    'What if I pick the wrong stream?',
    'The selection section is built for exactly that, and the workbook adds weights. If you still pick wrong, the failure is a wasted sprint, not a lost year, and the other five chapters are already paid for.',
  ],
  [
    'Do I need a specific tool?',
    'No. The workflows assume a general agent setup and name the tool categories rather than brands. Stream four is the exception, because metered endpoints need a real HTTP surface and a schema you can test.',
  ],
]
