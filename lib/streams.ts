/**
 * Six ways to earn with AI agents, compared on one person's hours and reach.
 * Pure arithmetic over assumptions the visitor can edit. It describes a steady
 * month under those assumptions. It never estimates what someone will earn.
 */

export const STREAM_IDS = ['setup', 'operate', 'kit', 'community', 'tool', 'comparisons'] as const
export type StreamId = (typeof STREAM_IDS)[number]

export const ASSUMPTION_FIELDS = [
  { key: 'price', label: 'Price', unit: '€', min: 0, max: 100000, step: 1 },
  { key: 'feePercent', label: 'Payment and platform fee', unit: '%', min: 0, max: 100, step: 0.5 },
  { key: 'unitCost', label: 'Model, tool and other cost each', unit: '€', min: 0, max: 100000, step: 1 },
  { key: 'sellHours', label: 'Hours to win one customer', unit: 'h', min: 0, max: 200, step: 0.1 },
  { key: 'serveHours', label: 'Hours to serve one customer', unit: 'h', min: 0, max: 200, step: 0.05 },
  { key: 'upkeepHours', label: 'Fixed upkeep each month', unit: 'h', min: 0, max: 400, step: 1 },
  { key: 'buildHours', label: 'Hours to build before the first sale', unit: 'h', min: 0, max: 2000, step: 1 },
  { key: 'peoplePerSale', label: 'Right people reached for each sale', unit: '', min: 1, max: 100000, step: 1 },
  { key: 'lossPercent', label: 'Customers lost each month', unit: '%', min: 0, max: 100, step: 1 },
] as const

export type AssumptionKey = (typeof ASSUMPTION_FIELDS)[number]['key']
export type Assumptions = Record<AssumptionKey, number>

export type Setup = { hoursPerWeek: number; target: number; reach: number }

export const SETUP_LIMITS = {
  hoursPerWeek: { min: 2, max: 40, step: 1 },
  target: { min: 250, max: 10000, step: 250 },
  reach: { min: 10, max: 10000, step: 1 },
} as const

export const DEFAULT_SETUP: Setup = { hoursPerWeek: 12, target: 2000, reach: 400 }

/** The steps of the reach control. Values from an address snap to the nearest one. */
export const REACH_STEPS = [10, 20, 50, 100, 150, 200, 300, 400, 600, 800, 1000, 1500, 2000, 3000, 5000, 7500, 10000] as const

export type Stage = { name: 'Discover' | 'Validate' | 'Build' | 'Launch' | 'Scale'; text: string; href?: string; link?: string }

export type Stream = {
  id: StreamId
  name: string
  what: string
  /** `once`: each month needs new buyers. `monthly`: customers stay and pay again. */
  cadence: 'once' | 'monthly'
  buyers: [singular: string, plural: string]
  assumptions: Assumptions
  suits: string
  stop: string
  stages: Stage[]
}

