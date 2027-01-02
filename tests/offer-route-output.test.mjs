import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const detail = readFileSync('app/offers/[slug]/page.tsx', 'utf8')
const index = readFileSync('app/offers/page.tsx', 'utf8')
const kit = readFileSync('app/delivery/starter-kit/page.tsx', 'utf8')

test('closed offers lead to the real free file without a payment or intake request', () => {
  assert.match(detail, /const previewOnly = !isFree && !isScoped && !anyLiveCheckout/)
  const primary = detail.split('{previewOnly ? (')[1].split(') : isScoped')[0]
  assert.match(primary, /href="\/delivery\/starter-kit"/)
  assert.match(primary, /event="unpaid_route_clicked"/)
  assert.doesNotMatch(primary, /CheckoutLink|EmailCapture|checkout_click/)
  const file = kit.match(/href="(\/downloads\/[^"]+\.md)"/)[1]
  assert.match(readFileSync('public' + file, 'utf8'), /# Agentic Income Starter Kit/)
  assert.match(kit, /starter-download/)
})

test('service enquiry works independently of intake availability', () => {
  assert.match(detail, /href="#request-access" event="implementation_request_clicked"/)
  assert.match(detail, /href="https:\/\/www\.frankx\.ai\/work-with-me"/)
})

test('scoped enquiry click event omits the unsupported tool key', () => {
  assert.match(index, /event=\{isScoped \? 'implementation_request_clicked' : 'owned_offer_clicked'\}/)
  assert.match(
    index,
    /payload=\{isScoped \? \{ source: 'offers-index' \} : \{ source: 'offers-index', tool: offer\.slug \}\}/,
  )
})
