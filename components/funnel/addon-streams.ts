/**
 * Presentation-only mapping: which skill packs fit each of the six streams.
 * The ids are the catalogue's skill_addon ids, nobody is removed from the
 * order state, and the rest stay available under "Browse all add-ons".
 * Fit lines are short restatements of each catalogue tagline and deliverable.
 */

export type StreamKey =
  | 'services'
  | 'skill-products'
  | 'partner-systems'
  | 'mcp-endpoints'
  | 'research-continuity'
  | 'vertical-templates'

export type StreamChoice = {
  id: StreamKey
  number: string
  label: string
  chip: string
  note: string
  addonIds: readonly string[]
}

export const STREAM_CHOICES: readonly StreamChoice[] = [
  {
    id: 'services',
    number: '01',
    label: 'Productized services and scoped sprints',
    chip: 'Services',
    note: 'Fixed scope, a preview a client can inspect, and a handoff note.',
    addonIds: ['pathfinder-skill-addon', 'web-studio-skill-addon'],
  },
  {
    id: 'skill-products',
    number: '02',
    label: 'Self-serve toolkits and skill packs',
    chip: 'Skill packs',
    note: 'Files, a manifest and a buy button, with a gate in front of publishing.',
    addonIds: ['funnel-architecture-skill-pack', 'claims-guard-pack', 'abos-pack-bundle'],
  },
  {
    id: 'partner-systems',
    number: '03',
    label: 'Comparison pages and partner systems',
    chip: 'Partner systems',
    note: 'Dated comparisons, disclosed links, and packets a person submits.',
    addonIds: ['affiliate-ops-skill-addon', 'stream-pack-01-affiliate'],
  },
  {
    id: 'mcp-endpoints',
    number: '04',
    label: 'Metered endpoints and agent-callable tools',
    chip: 'Metered endpoints',
    note: 'A schema, a spend cap, and a receipt for each metered call.',
    addonIds: ['mcp-monetization-skill-pack'],
  },
  {
    id: 'research-continuity',
    number: '05',
    label: 'Research briefs and registry continuity',
    chip: 'Briefings',
    note: 'A dated brief with a source URL on every changed line.',
    addonIds: ['claims-guard-pack'],
  },
  {
    id: 'vertical-templates',
    number: '06',
    label: 'Vertical templates and workflow licensing',
    chip: 'Templates',
    note: 'A clean repository archive with keys and client data removed.',
    addonIds: ['web-studio-skill-addon', 'funnel-architecture-skill-pack', 'claims-guard-pack'],
  },
]

export const ADDON_FIT: Record<string, string> = {
  'claims-guard-pack': 'Five gates before anything goes public with your name on it.',
  'abos-pack-bundle': 'Four governance packs installed as plain text in your repository.',
  'pathfinder-skill-addon': 'Eight-step route choice and a seven-day proof plan.',
  'web-studio-skill-addon': 'A web delivery workspace with release evidence checks.',
  'affiliate-ops-skill-addon': 'Audits partner links and prepares packets a person submits.',
  'vibe-os-pack': 'Suno prompt skills and local audio utilities for music packs.',
  'stream-pack-01-affiliate': 'A comparison publication template with dated evidence.',
  'mcp-monetization-skill-pack': 'x402 and metered endpoint contracts with spend caps.',
  'funnel-architecture-skill-pack': 'An offer ladder and funnel wireframe with claim gates.',
}

/** Free or separately sold assets that are not in this order's selection. */
export const OTHER_ASSET_IDS = ['starter-kit', 'agentic-income-skills-core', 'blueprint'] as const

export const OTHER_ASSET_NOTE: Record<string, string> = {
  'starter-kit': 'A free first loop, delivered on site.',
  'agentic-income-skills-core': 'Open MIT schemas and a local quote desk.',
  blueprint: 'The seven-file git desk, included in the optional bundle.',
}

export function fitFor(addonId: string): string {
  return ADDON_FIT[addonId] ?? 'Inspect the pack before you add it.'
}
