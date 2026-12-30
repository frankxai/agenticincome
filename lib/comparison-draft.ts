/**
 * The scoring sheet on the Blueprint page. Two tools, five criteria, one weighted
 * result and a Markdown draft. Commission is stated and never changes the result.
 */
export const CRITERIA = [
  { name: 'Gets the job done', weight: 30, reason: 'getting the job done' },
  { name: 'Clear, capped cost', weight: 20, reason: 'predictable cost' },
  { name: 'Easy to leave', weight: 20, reason: 'an easy exit' },
  { name: 'Safe by default', weight: 15, reason: 'safe defaults' },
  { name: 'Setup and recovery', weight: 15, reason: 'quick setup and recovery' },
] as const

export type Side = 'a' | 'b'
export type Pays = 'none' | 'a' | 'b' | 'both'

export type Comparison = {
  task: string
  names: Record<Side, string>
  pays: Pays
  scores: Record<Side, number[]>
}

/** Made-up tools and scores, so the page never opens on a claim about a real product. */
export const exampleComparison: Comparison = {
  task: 'Add a tested sign-up form to an existing site',
  names: { a: 'Tool A', b: 'Tool B' },
  pays: 'b',
  scores: { a: [5, 3, 4, 4, 3], b: [4, 4, 2, 3, 5] },
}

/** Below this gap the draft calls it a tie instead of naming a winner. */
export const TIE_GAP = 0.2

const other = (side: Side): Side => (side === 'a' ? 'b' : 'a')

/** Weighted hundredths, kept as whole numbers so 3.95 never turns into 3.9499. */
function weightedPoints(scores: readonly number[]): number {
  return CRITERIA.reduce((sum, criterion, i) => sum + criterion.weight * scores[i], 0)
}

export function weightedScore(scores: readonly number[]): string {
  return (weightedPoints(scores) / 100).toFixed(2)
}

function leadsOn(side: Side, scores: Comparison['scores']): string {
  let best = 0
  let reason = ''
  CRITERIA.forEach((criterion, i) => {
    const lead = scores[side][i] - scores[other(side)][i]
    if (lead > best) {
      best = lead
      reason = criterion.reason
    }
  })
  return reason
}

export function draftComparison(input: Comparison) {
  const clean = (text: string, fallback: string) => text.replace(/\s+/g, ' ').trim() || fallback
  const a = clean(input.names.a, 'Tool A')
  const b = clean(input.names.b, 'Tool B')
  const task = clean(input.task, 'one shared job').replace(/[.!?]+$/, '')
  const names = { a, b }
  const points = { a: weightedPoints(input.scores.a), b: weightedPoints(input.scores.b) }
  const tie = Math.abs(points.a - points.b) < TIE_GAP * 100
  const winner: Side = points.a >= points.b ? 'a' : 'b'
  const loser = other(winner)
  const winnerReason = leadsOn(winner, input.scores)
  const loserReason = leadsOn(loser, input.scores)

  const pick = tie
    ? `Too close to call. ${a} suits readers who care most about ${leadsOn('a', input.scores) || 'what they already use'}. ${b} suits those who want ${leadsOn('b', input.scores) || 'what they already use'}.`
    : `Choose ${names[winner]} for this job${winnerReason ? `, mainly for ${winnerReason}` : ''}. ${loserReason ? `Choose ${names[loser]} when ${loserReason} matters more to you.` : `${names[loser]} did not lead on any criterion in this test.`}`

  const total = { a: weightedScore(input.scores.a), b: weightedScore(input.scores.b) }
  const standing = tie
    ? `Too close to call, ${total.a} to ${total.b}.`
    : `${names[winner]} leads, ${total[winner]} to ${total[loser]}.`

  /** The paying tool lost. Worth saying out loud next to the controls. */
  const againstPay = !tie && input.pays === loser
    ? `${names[loser]} pays you and ${names[winner]} does not. The recommendation stays.`
    : ''

  const pay = input.pays === 'none' ? `Neither ${a} nor ${b} pays a commission for this page.`
    : input.pays === 'both' ? `${a} and ${b} may both pay a commission if you buy through links on this page.`
      : `${names[input.pays]} may pay a commission if you buy through a link on this page. ${names[other(input.pays)]} does not.`
  const disclosure = `${pay} Payment did not change the scores.`

  const title = `${a} or ${b}?`
  const method = `I ran the same job in both: ${task}.`
  const todo = [
    tie ? `Add what you saw that separates ${a} from ${b}.` : `Add what you saw that put ${names[winner]} ahead.`,
    'Add the date, versions and prices you checked, with links.',
  ]
  const rows = CRITERIA.map((criterion, i) => ({
    name: criterion.name, weight: `${criterion.weight}%`, a: input.scores.a[i], b: input.scores.b[i],
  }))
  const cell = (text: string) => text.replace(/[\\|]/g, '\\$&')

  const markdown = [
    `# ${title}`, pick, `> ${disclosure}`, method,
    [
      `| Criterion | Weight | ${cell(a)} | ${cell(b)} |`,
      '|---|---|---|---|',
      ...rows.map((row) => `| ${row.name} | ${row.weight} | ${row.a} | ${row.b} |`),
      `| **Weighted score** | | **${total.a}** | **${total.b}** |`,
    ].join('\n'),
    ...todo.map((line) => `TODO: ${line}`),
  ].join('\n\n') + '\n'

  return { names, title, pick, standing, againstPay, disclosure, method, rows, totals: total, todo, markdown }
}