export const streams: readonly Stream[] = [
  {
    id: 'setup',
    name: 'Set up an agent for one business',
    what: 'You build one working workflow for a client and hand it over.',
    cadence: 'once',
    buyers: ['project', 'projects'],
    assumptions: { price: 1200, feePercent: 2, unitCost: 40, sellHours: 8, serveHours: 16, upkeepHours: 4, buildHours: 12, peoplePerSale: 20, lossPercent: 0 },
    suits: 'You know one trade well and can get its owners on the phone.',
    stop: 'Ten real conversations and nobody will name a date to start.',
    stages: [
      { name: 'Discover', text: 'Ask five owners which weekly task they would pay to stop doing. Write down their words.' },
      { name: 'Validate', text: 'Turn the best note into a priced offer and ask one owner to book it.', href: '/workbench/offer-brief', link: 'Write the offer brief' },
      { name: 'Build', text: 'Build it on sample data. Let the client approve every message before it leaves.', href: '/build/request-to-quote', link: 'Open a worked example' },
      { name: 'Launch', text: 'Agree what a good result looks like before you start, then hand over with that test.', href: '/blog/pricing-ai-work', link: 'Price the work' },
      { name: 'Scale', text: 'Sell the same setup to the next owner in the same trade. Record the hours each time.' },
    ],
  },
  {
    id: 'operate',
    name: 'Run a workflow every month',
    what: 'Agents do the work, you check it, and the client pays monthly.',
    cadence: 'monthly',
    buyers: ['client', 'clients'],
    assumptions: { price: 450, feePercent: 3, unitCost: 45, sellHours: 12, serveHours: 5, upkeepHours: 6, buildHours: 30, peoplePerSale: 25, lossPercent: 6 },
    suits: 'You already delivered one setup and the client keeps asking for help.',
    stop: 'Checking and fixing takes longer than doing the task by hand for two months running.',
    stages: [
      { name: 'Discover', text: 'List every task your client repeats weekly. Mark the ones with a clear right answer.' },
      { name: 'Validate', text: 'Run one task for two weeks. Count accepted results and minutes of repair.', href: '/workbench/quote-review', link: 'Plan a two-week pilot' },
      { name: 'Build', text: 'Write the check first. The agent may draft. A person sends.', href: '/operate', link: 'See the operating routine' },
      { name: 'Launch', text: 'Sell a fixed scope with a monthly limit and a way to stop.' },
      { name: 'Scale', text: 'Add the next client only when your checking time per client falls.' },
    ],
  },
  {
    id: 'kit',
    name: 'Sell a digital kit',
    what: 'Templates, skills or guides that people download and use alone.',
    cadence: 'once',
    buyers: ['sale', 'sales'],
    assumptions: { price: 59, feePercent: 6, unitCost: 1, sellHours: 0.4, serveHours: 0.2, upkeepHours: 10, buildHours: 50, peoplePerSale: 100, lossPercent: 0 },
    suits: 'People already ask you for the same file, checklist or setup.',
    stop: 'Three hundred of the right people saw the page and fewer than three asked to buy.',
    stages: [
      { name: 'Discover', text: 'Find the file you keep sending to people by hand.' },
      { name: 'Validate', text: 'Show the contents and the price. Ask for a pre-order or a clear yes.', href: '/workbench/offer-brief', link: 'Write the offer brief' },
      { name: 'Build', text: 'Finish the smallest version that one buyer can use without you.' },
      { name: 'Launch', text: 'Buy it yourself, download it and refund it before anyone else pays.', href: '/workbench/site-review', link: 'Review your sales page' },
      { name: 'Scale', text: 'Fix what buyers get stuck on, then build the next kit for the same buyers.' },
    ],
  },
  {
    id: 'community',
    name: 'Run a paid community',
    what: 'Members pay monthly for sessions, reviews and each other.',
    cadence: 'monthly',
    buyers: ['member', 'members'],
    assumptions: { price: 39, feePercent: 8, unitCost: 2, sellHours: 1, serveHours: 0.15, upkeepHours: 16, buildHours: 24, peoplePerSale: 60, lossPercent: 8 },
    suits: 'You like teaching live and a group already turns up when you do.',
    stop: 'Two sessions in a row where fewer than half the members do anything.',
    stages: [
      { name: 'Discover', text: 'Run one free session on a single problem. Count who comes back.' },
      { name: 'Validate', text: 'Ask those people to pay for four weeks with a fixed end.' },
      { name: 'Build', text: 'Work out the member count you need and the number you can look after.', href: '/workbench/paid-community', link: 'Work out the member count' },
      { name: 'Launch', text: 'Open with dates on the calendar and one promise you can keep every month.' },
      { name: 'Scale', text: 'Let members review each other first. Keep your own time for what they miss.' },
    ],
  },
  {
    id: 'tool',
    name: 'Rent out a small software tool',
    what: 'An app, API or MCP server that does one job for a monthly fee.',
    cadence: 'monthly',
    buyers: ['subscriber', 'subscribers'],
    assumptions: { price: 19, feePercent: 7, unitCost: 3, sellHours: 0.5, serveHours: 0.08, upkeepHours: 20, buildHours: 120, peoplePerSale: 80, lossPercent: 6 },
    suits: 'You can fix it on a Sunday and you use the tool yourself.',
    stop: 'Ten people tried it and nobody opened it again in the second week.',
    stages: [
      { name: 'Discover', text: 'Look for a task people run in a spreadsheet every week and complain about.' },
      { name: 'Validate', text: 'Do the job by hand for three people. Charge them.', href: '/workbench/offer-brief', link: 'Write the offer brief' },
      { name: 'Build', text: 'Ship the one job. Leave accounts, teams and settings for later.', href: '/workbench/app-builder-cost', link: 'Compare build costs' },
      { name: 'Launch', text: 'Put a hard limit on model spend per user before the first stranger signs up.' },
      { name: 'Scale', text: 'Raise the price before you add features. Watch who leaves.' },
    ],
  },
  {
    id: 'comparisons',
    name: 'Publish tested comparisons',
    what: 'You test tools, write up the result and earn a commission on some.',
    cadence: 'once',
    buyers: ['commission', 'commissions'],
    assumptions: { price: 20, feePercent: 0, unitCost: 0, sellHours: 0.05, serveHours: 0, upkeepHours: 24, buildHours: 40, peoplePerSale: 60, lossPercent: 0 },
    suits: 'You test tools for work anyway and enjoy writing down what broke.',
    stop: 'Four finished pages and no reader clicks, saves or replies after 30 days.',
    stages: [
      { name: 'Discover', text: 'Pick tools you use every week. You need your own test results.' },
      { name: 'Validate', text: 'Publish one comparison with no paid links. See whether anyone uses it.', href: '/delivery/starter-kit', link: 'Open the free Starter Kit' },
      { name: 'Build', text: 'Set up a dated record of partner terms and a page template.', href: '/offers/blueprint', link: 'See the Blueprint' },
      { name: 'Launch', text: 'State the commission above the first paid link. Name an option that pays you nothing.', href: '/disclosure', link: 'See how we disclose' },
      { name: 'Scale', text: 'Recheck prices and terms on a schedule. Sell your own kit to the same readers.' },
    ],
  },
]

