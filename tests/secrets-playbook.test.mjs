import assert from 'node:assert/strict'
import test from 'node:test'

import { getFunnelItem } from '../lib/funnel-catalog.ts'
import {
  PROPOSED_DELIVERABLE_SPECS,
  SECRETS_PLAYBOOK,
  getStreamChapter,
  renderSecretsMarkdown,
} from '../lib/secrets-playbook.ts'

const PLACEHOLDER_TERMS = /\b(lorem ipsum|coming soon|todo|tbd|placeholder)\b/i
const BANNED_PROMISE_PHRASES =
  /(?<!than )guaranteed? (income|earnings|returns|results|revenue)|passive income|autopilot|make \$|earn \$|get rich|effortless|5[\u2013-]20[x\u00d7]|10x|100x|fortune 500|run without you/i
const BANNED_INTERNAL_JARGON =
  /\b(harness|operators?|queue|swarm|internal tier|environment|coordinated|coordination)\b/i
const PRIVATE_OR_LOCAL_PATHS =
  /C:\\Users\\|file:\/\/|github\.com\/frankxai\/agenticincome(?!-skills)|github\.com\/frankxai\/agenticpassiveincome/i

test('SECRETS_PLAYBOOK covers all 6 distinct agentic income streams with complete workflows', () => {
  assert.equal(SECRETS_PLAYBOOK.title, 'Agentic Income Secrets')
  assert.match(SECRETS_PLAYBOOK.updatedAt, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(SECRETS_PLAYBOOK.corePrinciples.length >= 4)
  assert.ok(SECRETS_PLAYBOOK.epiphanyBridgeStory.hook.length >= 30)
  assert.ok(SECRETS_PLAYBOOK.epiphanyBridgeStory.backstory.length >= 40)
  assert.ok(SECRETS_PLAYBOOK.epiphanyBridgeStory.epiphany.length >= 40)
  assert.ok(SECRETS_PLAYBOOK.epiphanyBridgeStory.newOpportunity.length >= 40)

  const expectedStreams = [
    ['services', '01'],
    ['skill-products', '02'],
    ['partner-systems', '03'],
    ['mcp-endpoints', '04'],
    ['research-continuity', '05'],
    ['vertical-templates', '06'],
  ]

  assert.equal(SECRETS_PLAYBOOK.chapters.length, 6)

  for (const [id, number] of expectedStreams) {
    const chapter = getStreamChapter(id)
    assert.ok(chapter, `missing stream chapter ${id}`)
    assert.equal(chapter.number, number)
    assert.ok(chapter.title.length >= 10)
    assert.ok(chapter.subtitle.length >= 20)
    assert.ok(chapter.mechanism.length >= 60)

    assert.ok(chapter.architecture.input.length >= 20)
    assert.ok(chapter.architecture.agentWork.length >= 20)
    assert.ok(chapter.architecture.humanGate.length >= 20)
    assert.ok(chapter.architecture.customerOutput.length >= 20)

    assert.equal(chapter.workflowSteps.length, 5, `${id} must have 5 workflowSteps`)
    for (const step of chapter.workflowSteps) {
      assert.ok(step.length >= 25, `${id} workflowStep too short: ${step}`)
    }

    assert.match(
      chapter.scenarioEconomics.label,
      /illustrative/i,
      `${id} scenarioEconomics must explicitly label arithmetic as illustrative`,
    )
    assert.ok(chapter.scenarioEconomics.assumptions.length >= 2)
    assert.ok(chapter.scenarioEconomics.monthlyGrossIllustrative.length >= 5)
    assert.ok(chapter.scenarioEconomics.directCostsIllustrative.length >= 5)
    assert.ok(chapter.scenarioEconomics.founderHoursPerMonth.length >= 5)
    assert.ok(chapter.scenarioEconomics.breakevenNote.length >= 20)

    assert.equal(chapter.failureModes.length, 3, `${id} must define 3 failureModes`)
    assert.equal(chapter.humanGateChecklist.length, 4, `${id} must define 4 humanGateChecklist items`)
    assert.ok(chapter.recommendedAddons.length >= 1)
    for (const addonId of chapter.recommendedAddons) {
      assert.ok(getFunnelItem(addonId), `${id} recommendedAddon "${addonId}" must exist in funnel catalog`)
    }
  }
})

test('Stream 04 (mcp-endpoints) explicitly enforces HumanGate spend caps and read-only /api/mcp', () => {
  const mcpStream = getStreamChapter('mcp-endpoints')
  assert.ok(mcpStream)
  const combined = JSON.stringify(mcpStream)

  assert.match(combined, /HumanGate/)
  assert.match(combined, /spendCap\.amount/)
  assert.match(combined, /spendCap\.period/)
  assert.match(combined, /x402/)
  assert.match(combined, /\bmpp\b/i)
  assert.match(combined, /USDC/i)
  assert.match(combined, /EURC/i)
  assert.match(combined, /\/api\/mcp/)
  assert.match(combined, /read-only/i)
  assert.match(combined, /lib\/income-graph\/settlement\.ts/)
})

test('all 3 PROPOSED_DELIVERABLE_SPECS contain concrete non-placeholder deliverables and templates', () => {
  const expectedIds = [
    'secrets-sprint-workbook',
    'mcp-monetization-skill-pack',
    'funnel-architecture-skill-pack',
  ]

  assert.deepEqual(Object.keys(PROPOSED_DELIVERABLE_SPECS).sort(), [...expectedIds].sort())

  for (const id of expectedIds) {
    const spec = PROPOSED_DELIVERABLE_SPECS[id]
    assert.equal(spec.id, id)
    assert.ok(spec.title.length >= 10)
    assert.ok(spec.summary.length >= 30)
    assert.ok(spec.installTarget.length >= 10)
    assert.ok(spec.sections.length >= 2, `${id} needs >= 2 sections`)
    for (const section of spec.sections) {
      assert.ok(section.heading.length >= 5)
      assert.ok(section.body.length >= 2)
    }
    assert.ok(spec.checklists.length >= 1, `${id} needs >= 1 checklist`)
    assert.ok(spec.checklists[0].items.length >= 3)
    assert.ok(spec.artifactTemplates.length >= 1, `${id} needs >= 1 artifact template`)
    assert.ok(spec.artifactTemplates[0].content.length >= 80)
  }
})

test('renderSecretsMarkdown produces complete Markdown and scopes unlocked proposed specs cleanly', () => {
  const coreOnly = renderSecretsMarkdown()
  assert.match(coreOnly, /^# Agentic Income Secrets/m)
  assert.match(coreOnly, /## Hook & Epiphany Bridge/)
  assert.match(coreOnly, /## Operating Principles/)
  for (const num of ['01', '02', '03', '04', '05', '06']) {
    assert.match(coreOnly, new RegExp(`## Stream ${num}:`))
  }
  assert.doesNotMatch(coreOnly, /## Unlocked Add-On Deliverable:/)

  const allUnlocked = renderSecretsMarkdown({
    unlockedDeliverableIds: [
      'agentic-income-secrets',
      'secrets-sprint-workbook',
      'mcp-monetization-skill-pack',
      'funnel-architecture-skill-pack',
    ],
    customerSummaryLines: ['Core: Agentic Income Secrets ($47)', 'Order Bump: Sprint Workbook ($17)'],
  })
  assert.match(allUnlocked, /## Order Fulfillment Manifest/)
  assert.match(allUnlocked, /- Core: Agentic Income Secrets \(\$47\)/)
  assert.match(allUnlocked, /## Unlocked Add-On Deliverable: First-Dollar Sprint & Stream Selector Workbook/)
  assert.match(allUnlocked, /## Unlocked Add-On Deliverable: Paid MCP & Metered Endpoint Skill Pack/)
  assert.match(allUnlocked, /## Unlocked Add-On Deliverable: Direct-Response Funnel & Offer Ladder Skill Pack/)
  assert.match(allUnlocked, /Template: `stream-scorecard\.md`/)
  assert.match(allUnlocked, /Template: `x402-mpp-humangate\.json`/)
  assert.match(allUnlocked, /Template: `hook-story-offer-outline\.md`/)

  const rawAndRendered = `${JSON.stringify(SECRETS_PLAYBOOK)}\n${JSON.stringify(PROPOSED_DELIVERABLE_SPECS)}\n${allUnlocked}`
  assert.equal(rawAndRendered.includes('\u2014'), false, 'playbook and rendered Markdown must contain zero em-dashes')
  assert.doesNotMatch(rawAndRendered, PLACEHOLDER_TERMS, 'playbook must contain zero placeholder copy')
  assert.doesNotMatch(rawAndRendered, BANNED_PROMISE_PHRASES, 'playbook must contain zero income promises')
  assert.doesNotMatch(rawAndRendered, BANNED_INTERNAL_JARGON, 'playbook must contain zero internal jargon')
  assert.doesNotMatch(rawAndRendered, PRIVATE_OR_LOCAL_PATHS, 'playbook must contain zero local/private paths')
})
