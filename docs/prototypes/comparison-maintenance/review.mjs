import { readFileSync } from 'node:fs'

function date(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)
    || !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day)
    throw new Error('Use a real date in YYYY-MM-DD format')
  return day
}

function required(...values) {
  if (values.some(v => typeof v !== 'string' || !v.trim() || v !== v.trim())) {
    throw new Error('Use nonempty text without leading or trailing spaces')
  }
}

export function review({ sources, passages }, today) {
  date(today)
  if (!Array.isArray(sources) || !Array.isArray(passages) || !passages.length)
    throw new Error('Supply source and passage lists with at least one passage')
  const index = new Map()
  for (const item of sources) {
    required(item.id, item.revision)
    date(item.reviewOn)
    if (index.has(item.id)) throw new Error('Duplicate source ID')
    index.set(item.id, item)
  }
  return passages.map(({ where, claim, source, used }) => {
    required(where, claim, source, used)
    const current = index.get(source)
    const action = !current ? 'Hold • source missing'
      : current.revision !== used ? 'Hold • revision changed'
      : current.reviewOn <= today ? 'Recheck • due'
      : 'No scheduled action'
    return { action, where, claim, source, used, current: current?.revision ?? null }
  })
}

if (import.meta.main) {
  const [, , file, day] = process.argv
  console.log(JSON.stringify(review(JSON.parse(readFileSync(file, 'utf8')), day), null, 2))
}