export function validAssumption(key: AssumptionKey, value: number): boolean {
  const field = ASSUMPTION_FIELDS.find((item) => item.key === key)!
  return Number.isFinite(value) && value >= field.min && value <= field.max
}

export function clampSetup(input: Partial<Record<keyof Setup, unknown>>): Setup {
  const read = (key: keyof Setup) => {
    const value = Number(input[key])
    const { min, max, step } = SETUP_LIMITS[key]
    return Number.isFinite(value) && input[key] !== '' && input[key] != null
      ? Math.min(max, Math.max(min, Math.round(value / step) * step))
      : DEFAULT_SETUP[key]
  }
  const reach = read('reach')
  const nearest = REACH_STEPS.reduce((best, step) => Math.abs(step - reach) < Math.abs(best - reach) ? step : best)
  return { hoursPerWeek: read('hoursPerWeek'), target: read('target'), reach: nearest }
}

/** Reads what people type: 1200, 1,200, 1.200, 1.200,50 and 0,5. NaN when it is not a number. */
export function parseAmount(raw: string): number {
  const text = raw.replace(/[\s€%]/g, '')
  if (!/^-?[\d.,]+$/.test(text)) return NaN
  if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(text) && new Set(text.replace(/\d/g, '')).size === 1) return Number(text.replace(/[.,]/g, ''))
  const decimalAt = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','))
  if (decimalAt === -1) return Number(text)
  const whole = text.slice(0, decimalAt)
  const mark = text[decimalAt]
  // Before the decimal mark only the other mark may appear, and only between groups of three.
  if (/[.,]/.test(whole) && (whole.includes(mark) || !/^-?\d{1,3}([.,]\d{3})+$/.test(whole))) return NaN
  return Number(`${whole.replace(/[.,]/g, '')}.${text.slice(decimalAt + 1)}`)
}

