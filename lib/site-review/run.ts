import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { checkReading, checkTarget, collect, makePlan, readingFindings, runChecks, tryPages, type Finding, type Shot } from './engine.ts'
import { launch as launchBrowser } from './browser.ts'
import { buildMessages, parseAnswer, type Ask } from './reader.ts'
import type { Fix, Picture, Review } from './types.ts'

const FREE = 3
const WIDTH: Record<number, string> = { 390: 'on a phone', 1440: 'on a computer' }

// The rule source the engine needs, as text, because it is run inside the reviewed page.
const axe = () => ({ source: readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8'), version: '4.14.1' })

type Options = {
  url: string
  step?: (text: string) => void
  ask?: Ask | null
  launch?: typeof launchBrowser
  /** Tests review a page on this machine. The API never sets it. */
  allowLocal?: boolean
}

const pathOf = (url: string) => { try { return decodeURI(new URL(url).pathname) } catch { return url } }

/** Pages that did not fit are one line, not a list. */
function notChecked(notRun: { check: string; reason: string }[]) {
  const late = notRun.filter((n) => /^page https?:/.test(n.check))
  const rest = notRun.filter((n) => !late.includes(n)).map((n) => `${n.check}: ${n.reason.replace(/; try a larger --budget$/, '')}`)
  return [...(late.length ? [`${late.length} other ${late.length === 1 ? 'page' : 'pages'}: there was no time left for more`] : []), ...rest].slice(0, 20)
}

const short = (text: string) => (text.length > 320 ? `${text.slice(0, 319).trimEnd()}…` : text)

/** One review: measure, use, read, order. Nothing is kept after it returns. */
export async function reviewSite({ url, step = () => {}, ask = null, launch = launchBrowser, allowLocal = false }: Options): Promise<Review> {
  const started = Date.now()
  await checkTarget(url, { allowLocal, authorized: 'confirmed on the page' })
  step('Opening your site')
  const snapshot = await collect({
    launch, startUrl: url, mode: 'url', authorized: 'confirmed on the page', allowLocal, maxPages: 3, budgetMs: 100_000, widths: [390, 1440], axe: axe(),
    log: (line) => {
      const [, page, width] = line.match(/(\S+) at (\d+)px/) ?? []
      if (page) step(`Looking at ${pathOf(page) === '/' ? 'your home page' : pathOf(page)} ${WIDTH[Number(width)]}`)
    },
  })
  step('Pressing buttons, trying options and filling in forms. Nothing is sent')
  await tryPages(snapshot, { launch, allowLocal, budgetMs: 25_000, atOnce: 1 })
  const measured = runChecks(snapshot)
  let read: Review['read'] = 'off'
  let judged: Finding[] = []
  if (ask) {
    step('Reading the pages the way a customer would')
    try {
      const answer = parseAnswer(await ask(buildMessages(snapshot, measured)), snapshot.tryout)
      // Only what points at words that are really on the page gets through.
      judged = readingFindings(checkReading(answer, snapshot, { measured }).accepted)
      read = 'yes'
    } catch (err) {
      console.error('site-review: reading failed:', err instanceof Error ? err.message : 'unknown')
      read = 'failed'
    }
  }
  const { findings } = makePlan([...measured, ...judged])
  return {
    site: new URL(snapshot.pages[0].url).host,
    date: snapshot.startedAt.slice(0, 10),
    seconds: Math.round((Date.now() - started) / 1000),
    pages: snapshot.pages.map((p) => pathOf(p.url)),
    fixes: findings.slice(0, FREE).map((f): Fix => toFix(f, snapshot.shots)),
    more: findings.slice(FREE).map((f) => f.title),
    tried: snapshot.tryout?.length ?? 0,
    read,
    notChecked: notChecked(snapshot.notRun),
  }
}

type Shots = Record<string, Shot>
type EngineFinding = ReturnType<typeof makePlan>['findings'][number]

function toFix(f: EngineFinding, shots: Shots): Fix {
  return {
    title: f.title, why: f.why, fix: f.fix, stops: f.stops, basis: f.basis === 'heuristic' ? 'measured' : f.basis,
    where: `${pathOf(f.evidence.page) === '/' ? 'Home page' : pathOf(f.evidence.page)}, ${WIDTH[f.evidence.viewport]}`,
    evidence: short(f.evidence.value), places: f.count, picture: toPicture(f, shots),
  }
}

function toPicture(f: EngineFinding, shots: Shots): Picture | undefined {
  const ref = f.evidence.screenshot
  const shot = ref?.shot ? shots[ref.shot] : undefined
  if (!shot) return undefined
  return { src: `data:image/jpeg;base64,${shot.data}`, width: shot.width, height: shot.height, ...(ref?.rect ? { mark: ref.rect } : {}) }
}
