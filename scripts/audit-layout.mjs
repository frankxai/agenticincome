import { chromium, devices } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3100'
const browser = await chromium.launch()

async function audit(label, options, url) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  await page.goto(BASE + url, { waitUntil: 'networkidle' })
  const result = await page.evaluate(() => {
    const doc = document.documentElement
    const main = document.querySelector('main')
    const mainBox = main.getBoundingClientRect()
    const overflowing = []
    for (const el of document.querySelectorAll('main *')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      if (r.right > mainBox.right + 0.5 || r.left < mainBox.left - 0.5) {
        overflowing.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || '').toString().slice(0, 60),
          left: Math.round(r.left),
          right: Math.round(r.right),
          text: (el.textContent || '').trim().slice(0, 40),
        })
      }
    }
    return {
      doc: { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth },
      main: { left: Math.round(mainBox.left), right: Math.round(mainBox.right), width: Math.round(mainBox.width) },
      overflowing: overflowing.slice(0, 12),
      count: overflowing.length,
    }
  })
  console.log(label, JSON.stringify(result, null, 1))
  await context.close()
}

await audit('blueprint-1440', { viewport: { width: 1440, height: 900 } }, '/offers/blueprint')
await audit('blueprint-390', { ...devices['Pixel 7'] }, '/offers/blueprint')
await audit('index-1440', { viewport: { width: 1440, height: 900 } }, '/offers')
await audit('index-390', { ...devices['Pixel 7'] }, '/offers')
await audit('blueprint-320', { viewport: { width: 320, height: 700 } }, '/offers/blueprint')

await browser.close()
