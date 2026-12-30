import { HELP_ADDRESS } from './site-review/text.ts'

export const ACTIONS = ['Buy something', 'Book a call', 'Send an enquiry', 'Join a list'] as const
export const STARTS = ['As soon as possible', 'Within a month', 'Later, I am planning ahead'] as const

/** Long enough to be useful, short enough that the finished link opens in every mail program. */
export const LIMITS = { offer: 300, page: 160, stops: 300 } as const

export type SprintBrief = { offer: string; page: string; action: string; stops: string; start: string }

export const EMPTY_BRIEF: SprintBrief = { offer: '', page: '', action: '', stops: '', start: '' }

const tidy = (text: string, most: number) => text.replace(/\s+/g, ' ').trim().slice(0, most)

export function missingFromBrief(brief: SprintBrief): ('offer' | 'action')[] {
  return [
    ...(tidy(brief.offer, LIMITS.offer).length < 3 ? ['offer' as const] : []),
    ...((ACTIONS as readonly string[]).includes(brief.action) ? [] : ['action' as const]),
  ]
}

export function briefLines(brief: SprintBrief): string[] {
  const page = tidy(brief.page, LIMITS.page)
  const stops = tidy(brief.stops, LIMITS.stops)
  return [
    'Hello Frank,', '',
    'I would like a page built in a ten-day sprint. Please send me a scope and a price.', '',
    `What I sell: ${tidy(brief.offer, LIMITS.offer)}`,
    `What a visitor should do: ${brief.action}`,
    ...(page ? [`The page today: ${page}`] : []),
    ...(stops ? [`What stops buyers now: ${stops}`] : []),
    ...((STARTS as readonly string[]).includes(brief.start) ? [`When I want to start: ${brief.start}`] : []),
  ]
}

export const briefText = (brief: SprintBrief) => briefLines(brief).join('\n')

export const briefMailto = (brief: SprintBrief) =>
  `mailto:${HELP_ADDRESS}?subject=${encodeURIComponent('Page sprint')}&body=${encodeURIComponent(briefLines(brief).join('\r\n'))}`
