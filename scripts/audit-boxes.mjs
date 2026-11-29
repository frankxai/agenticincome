import { chromium } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3100'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
await page.goto(BASE + '/offers/blueprint', { waitUntil: 'networkidle' })

const data = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    return {
      left: Math.round(r.left),
      right: Math.round(r.right),
      width: Math.round(r.width),
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
    }
  }
  return {
    band: pick('.bp-band'),
    terms: pick('.bp-terms'),
    term1: pick('.bp-term'),
    fit: pick('.bp-fit'),
    fitBuy: pick('.bp-fit .is-buy'),
    fitSkip: pick('.bp-fit .is-skip'),
    fitSkipP: pick('.bp-fit .is-skip p'),
    sheet: pick('.bp-sheet'),
    access: pick('.bp-access'),
    form: pick('.bp-form'),
    heroSide: pick('.bp-hero-side'),
  }
})
console.log(JSON.stringify(data, null, 1))
await browser.close()
