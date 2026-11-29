import { chromium, devices } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3100'
const OUT = 'design/evidence/2026-11-29-offers-blueprint'
mkdirSync(OUT, { recursive: true })

const shots = [
  { name: 'offers-blueprint-390', url: '/offers/blueprint', ...devices['Pixel 7'] },
  { name: 'offers-blueprint-768', url: '/offers/blueprint', viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'offers-blueprint-1440', url: '/offers/blueprint', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'offers-blueprint-390-reduced', url: '/offers/blueprint', ...devices['Pixel 7'], reducedMotion: 'reduce' },
  { name: 'offers-index-390', url: '/offers', ...devices['Pixel 7'] },
  { name: 'offers-index-1440', url: '/offers', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
]

const browser = await chromium.launch()

for (const shot of shots) {
  const { name, url, reducedMotion, ...contextOptions } = shot
  const context = await browser.newContext({ ...contextOptions, reducedMotion: reducedMotion ?? 'no-preference' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(BASE + url, { waitUntil: 'networkidle' })
  await page.screenshot({ path: `${OUT}/${name}-viewport.png` })
  await page.screenshot({ path: `${OUT}/${name}-full.png`, fullPage: true })

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement
    const h1 = document.querySelector('h1')
    const action = document.querySelector('.bp-actions a, .cta')
    const box = (el) => (el ? el.getBoundingClientRect().toJSON() : null)
    const summary = document.querySelector('.bp-file > summary')
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      innerHeight: window.innerHeight,
      h1: box(h1),
      action: box(action),
      firstRow: box(summary),
      detailsCount: document.querySelectorAll('.bp-file').length,
      digest: document.querySelector('.bp-file .bp-meta dd')?.textContent?.slice(0, 20) ?? null,
      fontOfSummary: summary ? getComputedStyle(summary).fontFamily : null,
      tapHighlight: getComputedStyle(doc).webkitTapHighlightColor,
      textSizeAdjust: getComputedStyle(doc).webkitTextSizeAdjust,
    }
  })

  console.log(name, JSON.stringify({ ...metrics, errors }, null, 0))
  await context.close()
}

await browser.close()