export type Edits = Partial<Record<StreamId, Partial<Record<AssumptionKey, string>>>>

/** The visitor's month, open stream and changed assumptions, as the part of the address after #. */
export function writeAddress(setup: Setup, id: StreamId, edits: Edits): string {
  const params = new URLSearchParams({ h: String(setup.hoursPerWeek), t: String(setup.target), r: String(setup.reach), s: id })
  for (const stream of STREAM_IDS) for (const { key } of ASSUMPTION_FIELDS) {
    const raw = edits[stream]?.[key]
    if (raw !== undefined && validAssumption(key, parseAmount(raw))) params.set(`${stream}.${key}`, raw)
  }
  return params.toString()
}

/** Reads an address back. Unknown names and values out of range are ignored. */
export function readAddress(text: string): { setup: Setup; id?: StreamId; edits: Edits } | null {
  const params = new URLSearchParams(text)
  if (!params.size) return null
  const edits: Edits = {}
  for (const stream of STREAM_IDS) for (const { key } of ASSUMPTION_FIELDS) {
    const raw = params.get(`${stream}.${key}`)
    if (raw !== null && raw.length <= 16 && validAssumption(key, parseAmount(raw))) edits[stream] = { ...edits[stream], [key]: raw }
  }
  return {
    setup: clampSetup({ hoursPerWeek: params.get('h'), target: params.get('t'), reach: params.get('r') }),
    id: STREAM_IDS.find((item) => item === params.get('s')),
    edits,
  }
}

/** `slow`: the steady month is possible, and growing to it takes longer than three years or stalls below it. */
export type Verdict = 'fits' | 'slow' | 'time' | 'reach' | 'both' | 'loses'

export type StreamResult = {
  verdict: Verdict
  /** Kept from one sale, or from one customer in one month. */
  contribution: number
  /** Sales needed each month, or customers paying at the same time. */
  customers: number
  newPerMonth: number
  /** Total is rounded up and available is rounded down, so the picture, the figures and the verdict agree. */
  hours: { sell: number; serve: number; upkeep: number; total: number; available: number }
  people: { needed: number; available: number }
  firstSaleWeeks: number
  /** Months of selling until the target month. Null: not within three years, or never. */
  monthsToTarget: number | null
}

const HORIZON_MONTHS = 36
const EPSILON = 1e-9

export function evaluateStream(cadence: Stream['cadence'], a: Assumptions, setup: Setup): StreamResult {
  const available = Math.floor(setup.hoursPerWeek * 52 / 12 + EPSILON)
  const contribution = a.price * (1 - a.feePercent / 100) - a.unitCost
  const firstSaleWeeks = Math.max(1, Math.ceil((a.buildHours + a.sellHours) / setup.hoursPerWeek - EPSILON))

  if (contribution <= 0) {
    return {
      verdict: 'loses', contribution, customers: 0, newPerMonth: 0,
      hours: { sell: 0, serve: 0, upkeep: a.upkeepHours, total: Math.ceil(a.upkeepHours), available },
      people: { needed: 0, available: setup.reach }, firstSaleWeeks, monthsToTarget: null,
    }
  }

  const customers = Math.ceil(setup.target / contribution - EPSILON)
  const loss = cadence === 'monthly' ? a.lossPercent / 100 : 1
  const newPerMonth = customers * loss
  const sell = newPerMonth * a.sellHours
  const serve = customers * a.serveHours
  const total = Math.ceil(sell + serve + a.upkeepHours - EPSILON)
  const needed = Math.ceil(newPerMonth * a.peoplePerSale - EPSILON)
  const shortOnTime = total > available
  const shortOnReach = needed > setup.reach
  const months = shortOnTime || shortOnReach ? null : cadence === 'once' ? 1 : monthsToTarget(a, setup, customers, available)
  const verdict: Verdict = shortOnTime ? (shortOnReach ? 'both' : 'time') : shortOnReach ? 'reach' : months === null ? 'slow' : 'fits'

  return {
    verdict, contribution, customers, newPerMonth,
    hours: { sell, serve, upkeep: a.upkeepHours, total, available },
    people: { needed, available: setup.reach },
    firstSaleWeeks,
    monthsToTarget: months,
  }
}

