export function trialResult(blueprint: boolean, score: number, missing: boolean, fixed: boolean) {
  if (!blueprint) {
    return {
      decision: fixed ? 'Review on mobile before release.' : 'Hold for disclosure.',
      followUp: 'Open the draft at phone width. Check that the disclosure appears before the link and accurately describes the relationship.',
    }
  }
  if (missing || !Number.isInteger(score) || score < 0 || score > 8) {
    return {
      decision: 'Hold both recommendations.',
      followUp: 'Recover the test log or rerun the same eight fixes before choosing a tool.',
    }
  }
  if (score === 7) {
    return {
      decision: 'Tie. Test another batch.',
      followUp: 'Pick a harder task in advance. Run it on both tools before testing demand.',
    }
  }
  return {
    decision: score > 7 ? 'Choose Cedar for this batch.' : 'Choose Ash for this batch.',
    followUp: 'Offer a sample patch guide to ten developers. After 30 days, stop if fewer than three ask for the full guide.',
  }
}

export const disclosure = 'I earn a commission if you purchase through this link.'

export function claimExample(fixed: boolean) {
  return [
    '## Tool guide',
    fixed ? disclosure : 'Missing visible disclosure • Hold this link',
    fixed ? '[Get this tool](https://example.com/?affiliate=sponsor)' : 'Link under review `https://example.com/?affiliate=sponsor`',
  ]
}
