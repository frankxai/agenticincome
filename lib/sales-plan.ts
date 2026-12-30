/**
 * Fixed rules that turn three answers into a one-week sales plan. Pure: no IO,
 * no env, no randomness, so the page, a shared link and the tests agree.
 */

export const SELLING = [
  { id: 'service', label: 'A service', detail: 'Work you do for a client.' },
  { id: 'product', label: 'A digital product', detail: 'Files, a template, a guide or software.' },
  { id: 'community', label: 'A community or course', detail: 'People pay to learn with you.' },
  { id: 'undecided', label: 'I have not decided yet', detail: 'You have a skill and no offer.' },
] as const

export const BLOCKED = [
  { id: 'seen', label: 'Too few people see it', detail: 'Hardly anyone knows the offer exists.' },
  { id: 'asked', label: 'People look, then leave', detail: 'They visit and never ask or buy.' },
  { id: 'paid', label: 'People ask, then go quiet', detail: 'You get questions and few payments.' },
  { id: 'back', label: 'People buy once and stop', detail: 'Every month starts from zero.' },
] as const

export const HOURS = [
  { id: '2', label: '2 hours', detail: 'One evening.' },
  { id: '5', label: '5 hours', detail: 'An hour each weekday.' },
  { id: '10', label: '10 hours', detail: 'Two hours each weekday.' },
] as const

/** The buyer's path, in order. A plan names the first point that is blocked. */
export const PATH = [
  { id: 'offer', label: 'Offer' },
  { id: 'seen', label: 'Seen' },
  { id: 'asked', label: 'Asked' },
  { id: 'paid', label: 'Paid' },
  { id: 'back', label: 'Back' },
] as const

export type Selling = (typeof SELLING)[number]['id']
export type Blocked = (typeof BLOCKED)[number]['id']
export type Hours = (typeof HOURS)[number]['id']
export type Point = (typeof PATH)[number]['id']
export type Answers = { selling?: Selling; blocked?: Blocked; hours?: Hours }

type Step = { title: string; detail: string; minutes: number }
type Tool = { href: string; label: string; what: string }
type Pick = { slug: string; why: string }
/** `step` is the step the tool helps with. The plan leaves the tool out when that step does not fit this week. */
type Partner = { tool: string; use: string; alternative: string; alternativeHref?: string; step?: number }

export type SalesPlan = {
  point: Point
  headline: string
  why: string
  now: Step[]
  later: Step[]
  minutes: number
  check: string
  tool: Tool
  offer: Pick
  partner: Partner | null
}

const NAMES: Record<Exclude<Selling, 'undecided'>, string> = {
  service: 'your service', product: 'your product', community: 'your community',
}

const TOOLS = {
  brief: { href: '/workbench/offer-brief', label: 'Build the offer brief', what: 'Turns one buyer message into a priced deliverable and shows what each sale leaves you.' },
  starter: { href: '/delivery/starter-kit', label: 'Open the Starter Kit', what: 'An outline for the comparison or how-to page your buyer is searching for.' },
  review: { href: '/workbench/site-review', label: 'Get your page reviewed', what: 'Checks one page and returns the three fixes that matter most.' },
  community: { href: '/workbench/paid-community', label: 'Check the break-even', what: 'Works out how many members you need and how many you can look after.' },
} satisfies Record<string, Tool>

type Rule = {
  headline: string
  why: string
  steps: (selling: Selling) => Step[]
  check: string
  tool: (selling: Selling) => Tool
  offer: Pick
  partner: (selling: Selling) => Partner | null
}

const bySelling = (selling: Selling, copy: Record<Exclude<Selling, 'undecided'>, string>) =>
  copy[selling === 'undecided' ? 'service' : selling]

const CIRCLE: Partner = {
  tool: 'Circle',
  use: 'Keeps lessons, sessions and member questions in one place once people have paid.',
  alternative: 'A shared document and a calendar invite are enough for a first group.',
}