/** Monthly customers only: adds what time and reach allow, loses the usual share, repeats. */
function monthsToTarget(a: Assumptions, setup: Setup, customers: number, available: number): number | null {
  const byReach = setup.reach / a.peoplePerSale
  let active = 0
  for (let month = 1; month <= HORIZON_MONTHS; month += 1) {
    const kept = active * (1 - a.lossPercent / 100)
    const free = available - a.upkeepHours - kept * a.serveHours
    // A new customer costs selling time and then serving time in the same month.
    const perCustomer = a.sellHours + a.serveHours
    const byTime = perCustomer > 0 ? Math.max(0, free) / perCustomer : Infinity
    active = kept + Math.min(byReach, byTime)
    if (active >= customers - EPSILON) return month
  }
  return null
}

const COUNT_WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
export const fitSentence = (fitting: number) => fitting === 6 ? 'All six can reach your target' : `${COUNT_WORDS[fitting]} of the six can reach your target`

export const VERDICT_LABEL: Record<Verdict, string> = {
  fits: 'Fits',
  slow: 'Over three years away',
  time: 'Short on time',
  reach: 'Short on reach',
  both: 'Short on time and reach',
  loses: 'Loses money on each sale',
}

/** The label with the wait in it: a monthly stream that fits still has to grow to the target. */
export function verdictText(r: StreamResult): string {
  if (r.verdict !== 'fits') return VERDICT_LABEL[r.verdict]
  if (r.monthsToTarget !== null && r.monthsToTarget > 1) return `Fits from month ${r.monthsToTarget}`
  return r.hours.total === r.hours.available ? 'Fits, no spare hours' : 'Fits'
}

/** How far a stream runs past the visitor's hours or reach, whichever is worse. 1 or less fits. */
export const strain = (r: StreamResult) =>
  r.verdict === 'loses' ? Infinity : Math.max(r.hours.total / Math.max(1, r.hours.available), r.people.needed / Math.max(1, r.people.available))

/**
 * What would make a stream fit, tried at the far end of each control before it is suggested.
 * One change if one is enough, otherwise two. Null: not even all three.
 */
