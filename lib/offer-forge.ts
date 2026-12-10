export const personas = [
  { id: 'solo-operator', label: 'Solo operator', objection: 'Another course that promises results', answer: 'Show a personal result before any purchase, with dated proof.' },
  { id: 'indie-builder', label: 'Indie builder', objection: 'Quality cannot be checked', answer: 'Publish the checks and the install receipt next to the offer.' },
  { id: 'engineer', label: 'Engineer handed AI work', objection: 'Will it hold in my team', answer: 'Show one worked run with its receipts.' },
  { id: 'founder', label: 'Startup founder', objection: 'Cost and time', answer: 'State a fixed scope and show a live example.' },
  { id: 'team-lead', label: 'Small-company team lead', objection: 'Training feels generic', answer: 'Run the exercise on their own repository or process.' },
  { id: 'creator', label: 'Creator', objection: 'The output will sound generic', answer: 'Show a real before and after in their format.' },
  { id: 'lecturer', label: 'University lecturer', objection: 'Does it fit my course', answer: 'Offer one lecture and one run students can reproduce.' },
] as const

export const formats = [
  { id: 'template', label: 'Template or boilerplate', band: 'EUR 39 to 149', humanCap: 0 },
  { id: 'playbook', label: 'Playbook', band: 'EUR 149 to 199', humanCap: 0 },
  { id: 'cohort', label: 'Cohort', band: 'EUR 490 for a pilot, then 790 to 990', humanCap: 2 },
  { id: 'seat', label: 'Async seat', band: 'EUR 490 to 700 per month', humanCap: 1 },
  { id: 'workshop', label: 'Team workshop', band: 'EUR 1,200 per day', humanCap: 8 },
] as const

export const priceBands = ['Under EUR 50', 'EUR 50 to 150', 'EUR 150 to 400', 'EUR 400 to 1,000', 'Over EUR 1,000'] as const

export type OfferInput = { persona: string; pain: string; outcome: string; format: string; hours: string }

const moneyOrGuarantee = /(earn|income|revenue|passive|guarantee|get rich|[$€£]|\beur\b|\busd\b)/i
const MAX_TEXT = 280

export function buildOfferSheet(input: OfferInput) {
  const persona = personas.find(item => item.id === input.persona)
  const format = formats.find(item => item.id === input.format)
  const pain = input.pain.trim()
  const outcome = input.outcome.trim()
  if (!persona || !format) return { valid: false, reason: 'Choose a buyer and a format.' } as const
  if (!pain || !outcome) return { valid: false, reason: 'Describe the pain and the outcome in a sentence each.' } as const
  if (pain.length > MAX_TEXT || outcome.length > MAX_TEXT) return { valid: false, reason: 'Keep each answer under ' + MAX_TEXT + ' characters.' } as const
  const raw = input.hours.trim()
  if (!/^\d+(\.\d+)?$/.test(raw) || Number(raw) > 40) return { valid: false, reason: 'Enter hours per month as a number from 0 to 40.' } as const
  const hours = Number(raw)

  const warnings: string[] = []
  if (moneyOrGuarantee.test(outcome)) warnings.push('The outcome mentions money or a guarantee. Name the capability the buyer gains instead.')
  if (hours > format.humanCap) warnings.push(hours === 0
    ? 'No human time is set.'
    : 'This format suggests at most ' + format.humanCap + ' hours per month of your time. Cap the seats or move delivery to agents.')

  return {
    valid: true,
    warnings,
    promise: persona.label + ' gets ' + outcome.replace(/[.!]+$/, '') + ', starting from: "' + pain.replace(/[.!]+$/, '') + '".',
    objection: persona.objection,
    answer: persona.answer,
    format: format.label,
    band: format.band + ' (hypothesis, unproven)',
    humanTime: hours === 0 ? 'Agents deliver. No scheduled human time.' : hours + ' hours per month of human time, capped.',
    ctas: [
      'Primary: join the waitlist for this ' + format.label.toLowerCase(),
      'Secondary: one free worked example',
      'Tertiary: the newsletter',
    ],
    waitlist: ['Which price band feels fair: ' + priceBands.join(', ') + '?', 'What is your role?', 'What would make you buy this month?'],
    avoid: ['No income promise or guaranteed outcome', 'No testimonial or number without a dated source', 'No checkout until the product has passed its release gate'],
  } as const
}

export function sheetToText(sheet: Extract<ReturnType<typeof buildOfferSheet>, { valid: true }>) {
  return [
    'OFFER SHEET (draft)',
    '', 'Promise', sheet.promise,
    '', 'Main objection', sheet.objection, 'Answer on the page: ' + sheet.answer,
    '', 'Format', sheet.format, 'Price band: ' + sheet.band, sheet.humanTime,
    '', 'Calls to action', ...sheet.ctas.map(item => '- ' + item),
    '', 'Waitlist questions', ...sheet.waitlist.map(item => '- ' + item),
    '', 'Do not claim', ...sheet.avoid.map(item => '- ' + item),
    ...(sheet.warnings.length ? ['', 'Check', ...sheet.warnings.map(item => '- ' + item)] : []),
  ].join('\n')
}
