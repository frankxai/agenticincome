import type { Review } from './types.ts'

export const BASIS: Record<Review['fixes'][number]['basis'], string> = {
  measured: 'Measured in the browser',
  read: 'Read by an AI. Check that you agree',
  tried: 'Seen while using the page, judged by an AI',
}
export const STOPS: Record<number, string> = { 3: 'Stops customers', 2: 'Slows customers down', 1: 'Worth tidying up' }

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