export function whatWouldFit(stream: Stream, a: Assumptions, setup: Setup): string | null {
  const changes: [string, Partial<Setup>][] = [
    ['add hours', { hoursPerWeek: SETUP_LIMITS.hoursPerWeek.max }],
    ['reach more people', { reach: SETUP_LIMITS.reach.max }],
    ['lower the target', { target: SETUP_LIMITS.target.min }],
  ]
  const fits = (patch: Partial<Setup>) => evaluateStream(stream.cadence, a, { ...setup, ...patch }).verdict === 'fits'
  const sentence = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}.`
  const single = changes.filter(([, patch]) => fits(patch)).map(([text]) => text)
  if (single.length) return sentence(single.length > 1 ? `${single.slice(0, -1).join(', ')} or ${single.at(-1)}` : single[0])
  for (let i = 0; i < changes.length; i += 1) for (let j = i + 1; j < changes.length; j += 1) {
    if (fits({ ...changes[i][1], ...changes[j][1] })) return sentence(`${changes[i][0]} and ${changes[j][0]}`)
  }
  return fits(Object.assign({}, ...changes.map(([, patch]) => patch))) ? 'Add hours, reach more people and lower the target.' : null
}

const number = (value: number, digits = 0) => new Intl.NumberFormat('en-IE', { maximumFractionDigits: digits }).format(value)
export const euro = (value: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value)

/** One plain sentence naming the constraint and the size of the gap. */
export function explain(stream: Stream, r: StreamResult): string {
  const noun = stream.buyers[r.customers === 1 ? 0 : 1]
  const lead = stream.cadence === 'monthly'
    ? `${number(r.customers)} ${noun} paying at the same time`
    : `${number(r.customers)} ${noun} every month`
  if (r.verdict === 'loses') return 'Each sale brings in no more than it costs. Raise the price or cut the cost before anything else.'
  const extraHours = number(Math.ceil(r.hours.total - r.hours.available))
  const extraPeople = number(r.people.needed - r.people.available)
  if (r.verdict === 'time') return `You would need ${lead}. That takes ${extraHours} more hours a month than you have.`
  if (r.verdict === 'reach') return `You would need ${lead}. That means reaching ${extraPeople} more of the right people each month.`
  if (r.verdict === 'both') return `You would need ${lead}. That is ${extraHours} hours and ${extraPeople} people a month beyond what you have.`
  if (r.verdict === 'slow') return `You would need ${lead}. Your hours and reach could hold that level. Getting there would take more than three years, if it happens at all.`
  const from = r.monthsToTarget !== null && r.monthsToTarget > 1 ? ` from month ${r.monthsToTarget} of steady selling` : ''
  return `You would need ${lead}. Your hours and reach cover that${from}.`
}

export function rampText(stream: Stream, r: StreamResult): string {
  if (r.verdict === 'loses') return 'Not reachable while each sale loses money.'
  if (r.monthsToTarget === null) return ({
    fits: 'Longer than three years of steady selling.',
    slow: 'Longer than three years of steady selling, or never.',
    time: 'Not reachable with these hours.',
    reach: 'Not reachable with this reach.',
    both: 'Not reachable with these hours and this reach.',
  })[r.verdict]
  if (stream.cadence === 'once') return 'In any month you find that many new buyers.'
  return `Month ${r.monthsToTarget} of steady selling, starting after the build.`
}

export const assumptionLabel = (stream: Stream, field: { key: AssumptionKey; label: string }) =>
  field.key === 'price' && stream.id === 'comparisons' ? 'Average commission' : field.label

export function streamPlanMarkdown(stream: Stream, a: Assumptions, setup: Setup, asOf = new Date().toISOString().slice(0, 10), stop = stream.stop): string {
  const r = evaluateStream(stream.cadence, a, setup)
  const loses = r.verdict === 'loses'
  return [
    `# ${stream.name}`,
    `Compared on agenticincome.ai/streams on ${asOf}. This is arithmetic on assumptions. It is not a forecast.`,
    '## Your month',
    `- Hours: ${number(setup.hoursPerWeek)} a week\n- Amount to clear, before tax: ${euro(setup.target)} a month\n- Right people you can reach: ${number(setup.reach)} a month`,
    `## Result: ${verdictText(r).toLowerCase()}`,
    explain(stream, r),
    [
      `- Kept from each ${stream.buyers[0]}: ${euro(Math.round(r.contribution * 100) / 100)}`,
      `- Hours needed: ${loses ? 'not calculated' : `${number(r.hours.total)} of ${number(r.hours.available)}`}`,
      `- People to reach: ${loses ? 'not calculated' : `${number(r.people.needed)} of ${number(r.people.available)}`}`,
      `- Work before the first sale: about ${number(r.firstSaleWeeks)} ${r.firstSaleWeeks === 1 ? 'week' : 'weeks'}`,
      `- Time to reach the target: ${rampText(stream, r)}`,
    ].join('\n'),
    '## Assumptions to test',
    ASSUMPTION_FIELDS.filter((f) => f.key !== 'lossPercent' || stream.cadence === 'monthly')
      .map((f) => `- ${assumptionLabel(stream, f)}: ${f.unit === '€' ? euro(a[f.key]) : `${number(a[f.key], 2)}${f.unit === '%' ? '%' : f.unit ? ` ${f.unit}` : ''}`}`).join('\n'),
    '## Next steps',
    stream.stages.map((s, i) => `${i + 1}. ${s.name}. ${s.text}${s.href ? ` https://www.agenticincome.ai${s.href}` : ''}`).join('\n'),
    '## Stop when',
    stop,
  ].join('\n\n') + '\n'
}
