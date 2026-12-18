#!/usr/bin/env node
/**
 * offer-economics.mjs: Unit economics & sensitivity calculator for digital
 * product ladders inside the Agentic Income Operating Desk (v4.1).
 *
 * Fail-closed validation rejects negative costs, invalid percentages, or
 * non-positive prices. Every forward projection is tagged as an arithmetic
 * scenario under explicit assumptions, never an income promise.
 *
 * Usage:
 *   node scripts/offer-economics.mjs --price 67 --cost 4 --refund-pct 5 --goal 3000
 *   node scripts/offer-economics.mjs --price 67 --cost 4 --visits 4000 --conv-pct 1.5 --json
 */

function assertFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number`)
  }
}

function roundCents(value) {
  return Math.round(value * 100) / 100
}

export function evaluateOfferEconomics({
  unitPrice,
  unitCost = 0,
  refundRatePct = 5,
  monthlyVisits = 2000,
  conversionRatePct = 1.5,
  monthlyGoal = 3000,
} = {}) {
  assertFiniteNumber(unitPrice, 'unitPrice')
  assertFiniteNumber(unitCost, 'unitCost')
  assertFiniteNumber(refundRatePct, 'refundRatePct')
  assertFiniteNumber(monthlyVisits, 'monthlyVisits')
  assertFiniteNumber(conversionRatePct, 'conversionRatePct')
  assertFiniteNumber(monthlyGoal, 'monthlyGoal')

  if (unitPrice <= 0) throw new Error('unitPrice must be greater than 0')
  if (unitCost < 0) throw new Error('unitCost cannot be negative')
  if (refundRatePct < 0 || refundRatePct >= 100) {
    throw new Error('refundRatePct must be within [0, 100)')
  }
  if (monthlyVisits < 0) throw new Error('monthlyVisits cannot be negative')
  if (conversionRatePct <= 0 || conversionRatePct > 100) {
    throw new Error('conversionRatePct must be within (0, 100]')
  }
  if (monthlyGoal < 0) throw new Error('monthlyGoal cannot be negative')

  const netRevenuePerSale = roundCents(unitPrice * (1 - refundRatePct / 100))
  const netContributionPerSale = roundCents(netRevenuePerSale - unitCost)
  if (netContributionPerSale <= 0) {
    throw new Error('netContributionPerSale must be positive after refunds and unit costs')
  }

  const effectiveMarginPct = roundCents((netContributionPerSale / unitPrice) * 100)
  const salesNeededForGoal = Math.ceil(monthlyGoal / netContributionPerSale)
  const visitsNeededForGoal = Math.ceil(salesNeededForGoal / (conversionRatePct / 100))

  const buildScenario = (label, multiplier) => {
    const scenarioConv = roundCents(Math.min(100, conversionRatePct * multiplier))
    const estimatedOrders = Math.floor(monthlyVisits * (scenarioConv / 100))
    const estimatedNetContribution = roundCents(estimatedOrders * netContributionPerSale)
    return {
      label,
      conversionRatePct: scenarioConv,
      estimatedOrders,
      estimatedNetContribution,
      goalAttainmentPct: monthlyGoal > 0 ? roundCents((estimatedNetContribution / monthlyGoal) * 100) : 100,
    }
  }

  return {
    illustrativeScenarioOnly: true,
    disclaimer: 'Arithmetic scenario under explicit assumptions; not an income guarantee.',
    inputs: {
      unitPrice,
      unitCost,
      refundRatePct,
      monthlyVisits,
      conversionRatePct,
      monthlyGoal,
    },
    unitMetrics: {
      netRevenuePerSale,
      netContributionPerSale,
      effectiveMarginPct,
      salesNeededForGoal,
      visitsNeededForGoal,
    },
    illustrativeScenarios: [
      buildScenario('conservative', 0.5),
      buildScenario('base', 1),
      buildScenario('upside', 1.5),
    ],
  }
}

function parseCliArgs(argv) {
  const numArg = (flag, fallback) => {
    const idx = argv.indexOf(flag)
    if (idx === -1 || argv[idx + 1] === undefined) return fallback
    return Number(argv[idx + 1])
  }
  return {
    unitPrice: numArg('--price', 67),
    unitCost: numArg('--cost', 4),
    refundRatePct: numArg('--refund-pct', 5),
    monthlyVisits: numArg('--visits', 2000),
    conversionRatePct: numArg('--conv-pct', 1.5),
    monthlyGoal: numArg('--goal', 3000),
    asJson: argv.includes('--json'),
  }
}

if (import.meta.url === new URL(process.argv[1], 'file://').href || process.argv[1]?.endsWith('offer-economics.mjs')) {
  const args = parseCliArgs(process.argv.slice(2))
  const report = evaluateOfferEconomics(args)
  if (args.asJson) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n')
  } else {
    const m = report.unitMetrics
    process.stdout.write(`Offer Economics (${report.disclaimer})\n`)
    process.stdout.write(`  Net contribution/sale : $${m.netContributionPerSale} (${m.effectiveMarginPct}% margin)\n`)
    process.stdout.write(`  Sales for $${args.monthlyGoal} goal   : ${m.salesNeededForGoal} orders (~${m.visitsNeededForGoal} visits at ${args.conversionRatePct}% conv)\n`)
    for (const s of report.illustrativeScenarios) {
      process.stdout.write(`  [${s.label}] ${s.conversionRatePct}% conv on ${args.monthlyVisits} visits -> ${s.estimatedOrders} orders ($${s.estimatedNetContribution})\n`)
    }
  }
}
