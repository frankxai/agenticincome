export const example = {
  seats: '16', net: '49', variable: '5', fixed: '120', hourly: '60',
  group: '4', minutes: '12', budget: '8', setup: '450',
}
export type Scenario = typeof example
export const fields = [
  ['seats', 'Paying members'], ['net', 'Net price per member (€)'],
  ['variable', 'Other cost per member (€)'], ['fixed', 'Tools and overhead (€)'],
  ['hourly', 'Your hourly cost (€)'], ['group', 'Shared work (hours)'],
  ['minutes', 'Minutes per member'], ['budget', 'Total hours available'],
  ['setup', 'One-time setup (€)'],
] as const

export function validField(key: keyof Scenario, value: string) {
  const whole = key === 'minutes' || key === 'seats'
  const pattern = whole ? /^\d+$/ : /^\d+(?:[.,]\d{1,2})?$/
  const n = Number(value.replace(',', '.'))
  return pattern.test(value) && n <= (whole ? 10000 : 100000) && (key !== 'minutes' || n > 0)
}

export function estimate(s: Scenario, extraMinutes = 0) {
  if (!fields.every(([key]) => validField(key, s[key]))) return null
  const cents = (value: string) => Math.round(Number(value.replace(',', '.')) * 100)
  const seats = Number(s.seats)
  const minutes = Number(s.minutes) + extraMinutes
  const groupHours = cents(s.group) / 100
  // 300 units per cent keeps both minutes (1/60 h) and hundredths of an hour
  // exact until display. Field limits keep the entire model within safe integers.
  const rate = cents(s.hourly)
  const fixedUnits = cents(s.fixed) * 300 + cents(s.group) * rate * 3
  const perSeatUnits = (cents(s.net) - cents(s.variable)) * 300 - minutes * rate * 5
  const threshold = perSeatUnits > 0 ? Math.ceil(fixedUnits / perSeatUnits) : null
  const remainingHundredths = cents(s.budget) - cents(s.group)
  const capacity = Math.max(0, Math.floor(remainingHundredths * 60 / (minutes * 100)))
  const feasible = remainingHundredths >= 0 && seats <= capacity
  const balanceUnits = perSeatUnits * seats - fixedUnits
  const setup = cents(s.setup)
  const payback = !setup ? 0 : feasible && balanceUnits > 0 ? Math.ceil(setup * 300 / balanceUnits) : null
  return { contribution: perSeatUnits / 300, threshold, capacity, feasible, balance: balanceUnits / 300, payback,
    hours: groupHours + seats * minutes / 60, seats, minutes, fixed: fixedUnits / 300, setup }
}
