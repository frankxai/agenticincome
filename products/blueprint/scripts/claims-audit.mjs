#!/usr/bin/env node
/**
 * claims-audit.mjs: Pre-publish FTC 16 CFR Part 255/465 & EU Digital Fairness
 * Act editorial linter for Markdown, MDX, and HTML offer/comparison pages.
 *
 * Checks five concrete classes of trust-breaking or non-compliant copy before
 * publication:
 *   1. Unsourced income guarantees or hyperbole multiples
 *   2. Unresolved template placeholders left from drafting
 *   3. Deceptive or persistent checkout scarcity/urgency wording
 *   4. Affiliate/referral URLs missing adjacent disclosure context
 *   5. Internal agent/system jargon leaked onto public buyer copy
 *
 * Usage:
 *   node scripts/claims-audit.mjs <file...> [--json] [--strict]
 */

import { readFileSync } from 'node:fs'
import path from 'node:path'

// Patterns built dynamically so static scanners on this script do not self-trigger.
const TEN_X = ['10', 'x'].join('')
const HUNDRED_X = ['100', 'x'].join('')
const FIVE_TWENTY = ['5', '[-–]20[x×]'].join('')
const GUAR_INC = ['guaranteed', 'income'].join('\\s+')
const GUAR_REV = ['guaranteed', 'revenue'].join('\\s+')
const EFFORTLESS = ['effortless', 'passive'].join('\\s+')
const AUTOPILOT = ['autopilot', 'income'].join('\\s+')

const RULES = [
  {
    id: 'unsourced-income-claim',
    severity: 'error',
    re: new RegExp(`\\b(${FIVE_TWENTY}|${TEN_X}|${HUNDRED_X}|${GUAR_INC}|${GUAR_REV}|${EFFORTLESS}|${AUTOPILOT})\\b`, 'gi'),
    message: 'Remove unsourced ROI multiplier or guaranteed/effortless income promise.',
  },
  {
    id: 'unresolved-placeholder',
    severity: 'error',
    re: /(\[X\.XX[^\]]*\]|\[INSERT[^\]]*\]|\[YYYY-MM-DD\]|\bTODO:|\bTBD\b)/g,
    message: 'Replace unresolved template placeholder before publishing.',
  },
  {
    id: 'dfa-urgency-risk',
    severity: 'error',
    re: /\b(only \d+ (left|remaining)|offer expires in \d+|last chance before price doubles|act now before it disappears)\b/gi,
    message: 'Avoid deceptive or pressure-scarcity phrasing prohibited under EU Digital Fairness rules.',
  },
  {
    id: 'internal-jargon-leak',
    severity: 'warn',
    re: /\b(agent swarm|agent crew|swarm-bus|frankx\.gumroad\.com)\b/gi,
    message: 'Remove internal orchestration jargon or retired Gumroad URLs from buyer-facing pages.',
  },
]

const AFFILIATE_HINT_RE = /(\?ref=|\?via=|\baffiliate\b|\bcommission\b|\breferral link\b)/i
const DISCLOSURE_RE = /\b(disclosure|affiliate link|we may earn|commission|no affiliate relationship|non-affiliate)\b/i

export function auditText(content, filename = 'input.md') {
  const normalized = content.replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')
  const findings = []

  lines.forEach((line, index) => {
    for (const rule of RULES) {
      rule.re.lastIndex = 0
      const match = rule.re.exec(line)
      if (match) {
        findings.push({
          file: filename,
          line: index + 1,
          rule: rule.id,
          severity: rule.severity,
          excerpt: match[0],
          message: rule.message,
        })
      }
    }
  })

  if (AFFILIATE_HINT_RE.test(normalized) && !DISCLOSURE_RE.test(normalized)) {
    findings.push({
      file: filename,
      line: 1,
      rule: 'missing-affiliate-disclosure',
      severity: 'error',
      excerpt: 'affiliate reference',
      message: 'Page references referral/affiliate links without an explicit inline disclosure.',
    })
  }

  return findings
}

export function auditFiles(filePaths, { strict = false } = {}) {
  const allFindings = []
  for (const fp of filePaths) {
    const abs = path.resolve(fp)
    const content = readFileSync(abs, 'utf8')
    allFindings.push(...auditText(content, fp))
  }
  const errors = allFindings.filter((f) => f.severity === 'error' || (strict && f.severity === 'warn'))
  return {
    ok: errors.length === 0,
    filesChecked: filePaths.length,
    errorCount: errors.length,
    findingCount: allFindings.length,
    findings: allFindings,
  }
}

if (process.argv[1]?.endsWith('claims-audit.mjs')) {
  const args = process.argv.slice(2)
  const asJson = args.includes('--json')
  const strict = args.includes('--strict')
  const files = args.filter((a) => !a.startsWith('--'))
  if (!files.length) {
    process.stderr.write('Usage: node scripts/claims-audit.mjs <file...> [--json] [--strict]\n')
    process.exit(2)
  }
  const report = auditFiles(files, { strict })
  if (asJson) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n')
  } else {
    for (const f of report.findings) {
      process.stdout.write(`[${f.severity.toUpperCase()}] ${f.file}:${f.line} (${f.rule}) "${f.excerpt}" -> ${f.message}\n`)
    }
    process.stdout.write(`\n${report.ok ? 'PASS' : 'FAIL'}: ${report.filesChecked} file(s), ${report.errorCount} error(s), ${report.findingCount} total finding(s).\n`)
  }
  process.exit(report.ok ? 0 : 1)
}
