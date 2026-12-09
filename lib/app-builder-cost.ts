export const builders = ['Replit', 'Manus', 'Kimi', 'Kilo', 'Emergent'] as const
export type Builder = typeof builders[number]

export type BuildReceipt = {
  billing: 'credits' | 'direct'
  outcome: 'untested' | 'passed' | 'failed'
  price: string
  allowance: string
  units: string
  charges: string
  hosting: string
  minutes: string
  hourly: string
}

export const emptyReceipt: BuildReceipt = {
  billing: 'credits', outcome: 'untested', price: '', allowance: '', units: '',
  charges: '', hosting: '', minutes: '', hourly: '',
}

export function costOfBuild(receipt: BuildReceipt) {
  const keys = ['charges', 'hosting', 'minutes', 'hourly'] as const
  const creditKeys = ['price', 'allowance', 'units'] as const
  const required = receipt.billing === 'credits' ? [...keys, ...creditKeys] : keys
  for (const key of required) {
    const raw = receipt[key].trim()
    if (!raw) return { valid: false, reason: 'Enter every amount, including zero for a confirmed free item.' } as const
    if (!/^\d+(\.\d+)?$/.test(raw) || !Number.isFinite(Number(raw))) {
      return { valid: false, reason: 'Use zero or a positive decimal for each amount.' } as const
    }
  }
  const allowance = Number(receipt.allowance)
  const units = Number(receipt.units)
  if (receipt.billing === 'credits' && (allowance <= 0 || units > allowance)) {
    return { valid: false, reason: 'Enter a positive allowance and count only units covered by that allowance. Put overage costs in separate charges.' } as const
  }
  const unitRate = receipt.billing === 'credits' ? Number(receipt.price) / allowance : null
  const allocated = unitRate === null ? 0 : unitRate * units
  const external = Number(receipt.charges) + Number(receipt.hosting)
  const labour = Number(receipt.minutes) / 60 * Number(receipt.hourly)
  const total = allocated + external + labour
  if (![allocated, external, labour, total].every(Number.isFinite)) {
    return { valid: false, reason: 'One amount is too large. Check the receipt and enter it again.' } as const
  }
  return { valid: true, unitRate, allocated, external, labour, total } as const
}

export function lowestAccepted(receipts: Record<Builder, BuildReceipt>) {
  const eligible = builders.flatMap(name => {
    const result = costOfBuild(receipts[name])
    return result.valid && receipts[name].outcome === 'passed' ? [{ name, total: result.total }] : []
  })
  if (eligible.length < 2) return []
  const lowest = Math.min(...eligible.map(item => Math.round(item.total * 100)))
  return eligible.filter(item => Math.round(item.total * 100) === lowest).map(item => item.name)
}
