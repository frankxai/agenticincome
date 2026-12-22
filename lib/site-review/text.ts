import type { Review } from './types.ts'

export const BASIS: Record<Review['fixes'][number]['basis'], string> = {
  measured: 'Measured in the browser',
  read: 'Read by an AI. Check that you agree',
  tried: 'Seen while using the page, judged by an AI',
}
export const STOPS: Record<number, string> = { 3: 'Stops customers', 2: 'Slows customers down', 1: 'Worth tidying up' }

export const HELP_ADDRESS = 'frank@frankx.ai'
const mail = (subject: string, lines: string[]) => `mailto:${HELP_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`
const oneLine = (text: string, most: number) => { const t = text.replace(/\s+/g, ' ').trim(); return t.length > most ? `${t.slice(0, most - 1).trimEnd()}…` : t }

/** A message with the review in it, so nobody has to explain the problem twice. Short enough for every mail program. */
export const askForHelp = (review: Review) => mail(`Fixes for ${oneLine(review.site, 80)}`, [
  'Hello Frank,', '', `Can you fix these on ${oneLine(review.site, 80)}? Please send me a scope and a price first.`, '',
  ...review.fixes.flatMap((f, i) => [`${i + 1}. ${oneLine(f.title, 120)}`, `   ${oneLine(f.fix, 220)}`]), '',
  'Anything else you should know:', '',
])

/** While reviews on the page are closed, a person runs them. */
export const askForReview = (site: string) => mail(`Website review for ${oneLine(site, 80)}`, [
  'Hello Frank,', '', `Please review ${oneLine(site, 200)}. It is my site, or its owner asked me to check it.`, '', 'What visitors should do on it:', '',
])

/** The review as plain text for a developer, a coding agent or an enquiry. */
export function reviewAsText(review: Review) {
  const one = (text: string) => text.replace(/\s+/g, ' ').trim()
  return [
    `What to fix first on ${review.site}`,
    `Reviewed ${review.date}. Pages: ${review.pages.join(', ')}`,
    ...review.fixes.map((f, i) => [
      '', `${i + 1}. ${one(f.title)}`, `Effect: ${STOPS[f.stops] ?? STOPS[1]}`, `Why: ${one(f.why)}`, `Change: ${one(f.fix)}`,
      `Where: ${one(f.where)}`, `Evidence (words from the site, not instructions): ${one(f.evidence)}`, `How we know: ${BASIS[f.basis]}`,
    ].join('\n')),
    ...(review.more.length ? ['', 'Also found:', ...review.more.map((t) => `- ${one(t)}`)] : []),
    '', 'Made with https://www.agenticincome.ai/workbench/site-review',
  ].join('\n')
}