export const RULES: Record<Point, Rule> = {
  offer: {
    headline: 'Write one offer a buyer can accept or refuse.',
    why: 'A page or an advert has nothing to sell until there is a deliverable and a price. A clear refusal also tells you more than another week of planning.',
    steps: () => [
      { title: 'Copy three requests people already sent you', detail: 'Keep their words, the date and who asked.', minutes: 30 },
      { title: 'Turn one request into a deliverable with a price', detail: 'One buyer, one result, one delivery date.', minutes: 60 },
      { title: 'Send it to the person who asked', detail: 'Ask whether they would buy it at this price this month.', minutes: 30 },
      { title: 'Send the same offer to four more people', detail: 'Change nothing between sends, so you can compare the answers.', minutes: 60 },
      { title: 'Write the refund rule and the delivery steps', detail: 'You will need both before the first payment.', minutes: 90 },
    ],
    check: 'Clear answers received, yes or no. Aim for five.',
    tool: () => TOOLS.brief,
    offer: { slug: 'blueprint', why: 'A workspace with an offer template, delivery checklist and a rule for when to stop.' },
    partner: () => null,
  },
  seen: {
    headline: 'Put the offer in front of twenty people by name.',
    why: 'With only a few visitors you cannot tell whether the page works. Direct messages get you answers this week.',
    steps: (selling) => [
      { title: 'List twenty people who have this problem', detail: 'Use names: past clients, people who commented, people who asked in a group.', minutes: 45 },
      { title: 'Write to the first ten, one at a time', detail: 'Say what you saw them struggle with, what you made and what it costs.', minutes: 75 },
      { title: `Record ${bySelling(selling, NAMES)} in use`, detail: 'Keep it under two minutes and show the result in the first ten seconds.', minutes: 120 },
      { title: 'Write to the other ten', detail: 'Use what the first replies taught you.', minutes: 60 },
      { title: 'Answer one buying question in public', detail: 'Publish the comparison or how-to your buyer is searching for, dated and tested.', minutes: 180 },
    ],
    check: 'Replies for every ten messages sent.',
    tool: () => TOOLS.starter,
    offer: { slug: 'blueprint', why: 'Includes the comparison page template and a scoring sheet for tools you have tested.' },
    partner: (selling) => selling === 'product'
      ? {
          tool: 'Higgsfield',
          use: 'Makes a short product clip when there is nothing to film.',
          step: 3,
          alternative: 'OBS Studio records your screen for free.',
          alternativeHref: 'https://obsproject.com',
        }
      : {
          tool: 'ElevenLabs',
          use: 'Reads your script aloud when you do not want to record your own voice.',
          step: 3,
          alternative: 'Your phone’s voice recorder is free and sounds like you.',
        },
  },
  asked: {
    headline: 'Let the first screen answer what a buyer asks.',
    why: 'Visitors decide from what they can see. The offer, the buyer, the price and one button need to be there before they scroll.',
    steps: (selling) => [
      { title: 'Watch one person read the page aloud', detail: 'Ask what is sold, who it is for and what it costs. Write down where they stop.', minutes: 30 },
      { title: 'Rewrite the first screen', detail: 'State what it is, who it is for and the price, then show one button.', minutes: 60 },
      {
        title: 'Show the thing itself',
        detail: bySelling(selling, {
          service: 'Add one finished example, used with permission, or a sample you made yourself.',
          product: 'List the files by name and open one of them on the page.',
          community: 'Open one lesson or one recorded session without a sign-up.',
        }),
        minutes: 90,
      },
      { title: 'Answer price, fit and refunds beside the button', detail: 'Those are the three things people leave to think about.', minutes: 60 },
      { title: 'Remove every competing button', detail: 'Move the other links to the footer.', minutes: 45 },
    ],
    check: 'Visitors who press the main button, out of every hundred.',
    tool: () => TOOLS.review,
    offer: { slug: 'claims-guard-pack', why: 'Checks the rewritten page for claims you cannot support before it goes live.' },
    partner: () => null,
  },
  paid: {
    headline: 'Offer a smaller first purchase with a date on it.',
    why: 'These people already have the problem and already found you. Ask what stopped them before you look for anyone new.',
    steps: (selling) => [
      { title: 'Write to everyone who went quiet in the last 30 days', detail: 'Ask whether it is still a problem and what held them back.', minutes: 45 },
      { title: 'Sort the answers', detail: 'Use price, timing, trust and fit. Work on the one that comes up most.', minutes: 30 },
      { title: 'Send each open enquiry a price and a start date', detail: 'Put both in the first reply from now on.', minutes: 45 },
      {
        title: 'Create a smaller first purchase',
        detail: bySelling(selling, {
          service: 'One fixed-price piece of work with a written finish line.',
          product: 'One part of the product at its own price, usable without the rest.',
          community: 'One paid session before the monthly plan.',
        }),
        minutes: 90,
      },
      { title: 'Save the reply that worked', detail: 'Keep the price, the date and the refund rule in it.', minutes: 45 },
    ],
    check: 'Payments for every ten enquiries.',
    tool: (selling) => (selling === 'community' ? TOOLS.community : TOOLS.brief),
    offer: { slug: 'implementation-sprint', why: 'We build the offer page and customer path with you, in your own repository.' },
    partner: () => null,
  },
  back: {
    headline: 'Sell the next step to people who already paid.',
    why: 'Past buyers know what your work is like. Find out what they need next before you spend another month looking for strangers.',
    steps: () => [
      { title: 'Talk to three past buyers', detail: 'Ask what they did next and what they still do by hand.', minutes: 75 },
      { title: 'Write down the next thing they need', detail: 'It should start where the first purchase ended.', minutes: 45 },
      { title: 'Offer it to those three first', detail: 'Use the real price and a delivery date.', minutes: 30 },
      { title: 'Count your hours before you promise anything monthly', detail: 'Include every reply, review and call.', minutes: 45 },
      { title: 'Schedule one check-in for day 30', detail: 'Write it yourself and make it useful without a sale.', minutes: 45 },
    ],
    check: 'Past buyers who buy again within 60 days.',
    tool: () => TOOLS.community,
    offer: { slug: 'abos-pack-bundle', why: 'Adds a Monday plan and a Friday review, so follow-ups get a fixed place in your week.' },
    partner: (selling) => (selling === 'community' ? CIRCLE : null),
  },
}

