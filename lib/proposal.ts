import { euro, priceOf, SERVICES, type Service, type ServiceId } from './services.ts'
import { HELP_ADDRESS } from './site-review/text.ts'

export const START_TIMES = ['As soon as possible', 'Within a month', 'Later, I am planning ahead'] as const
/** Short enough that the finished mail link opens in every mail program. */
export const LIMITS = { name: 80, goal: 300, site: 160 } as const

export type Request = { services: ServiceId[]; name: string; goal: string; site: string; start: string }
export const EMPTY_REQUEST: Request = { services: ['page'], name: '', goal: '', site: '', start: '' }

const tidy = (text: string, most: number) => text.replace(/\s+/g, ' ').trim().slice(0, most)
/** Order of work, whatever order the boxes were ticked in. */
const chosen = (request: Request): Service[] => SERVICES.filter(({ id }) => request.services.includes(id))

export function missing(request: Request): ('services' | 'goal')[] {
  return [
    ...(chosen(request).length ? [] : ['services' as const]),
    ...(tidy(request.goal, LIMITS.goal).length < 3 ? ['goal' as const] : []),
  ]
}

export function price(request: Request): { once: number; monthly: number } {
  const picked = chosen(request)
  const sum = (monthly: boolean) => picked.filter((item) => Boolean(item.monthly) === monthly).reduce((total, item) => total + item.from, 0)
  return { once: sum(false), monthly: sum(true) }
}

export type Proposal = {
  title: string
  goal: string
  facts: string[]
  parts: Service[]
  /** One line for one-time work, one for monthly work. They are never presented as one bill. */
  total: string[]
  next: string[]
}

export function buildProposal(request: Request): Proposal {
  const name = tidy(request.name, LIMITS.name)
  const site = tidy(request.site, LIMITS.site)
  const { once, monthly } = price(request)
  return {
    title: name ? `Proposal for ${name}` : 'Your proposal',
    goal: tidy(request.goal, LIMITS.goal),
    facts: [
      ...(site ? [`Site today: ${site}`] : []),
      ...((START_TIMES as readonly string[]).includes(request.start) ? [`Start: ${request.start}`] : []),
    ],
    parts: chosen(request),
    total: [...(once ? [`One-off, from ${euro(once)}`] : []), ...(monthly ? [`Monthly partner, from ${euro(monthly)} a month`] : [])],
    next: ['Frank reads this and replies with questions, or with a fixed scope and price.', 'Work starts after you both agree that scope in writing.', 'This page takes no payment, and sending it commits you to nothing.'],
  }
}

/** The complete document, for copying. */
export function proposalText(request: Request): string {
  const { title, goal, facts, parts, total, next } = buildProposal(request)
  const list = (heading: string, items: string[]) => [heading, ...items.map((item) => `- ${item}`)]
  return [
    title, '', `What you want: ${goal}`, ...facts, '',
    ...parts.flatMap((part) => [
      `${part.name.toUpperCase()}: ${priceOf(part)}, ${part.time.toLowerCase()}`,
      ...list('You get', part.gets), ...list('We need', part.needs), ...list('It is finished when', part.done), '',
    ]),
    'Starting price, excluding VAT', ...total.map((line) => `- ${line}`), '', ...next,
  ].join('\n')
}

/** The mail carries the request only. Frank has the rest, and long mail links fail in some programs. */
export function proposalMailto(request: Request): string {
  const { goal, facts, parts, total } = buildProposal(request)
  const name = tidy(request.name, LIMITS.name)
  const body = ['Hello Frank,', '', 'Please send me a fixed scope and price for:', ...parts.map((part) => `- ${part.name}`), '',
    `What we want: ${goal}`, ...(name ? [`Company: ${name}`] : []), ...facts, `Starting price on the site: ${total.join('. ')}. Excluding VAT.`]
  return `mailto:${HELP_ADDRESS}?subject=${encodeURIComponent('Proposal request')}&body=${encodeURIComponent(body.join('\r\n'))}`
}
