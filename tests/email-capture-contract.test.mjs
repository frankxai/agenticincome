import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.resolve(import.meta.dirname, '..')

test('EmailCapture preserves Freedom Engine identity, 44px touch targets, and focus rings', () => {
  const source = fs.readFileSync(path.join(root, 'components/EmailCapture.tsx'), 'utf8')

  assert.match(source, /headline = 'Freedom Engine'/)
  assert.match(source, /<input[\s\S]*min-h-\[44px\][\s\S]*focus-visible:outline-2/)
  assert.match(source, /<button[\s\S]*min-h-\[44px\][\s\S]*focus-visible:outline-2/)
  assert.match(source, /href="\/delivery\/starter-kit"/)
  assert.match(source, /aria-live="polite"/)
  assert.match(source, /Online requests are closed\. The free Starter Kit is available now\./)
  assert.doesNotMatch(source, /while the webhook is connected/i)

  assert.equal(/no tricks|one email most weeks/i.test(source), false)
})
