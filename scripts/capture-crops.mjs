import { chromium, devices } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3100'
const OUT = 'design/evidence/2026-11-29-offers-blueprint'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()

async function shot(name, options, fn) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  await page.goto(BASE + '/offers/blueprint', { waitUntil: 'networkidle' })
  if (fn) {
    await fn(page)
  } else {
    await page.screenshot({ path: `${OUT}/${name}.png` })
  }
  await context.close()
}

const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }

// Hero right side, to see what the price block actually draws.
await shot('crop-hero-side', desk, async (page) => {
  await page.locator('.bp-hero-side').screenshot({ path: `${OUT}/crop-hero-side.png` })
})

// The sheet with one file open, desktop.
await shot('crop-sheet-open-1440', desk, async (page) => {
  await page.locator('.bp-file').first().locator('summary').click()
  await page.locator('.bp-sheet').screenshot({ path: `${OUT}/crop-sheet-open-1440.png` })
})

// The sheet with one file open, phone.
await shot(
  'crop-sheet-open-390',
  { ...devices['Pixel 7'] },
  async (page) => {
    await page.locator('.bp-file').nth(3).locator('summary').click()
    await page.locator('.bp-sheet').screenshot({ path: `${OUT}/crop-sheet-open-390.png` })
  },
)

// Terms + access, desktop and phone.
await shot('crop-terms-1440', desk, async (page) => {
  await page.locator('.bp-band').nth(1).screenshot({ path: `${OUT}/crop-terms-1440.png` })
})
await shot('crop-access-1440', desk, async (page) => {
  await page.locator('#request-access').screenshot({ path: `${OUT}/crop-access-1440.png` })
})
await shot('crop-access-390', { ...devices['Pixel 7'] }, async (page) => {
  await page.locator('#request-access').screenshot({ path: `${OUT}/crop-access-390.png` })
})

// Offers index.
await shot('crop-index-feature-1440', desk, async (page) => {
  await page.goto(BASE + '/offers', { waitUntil: 'networkidle' })
  await page.locator('.bp-feature').screenshot({ path: `${OUT}/crop-index-feature-1440.png` })
})
await shot('crop-index-rows-1440', desk, async (page) => {
  await page.goto(BASE + '/offers', { waitUntil: 'networkidle' })
  await page.locator('.bp-band').nth(1).screenshot({ path: `${OUT}/crop-index-rows-1440.png` })
})
await shot('crop-index-feature-390', { ...devices['Pixel 7'] }, async (page) => {
  await page.goto(BASE + '/offers', { waitUntil: 'networkidle' })
  await page.locator('.bp-feature').screenshot({ path: `${OUT}/crop-index-feature-390.png` })
})

await browser.close()
console.log('done')
