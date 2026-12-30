/**
 * The free sum on /offers/blueprint: how many sales, and how many visitors,
 * before the hours someone puts in are repaid. It is arithmetic on the
 * visitor's own numbers and never a forecast of income.
 */
export type RouteKey = 'comparison' | 'product' | 'service'
export type Trial = { hours: number; rate: number; leaves: number; buyers: number }
export type FieldKey = keyof Trial

export const ROUTES: Record<RouteKey, { name: string; sale: string; sales: string; start: Trial }> = {
  comparison: { name: 'Comparisons', sale: 'purchase through your link', sales: 'purchases through your link', start: { hours: 30, rate: 60, leaves: 45, buyers: 5 } },
  product: { name: 'Digital product', sale: 'order', sales: 'orders', start: { hours: 34, rate: 60, leaves: 22, buyers: 10 } },
  service: { name: 'Fixed service', sale: 'client', sales: 'clients', start: { hours: 12, rate: 60, leaves: 250, buyers: 3 } },
}

export const LIMITS: Record<FieldKey, { min: number; max: number }> = {
  hours: { min: 1, max: 500 },
  rate: { min: 0, max: 1000 },
  leaves: { min: 1, max: 10000 },
  buyers: { min: 1, max: 1000 },
}

export function clampField(key: FieldKey, value: number): number {
  const { min, max } = LIMITS[key]
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min
}

export function runTrial(input: Trial) {
  const hours = clampField('hours', input.hours)
  const rate = clampField('rate', input.rate)
  const leaves = clampField('leaves', input.leaves)
  const buyers = clampField('buyers', input.buyers)
  const repay = hours * rate
  const sales = Math.max(1, Math.ceil(repay / leaves - 1e-9))
  const visitors = Math.ceil((sales * 1000) / buyers - 1e-9)
  return { repay, sales, visitors, visitorsIfHalf: Math.ceil((sales * 2000) / buyers - 1e-9) }
}