const find = <T extends { id: string }>(list: readonly T[], id: string | undefined) => list.find((item) => item.id === id)

/** Reads "#service.asked.5". Stops at the first part it does not recognise. */
export function answersFromHash(hash: string): Answers {
  const [first, ...rest] = hash.replace(/^#/, '').split('.')
  const selling = find(SELLING, first)?.id
  if (!selling) return {}
  // Without an offer there is nothing to see, ask about or buy yet.
  const blocked = selling === 'undecided' ? undefined : find(BLOCKED, rest.shift())?.id
  if (selling !== 'undecided' && !blocked) return { selling }
  return { selling, blocked, hours: find(HOURS, rest[0])?.id }
}

export function hashFromAnswers({ selling, blocked, hours }: Answers): string {
  return '#' + [selling, blocked, hours].filter(Boolean).join('.')
}

export function buildSalesPlan({ selling, blocked, hours }: Answers): SalesPlan | null {
  if (!selling || !hours) return null
  const point: Point | undefined = selling === 'undecided' ? 'offer' : blocked
  if (!point) return null

  const rule = RULES[point]
  const steps = rule.steps(selling)
  const budget = Number(hours) * 60
  let minutes = 0
  let count = 0
  while (count < steps.length && minutes + steps[count].minutes <= budget) minutes += steps[count++].minutes

  const partner = rule.partner(selling)
  return {
    point, headline: rule.headline, why: rule.why,
    now: steps.slice(0, count), later: steps.slice(count), minutes,
    check: rule.check, tool: rule.tool(selling), offer: rule.offer,
    partner: partner && (partner.step ?? 0) <= count ? partner : null,
  }
}

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')
}

export function salesPlanMarkdown(plan: SalesPlan, link: string): string {
  const line = (step: Step) => `- [ ] ${step.title} (${duration(step.minutes)}). ${step.detail}`
  return [
    `# ${plan.headline}`, '', plan.why, '',
    `## This week, ${duration(plan.minutes)}`, '', ...plan.now.map(line), '',
    ...(plan.later.length ? ['## Next', '', ...plan.later.map(line), ''] : []),
    `Check this number: ${plan.check}`, '', `Plan: ${link}`,
  ].join('\n')
}
