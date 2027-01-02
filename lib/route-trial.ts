/**
 * The free sum on /offers/blueprint: how many sales, and how many people,
 * before the hours someone puts in are repaid. It is arithmetic on the
 * visitor's own numbers and never a forecast of income.
 */
export type RouteKey = 'comparison' | 'product' | 'service'
export type Trial = { hours: number; rate: number; leaves: number; buyers: number }
export type FieldKey = keyof Trial

/** A page is counted in visitors. A service is sold in conversations, so its guess is per 10 people. */
export const ROUTES: Record<RouteKey, { name: string; sale: string; sales: string; people: string; per: number; guess: string; start: Trial }> = {
  comparison: { name: 'Comparisons', sale: 'purchase through your link', sales: 'purchases through your link', people: 'visitors', per: 1000, guess: 'Buyers in every 1,000 visitors', start: { hours: 30, rate: 60, leaves: 45, buyers: 5 } },
  product: { name: 'Digital product', sale: 'order', sales: 'orders', people: 'visitors', per: 1000, guess: 'Buyers in every 1,000 visitors', start: { hours: 34, rate: 60, leaves: 22, buyers: 10 } },
  service: { name: 'Fixed service', sale: 'client', sales: 'clients', people: 'conversations', per: 10, guess: 'Clients in every 10 conversations', start: { hours: 12, rate: 60, leaves: 250, buyers: 2 } },
}

export const LIMITS: Record<FieldKey, { min: number; max: number }> = {
  hours: { min: 1, max: 500 },
  rate: { min: 0, max: 1000 },
  leaves: { min: 1, max: 10000 },
  buyers: { min: 0.1, max: 1000 },
}

export function clampField(key: FieldKey, value: number, per = 1000): number {
  const { min } = LIMITS[key]
  const max = key === 'buyers' ? per : LIMITS[key].max
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min
}

export function runTrial(input: Trial, per = 1000) {
  const hours = clampField('hours', input.hours)
  const rate = clampField('rate', input.rate)
  const leaves = clampField('leaves', input.leaves)
  const buyers = clampField('buyers', input.buyers, per)
  const repay = hours * rate
  const sales = Math.max(1, Math.ceil(repay / leaves - 1e-9))
  const people = Math.ceil((sales * per) / buyers - 1e-9)
  return { repay, sales, people, peopleIfHalf: Math.ceil((sales * 2 * per) / buyers - 1e-9) }
}
