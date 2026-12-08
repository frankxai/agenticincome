export type IncomeStreamId =
  | 'services'
  | 'skill-products'
  | 'partner-systems'
  | 'mcp-endpoints'
  | 'research-continuity'
  | 'vertical-templates'

export type IncomeStreamArchitecture = {
  input: string
  agentWork: string
  humanGate: string
  customerOutput: string
}

export type ScenarioEconomics = {
  label: string
  assumptions: string[]
  monthlyGrossIllustrative: string
  directCostsIllustrative: string
  founderHoursPerMonth: string
  breakevenNote: string
}

export type IncomeStreamChapter = {
  id: IncomeStreamId
  number: '01' | '02' | '03' | '04' | '05' | '06'
  title: string
  subtitle: string
  timeToFirstDollar: string
  maintenanceFloor: string
  priceBand: string
  mechanism: string
  architecture: IncomeStreamArchitecture
  workflowSteps: [string, string, string, string, string]
  scenarioEconomics: ScenarioEconomics
  failureModes: [string, string, string]
  humanGateChecklist: [string, string, string, string]
  recommendedAddons: string[]
}

export type ProposedDeliverableId =
  | 'secrets-sprint-workbook'
  | 'mcp-monetization-skill-pack'
  | 'funnel-architecture-skill-pack'

export type ProposedDeliverableSpec = {
  id: ProposedDeliverableId
  title: string
  summary: string
  installTarget: string
  sections: {
    heading: string
    body: string[]
  }[]
  checklists: {
    title: string
    items: string[]
  }[]
  artifactTemplates: {
    filename: string
    language: string
    content: string
  }[]
}

export type SecretsPlaybook = {
  title: string
  subtitle: string
  updatedAt: string
  epiphanyBridgeStory: {
    hook: string
    backstory: string
    epiphany: string
    newOpportunity: string
  }
  corePrinciples: string[]
  chapters: readonly IncomeStreamChapter[]
}

export const SECRETS_PLAYBOOK: SecretsPlaybook = {
  title: 'Agentic Income Secrets',
  subtitle: 'Six inspectable revenue streams built with AI workflows, clear human gates, and honest economics.',
  updatedAt: '2026-12-08',
  epiphanyBridgeStory: {
    hook: 'Most AI business playbooks fail for the exact same reason: they hand you prompts for content without a real customer path, a billing gate, or a rule for what happens when the model guesses wrong.',
    backstory:
      'When we started assembling agentic workflows for commercial sites, the naive approach was chaining tools together and hoping traffic or clients would appear. What actually worked in production was the opposite: start with one verifiable buyer outcome, put a human signoff in front of money, pricing, and public claims, and turn each repeated delivery step into a versioned asset.',
    epiphany:
      'The real shift is separating the six distinct mechanisms by which an AI-assisted workflow produces buyer value: scoped services, packaged skills, evidence-first partner comparisons, metered MCP endpoints with spend caps, paid research briefings, and deployable vertical templates. Each stream has different cash-flow timing, verification burden, and add-on leverage.',
    newOpportunity:
      'Instead of betting on a single unproven tactic, you can pick the stream that matches your current proof and calendar, build a working customer deliverable in 14 days, and climb a transparent Value Ladder as buyers ask for deeper implementation.',
  },
  corePrinciples: [
    'Principal ownership first: a named person or business owns every repository, merchant account, domain, and customer commitment.',
    'Human-gated money and claims: workflows draft, test, audit, and package; humans approve pricing, outbound messages, spend caps, and live publishing.',
    'Illustrative arithmetic over promises: every financial table names its unit assumptions and starting-near-zero realities.',
    'Asset reuse compounds across tiers: one solved client workflow becomes a reusable skill pack, comparison guide, and deployable template.',
  ],
  chapters: [
    {
      id: 'services',
      number: '01',
      title: 'Productized Agent Services & Scoped Sprints',
      subtitle: 'Fixed-scope implementation sprints where AI workflows accelerate drafting and QA while you own client signoff.',
      timeToFirstDollar: '7 to 21 days from written scope proposal',
      maintenanceFloor: 'Low between sprints; milestone-bounded per engagement',
      priceBand: '$750 to $4,500 per fixed-scope sprint (illustrative B2B range)',
      mechanism:
        'Package one recurring, trust-sensitive workflow such as a quote desk, landing-page audit, or comparison build into a fixed-duration sprint on an isolated git branch. Use AI tools for repository reconnaissance, test scaffolding, and first-draft generation while delivering a human-reviewed Vercel preview and handoff runbook.',
      architecture: {
        input: 'Client process brief, repository access on an isolated branch, and explicit acceptance criteria.',
        agentWork: 'Codebase inspection, draft route or workflow generation, static link checks, and regression test scaffolding.',
        humanGate: 'Principal approves scope boundaries, commercial invoice milestones, security review, and live preview signoff.',
        customerOutput: 'Merged or preview-verified branch, test suite command, decision log, and operating checklist.',
      },
      workflowSteps: [
        'Define one narrow buyer pain point where a 10-day sprint leaves a working repository artifact behind.',
        'Author a written scope contract naming exact deliverables, out-of-scope items, and preview acceptance checks.',
        'Run intake qualification and quote drafting locally using the MIT quote-desk schema before sending proposals.',
        'Build on an isolated feature branch with automated type-check, link-check, and Claims Guard verification.',
        'Deliver a preview URL, walkthrough video, and handoff checklist so the client operates the result without lock-in.',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 2 fixed-scope sprints completed per month at $1,500 each after initial network outreach.',
          'Assumes $120/mo in model, preview hosting, and merchant processing costs.',
          'Early months with zero warm pipeline frequently start at 0 closed sprints until 3 to 5 public proof artifacts exist.',
        ],
        monthlyGrossIllustrative: '$3,000 gross across 2 scoped sprints',
        directCostsIllustrative: '$120/mo tooling + ~3% payment processing fees ($90)',
        founderHoursPerMonth: '28 to 36 hours (scoping, review, client calls, QA)',
        breakevenNote: 'First signed sprint covers annual tooling costs immediately because capital outlay is minimal.',
      },
      failureModes: [
        'Open-ended retainers without written acceptance criteria drift into uncompensated custom consulting.',
        'Letting an automated script push directly to a client production branch without independent human review.',
        'Quoting speed improvements or revenue outcomes instead of verifiable repository deliverables.',
      ],
      humanGateChecklist: [
        'Client owns production domains, git repos, analytics, and payment accounts from day one.',
        'Written scope brief and fixed milestone invoice approved by a human before branch creation.',
        'Automated type-check, lint, and public-claim checks pass on the preview URL before client review.',
        'Explicit handoff notes document residual risks and post-sprint support boundaries.',
      ],
      recommendedAddons: ['pathfinder-skill-addon', 'web-studio-skill-addon', 'claims-guard-pack'],
    },
    {
      id: 'skill-products',
      number: '02',
      title: 'Self-Serve Digital Toolkits & Skill Packages',
      subtitle: 'Packaged Markdown skills, JSON schemas, CLI utilities, and playbooks sold through a fail-closed merchant of record.',
      timeToFirstDollar: '14 to 30 days (build, package, checksum, and wire Polar.sh)',
      maintenanceFloor: '2 to 4 hours per month for version errata and compatibility updates',
      priceBand: '$17 to $147 one-time per pack or bundle',
      mechanism:
        'Extract repeatable workflows from your own builds into portable skill files (SKILL.md, JSON schemas, verification scripts, and worked examples). Keep raw specifications inspectable where appropriate while selling checksummed, versioned bundles with quickstart guides and Polar.sh license or file delivery.',
      architecture: {
        input: 'Solved internal workflow, verified scripts, and buyer-ready problem statement.',
        agentWork: 'Schema validation, SHA-256 manifest generation, documentation formatting, and Claims Guard copy checks.',
        humanGate: 'Principal verifies every promised file exists on disk, tests checkout in sandbox, and flips catalog status to for sale.',
        customerOutput: 'Instant digital download (Markdown, CSV, JSON, or versioned zip) via merchant-of-record receipt.',
      },
      workflowSteps: [
        'Identify a repetitive workflow buyers struggle to wire cleanly (claim auditing, partner tracking, prompt state design).',
        'Package the skill into self-contained files with zero hidden runtime daemons or unverified external dependencies.',
        'Generate a machine-readable MANIFEST.json with exact byte counts and SHA-256 hashes for every file promised on the offer page.',
        'Wire a fail-closed checkout adapter that refuses live charges until catalog status, Polar product ID, and release flag align.',
        'Pair a low-friction core offer ($47) with an actionable workbook bump ($17) and coherent multi-pack upgrade tiers ($79 to $147).',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 1,200 targeted monthly visitors from technical posts or open-source READMEs converting at 1.5% (18 buyers).',
          'Assumes average order value of $62 across core ($47), bump ($17), and bundle upgrades.',
          'Merchant of record (Polar.sh) fee modeled at ~4% + $0.40 per transaction plus EU/global VAT handling.',
        ],
        monthlyGrossIllustrative: '$1,116 gross across 18 digital orders',
        directCostsIllustrative: '~$52 Polar MoR fees + $20 hosting/domain allocation',
        founderHoursPerMonth: '4 to 6 hours (errata, support replies, changelog updates)',
        breakevenNote: 'Distribution depends on search/README proof; cold traffic without proof typically converts near 0%.',
      },
      failureModes: [
        'Promising files on the sales page that are missing or stale inside the delivered archive.',
        'Shipping unvetted income promises on landing pages that trigger merchant-of-record compliance holds.',
        'Double-charging buyers when a bundle includes a pack they already added individually.',
      ],
      humanGateChecklist: [
        'Every file listed in the offer deliverables table matches MANIFEST.json byte-for-byte.',
        'Checkout remains fail-closed until a real sandbox purchase and delivery verification pass.',
        'Refund policy (30-day no-questions via merchant of record) and non-legal-advice boundaries appear above the buy button.',
        'Bundle pricing arithmetic automatically supersedes overlapping standalone add-ons.',
      ],
      recommendedAddons: ['claims-guard-pack', 'abos-pack-bundle', 'funnel-architecture-skill-pack'],
    },
    {
      id: 'partner-systems',
      number: '03',
      title: 'Evidence-First Comparison & Recurring Partner Systems',
      subtitle: 'Honest AI-tool comparisons that earn search intent on frontier names and link recurring-commission tools responsibly.',
      timeToFirstDollar: '30 to 90 days (indexing, verification, and partner approvals)',
      maintenanceFloor: '3 to 5 hours per month verifying commission diffs and dead links',
      priceBand: '15% to 60% recurring partner shares on qualified paid subscriptions',
      mechanism:
        'Frontier model providers rarely pay referral commissions, yet buyers actively search for how to combine them with video, voice, automation, and funnel tools that do offer recurring partner programs. Rank with firsthand test notes, name the best non-affiliate or open-source option first-class, and place inline disclosures beside verified partner links.',
      architecture: {
        input: 'Dated vendor pricing pages, hands-on test runs, and verified partner program terms (data/programs.json).',
        agentWork: 'Content-to-program gap audits (affiliate-audit), network-grouped application drafts (affiliate-ops T1), and disclosure checks.',
        humanGate: 'Publisher tests every recommended tool, accepts network terms, completes tax forms (T3), and approves live link PRs.',
        customerOutput: 'Inspectable buyer comparison guides with verified pricing dates, tradeoffs, and clear non-affiliate alternatives.',
      },
      workflowSteps: [
        'Select one tool category you use in real work (AI coding assistants, voice synthesis, video workflows, or funnel builders).',
        'Run a structured evaluation across at least three tools, logging dated pricing URLs and concrete failure cases.',
        'Include the strongest open-source or zero-commission tool prominently so recommendations never bend to payout size.',
        'Run affiliate-audit to match tested tools against active recurring programs and exclude closed or unverified listings.',
        'Place one plain-language FTC/EU material-connection disclosure above the first partner link and track term drift monthly.',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 12 published comparison pages reaching 4,000 monthly organic readers after 4 to 6 months of indexing.',
          'Assumes 1.2% outbound click-to-paid conversion (48 trial/paid starts) across tools averaging $35/mo subscription at 20% recurring share ($7/mo per active seat).',
          'Models 8% monthly customer churn and zero revenue during months 1 to 2 while domain authority builds.',
        ],
        monthlyGrossIllustrative: '$336/mo cohort value per active 48-seat cohort (compounding only while referrals remain active)',
        directCostsIllustrative: '$25/mo hosting and link-monitoring overhead',
        founderHoursPerMonth: '6 to 10 hours (re-verifying pricing tables and testing new releases)',
        breakevenNote: 'Requires patience during indexing; link-stuffing without hands-on proof fails both search ranking and buyer trust.',
      },
      failureModes: [
        'Publishing stale vendor prices or dead partner programs whose terms changed months earlier.',
        'Recommending an inferior tool solely because its commission rate is higher.',
        'Allowing an automated workflow to submit affiliate applications or accept legal terms without human signoff.',
      ],
      humanGateChecklist: [
        'Every priced table row cites an official vendor pricing URL and an explicit as-of verification date.',
        'FTC 16 CFR Part 255 disclosure appears adjacent to the first outbound partner link.',
        'Publisher personally completes network signup, tax documents (W-9/W-8BEN), and final Submit clicks (T3 boundary).',
        'A named non-affiliate or open-source option is evaluated with equal rigor on every comparison page.',
      ],
      recommendedAddons: ['affiliate-ops-skill-addon', 'stream-pack-01-affiliate', 'claims-guard-pack'],
    },
    {
      id: 'mcp-endpoints',
      number: '04',
      title: 'Agent-Callable MCP & Metered Endpoint Products',
      subtitle: 'Read-only discovery via /api/mcp paired with strictly capped x402 per-request or MPP session billing.',
      timeToFirstDollar: '21 to 45 days (endpoint hardening, HumanGate cap policy, and metered gateway tests)',
      maintenanceFloor: '4 to 8 hours per month monitoring latency, facilitator fees, and cap abuse',
      priceBand: '$0.01 to $0.50 per metered call (x402) or $5 to $25 per capped session (MPP)',
      mechanism:
        'Expose verified datasets, compliance audits, or structured scoring tools over HTTP and Model Context Protocol (MCP) endpoints. Keep public /api/mcp discovery read-only and free of side effects, while routing metered execution through explicit machine-payment admission rules from lib/income-graph/settlement.ts: stablecoin settlement (USDC or EURC), per-request or per-session pricing, recorded facilitator/network costs, and an irreversible HumanGate spend cap.',
      architecture: {
        input: 'Structured request payload from an external AI client or workflow within a declared stablecoin spend budget.',
        agentWork: 'Deterministic schema validation, lookup or compute execution, and itemized usage receipt generation.',
        humanGate: 'HumanGate enforces spendCap.amount and spendCap.period (day or month); only a human can raise caps or enable live settlement.',
        customerOutput: 'Verified JSON response plus signed or logged usage receipt showing unit cost and remaining spend allowance.',
      },
      workflowSteps: [
        'Keep your public /api/mcp surface strictly read-only for catalog discovery, schema inspection, and safe verification tools.',
        'Isolate paid computation behind a separate metered endpoint priced per request (x402) or per session (MPP), never per downloadable file.',
        'Configure settlement metadata in USDC or EURC on an admitted rail (Base, Solana, or Tempo) and log facilitator/network Cost nodes.',
        'Attach an explicit HumanGate enforcing spendCap.amount > 0 and spendCap.period (day or month) so no client wallet drains unattended.',
        'Provide a human fiat checkout alternative (Polar or Stripe) at the same transparent price until machine settlement is attested.',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 25 recurring technical teams each running 400 metered audit calls per month (10,000 calls) at $0.05 per call.',
          'Assumes $0.004 average compute + facilitator/network fee per call ($40/mo direct variable cost).',
          'Assumes read-only /api/mcp discovery remains free to drive initial integration adoption.',
        ],
        monthlyGrossIllustrative: '$500 gross across 10,000 metered requests',
        directCostsIllustrative: '$40 variable compute/network fees + $35 API observability hosting',
        founderHoursPerMonth: '5 to 8 hours (schema versioning, rate-limit tuning, cap audits)',
        breakevenNote: 'Never sell tokens, mints, or uncapped wallets; metered endpoints clear only as utility calls inside HumanGate caps.',
      },
      failureModes: [
        'Leaving an uncapped agent wallet or allowing an AI workflow to raise its own spendCap without HumanGate approval.',
        'Misclassifying downloadable files or subscriptions as machine-payment meters instead of merchant-account goods.',
        'Coupling paid write mutations into a public read-only /api/mcp discovery endpoint.',
      ],
      humanGateChecklist: [
        'Public /api/mcp stays untouched and strictly read-only; metered billing lives on isolated endpoints.',
        'HumanGate enforces non-zero daily or monthly spendCap limits that only a human principal can raise.',
        'Settlement uses USDC or EURC on x402 (per-request) or MPP (per-session) with recorded facilitator costs, never speculative tokens.',
        'Activation of live metered billing waits for attested fiat verification and explicit human release.',
      ],
      recommendedAddons: ['mcp-monetization-skill-pack', 'claims-guard-pack', 'abos-pack-bundle'],
    },
    {
      id: 'research-continuity',
      number: '05',
      title: 'Niche Research Briefs & Paid Registry Continuity',
      subtitle: 'Monthly dated intelligence briefings tracking vendor term drift, sunsets, and buyer switching signals.',
      timeToFirstDollar: '14 to 30 days (first dated issue + subscriber waitlist)',
      maintenanceFloor: '4 to 6 hours per month researching primary sources and publishing the issue',
      priceBand: '$15 to $49 per month recurring subscription',
      mechanism:
        'Individual comparison builders cannot re-audit 30 vendor pricing pages and partner terms every week. Consolidate those primary-source checks into a crisp monthly Markdown briefing (YYYY-MM-BRIEF.md) paired with a structured Q&A intake template. Buyers subscribe to save research hours and avoid broken commercial links.',
      architecture: {
        input: 'Primary vendor changelogs, partner program terms, deprecation notices, and subscriber category questions.',
        agentWork: 'Diff detection against last month registry snapshots, citation formatting, and changelog table assembly.',
        humanGate: 'Editor verifies every cited URL and term change personally and approves the monthly issue release.',
        customerOutput: 'Dated YYYY-MM-BRIEF.md report, commission/pricing diff table, and async Q&A window.',
      },
      workflowSteps: [
        'Pick one fast-moving vertical where pricing or partner terms shift monthly (AI developer tools, creator media stacks, or vertical SaaS).',
        'Publish one inspectable sample brief showing exact date stamps, primary URLs, and three concrete opportunities.',
        'Track structured diffs every 30 days rather than writing generic industry commentary.',
        'Deliver via Polar.sh recurring subscription with instant self-serve portal cancellation and clear first-month refund terms.',
        'Feed anonymized subscriber Q&A questions back into your core comparisons and digital pack roadmap.',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 40 active subscribers paying $19/mo (Private Intel tier) built from free Starter Kit and Blueprint buyers.',
          'Assumes ~5% monthly churn offset by 4 new subscribers per month.',
          'Assumes ~4% + $0.40 Polar.sh subscription processing fees (~$46/mo).',
        ],
        monthlyGrossIllustrative: '$760 gross recurring monthly cohort',
        directCostsIllustrative: '$46 Polar fees + $15 newsletter/brief delivery tooling',
        founderHoursPerMonth: '5 to 7 hours (primary-source diff verification and subscriber Q&A)',
        breakevenNote: 'Continuity works best as OTO 2 after a buyer already owns a core playbook or blueprint.',
      },
      failureModes: [
        'Shipping summary fluff without primary-source URLs or verifiable diff dates.',
        'Over-promising weekly calls or custom research that breaks a 5-hour monthly maintenance ceiling.',
        'Keeping subscribers locked in through dark-pattern cancellation flows instead of a 1-click Polar portal.',
      ],
      humanGateChecklist: [
        'Every term change, sunset notice, and price adjustment includes a primary source URL and verification date.',
        'No predictive market claims or forward-looking expiry promises appear in the brief.',
        'One-click subscription cancellation and 30-day first-month refund terms are stated clearly.',
        'Subscriber Q&A stays async and bounded to the brief scope rather than becoming unpriced consulting.',
      ],
      recommendedAddons: ['affiliate-ops-skill-addon', 'claims-guard-pack', 'private-intel'],
    },
    {
      id: 'vertical-templates',
      number: '06',
      title: 'Deployable Vertical Web Templates & Micro-Workflow Licensing',
      subtitle: 'Production-tested Next.js storefronts, intake desks, and niche micro-apps licensed cleanly to builders.',
      timeToFirstDollar: '21 to 45 days (template extraction, clean-room sanitization, and demo deployment)',
      maintenanceFloor: '3 to 6 hours per month for framework dependency and security updates',
      priceBand: '$49 to $199 per single-organization commercial license',
      mechanism:
        'Once you ship a working niche site or intake app for yourself or a sprint client, strip proprietary brand assets and package the clean architecture as a deployable vertical template (for example: local quote desk, AI tool directory, or digital product funnel). Buyers pay for tested structure, accessibility compliance, and saved engineering weeks.',
      architecture: {
        input: 'Sanitized production codebase, design token contract (DESIGN.md), and automated verification suite.',
        agentWork: 'Dependency audit, secret scanning, responsive layout checks, and installation README generation.',
        humanGate: 'Author audits clean-room license boundaries, removes all private keys or client data, and approves release tag.',
        customerOutput: 'Clean repository archive, config variable template (.env.example), and verification test script.',
      },
      workflowSteps: [
        'Select one working application pattern you already proved in production (never build an untested template from scratch).',
        'Strip all private branding, live keys, and customer data; replace them with a clean `.env.example` and synthetic seed data.',
        'Include a documented DESIGN.md token sheet, mobile-first layout checks, and `pnpm type-check` + `pnpm lint` gates.',
        'Write a crisp single-organization commercial license clarifying what buyers can deploy vs redistribute.',
        'Link the template directly to Stream 01 Implementation Sprints for buyers who want custom installation.',
      ],
      scenarioEconomics: {
        label: 'Illustrative arithmetic scenario (not an earnings guarantee)',
        assumptions: [
          'Assumes 10 template licenses sold per month at $79 each from live demo showcase pages.',
          'Assumes ~4.5% Polar.sh payment processing (~$36/mo) and $20/mo demo preview hosting.',
          'Assumes 15% of template buyers inquire about a scoped customization sprint within 60 days.',
        ],
        monthlyGrossIllustrative: '$790 gross template licensing (excluding downstream sprint inquiries)',
        directCostsIllustrative: '$36 Polar fees + $20 demo hosting',
        founderHoursPerMonth: '4 to 6 hours (Next.js/dependency bumps and install-guide errata)',
        breakevenNote: 'A working live demo page converts far better than static screenshots because buyers can inspect responsiveness directly.',
      },
      failureModes: [
        'Accidentally leaking local paths, private repo links, or `.env` secrets inside template archives.',
        'Shipping broken TypeScript or mobile overflow bugs that trigger immediate refund requests.',
        'Ambiguous licensing that fails to distinguish internal client projects from template redistribution.',
      ],
      humanGateChecklist: [
        'Automated secret scanner and public-surface check confirm zero tokens, local paths, or private URLs.',
        'Template passes clean build, lint, type-check, and 390px/768px/1440px viewport checks before release.',
        'Commercial license text clearly defines allowed deployments and prohibits template resale.',
        'Checkout remains fail-closed until live demo and archive integrity checks pass.',
      ],
      recommendedAddons: ['web-studio-skill-addon', 'funnel-architecture-skill-pack', 'abos-pack-bundle'],
    },
  ],
}

export const PROPOSED_DELIVERABLE_SPECS: Record<ProposedDeliverableId, ProposedDeliverableSpec> = {
  'secrets-sprint-workbook': {
    id: 'secrets-sprint-workbook',
    title: 'First-Dollar Sprint & Stream Selector Workbook',
    summary:
      'Complete 14-day launch sprint worksheet and weighted scoring rubric for selecting one agentic income stream and shipping a verified customer artifact.',
    installTarget: 'Markdown workbook (repo docs/ or personal Notion/Obsidian workspace)',
    sections: [
      {
        heading: 'Part 1: Weighted Stream Selection Scoring Rubric (Score 1 to 5 per Criterion)',
        body: [
          'Score each of the 6 Agentic Income Secrets streams honestly before writing code. Multiply each score by its weight and select the single highest-scoring stream for your next 14-day sprint.',
          'Criterion A (Weight 3x) - Existing Proof & Domain Credibility: Have you personally delivered this workflow or used these tools in real work?',
          'Criterion B (Weight 2x) - Time-to-First-Signal Fit: Can you produce one inspectable customer artifact within your real weekly hours?',
          'Criterion C (Weight 2x) - Buyer Budget Clarity: Can you name three real buyers or channels who already spend money on this problem?',
          'Criterion D (Weight 1x) - Maintenance Ceiling Fit: Does the monthly upkeep fit comfortably inside your ongoing calendar?',
          'Tie-breaker rule: If Stream 01 (Services) and Stream 02 (Skill Products) tie, run one Stream 01 sprint first to harvest real buyer objections, then package Stream 02 from that proven deliverable.',
        ],
      },
      {
        heading: 'Part 2: 14-Day Launch Sprint Execution Plan',
        body: [
          'Days 1-2 (Selection & Contract): Complete the scoring rubric, name one target buyer persona, write your 30-day stop criteria, and lock what is out of scope.',
          'Days 3-5 (Artifact Build): Build the minimum viable customer deliverable (service scope brief + sample branch, 5-file skill pack, 3-tool comparison draft, or capped MCP endpoint).',
          'Days 6-7 (Human Gates & Claims Audit): Run Claims Guard checks, verify zero local paths or unattributed claims, and verify responsive rendering or SHA-256 checksums.',
          'Days 8-10 (Offer Surface & Fail-Closed Checkout): Publish the offer page with Hook-Story-Offer framing, transparent deliverables list, and ready-to-connect or waitlist intake.',
          'Days 11-14 (Direct Outreach & Review): Share the inspectable artifact with 10 qualified builders or channels, log every objection verbatim, and refine the deliverable before scaling.',
        ],
      },
    ],
    checklists: [
      {
        title: 'Pre-Launch Human-Gate Signoff Sheet',
        items: [
          'Legal principal name, support email, and refund terms appear clearly on the offer page.',
          'All financial examples carry explicit "illustrative scenario" labels with named unit assumptions.',
          'Every file or deliverable promised in the copy exists on disk or in verified fulfillment output.',
          'Payment integration runs in tested sandbox or honest waitlist mode until final card verification passes.',
        ],
      },
    ],
    artifactTemplates: [
      {
        filename: 'stream-scorecard.md',
        language: 'markdown',
        content: `# 14-Day Stream Selector Scorecard

- **Builder / Principal:** [Your Name or Company]
- **Weekly Hours Available:** [e.g., 6 hours/week]
- **30-Day Stop Criterion:** [e.g., If 0 qualified buyer conversations after 20 outreach notes, re-scope offer]

| Stream | Proof (x3) | Speed (x2) | Buyer Clarity (x2) | Maintenance Fit (x1) | Weighted Total |
|---|---|---|---|---|---|
| 01 Services | /15 | /10 | /10 | /5 | /40 |
| 02 Skill Packs | /15 | /10 | /10 | /5 | /40 |
| 03 Partner Systems | /15 | /10 | /10 | /5 | /40 |
| 04 MCP Endpoints | /15 | /10 | /10 | /5 | /40 |
| 05 Research Briefs | /15 | /10 | /10 | /5 | /40 |
| 06 Vertical Templates | /15 | /10 | /10 | /5 | /40 |

**Selected Stream for Days 1-14:** [Write one stream only]`,
      },
    ],
  },
  'mcp-monetization-skill-pack': {
    id: 'mcp-monetization-skill-pack',
    title: 'Paid MCP & Metered Endpoint Skill Pack',
    summary:
      'Actionable specification for exposing metered AI capabilities over x402 (per-request) or MPP (capped session) while keeping /api/mcp read-only and enforcing HumanGate spend caps.',
    installTarget: 'Claude Code, Codex, TypeScript MCP servers (aligned with lib/income-graph/settlement.ts)',
    sections: [
      {
        heading: '1. Settlement Admission Contract (x402 & MPP)',
        body: [
          'Per lib/income-graph/settlement.ts, metered machine payments are admitted only when priced per request (x402) or per session (MPP) in an admitted stablecoin (USDC or EURC) on an admitted network (Base, Solana, or Tempo).',
          'Downloadable files, prompt packs, courses, and monthly seats must clear in a standard fiat merchant account (Polar.sh or Stripe), never on a metered machine rail.',
          'Every metered offer must record a non-zero facilitator or network Cost node and provide an equivalent fiat purchase path until machine settlement is attested.',
        ],
      },
      {
        heading: '2. Read-Only /api/mcp Separation & HumanGate Spend Caps',
        body: [
          'Keep your public /api/mcp discovery surface strictly read-only for catalog metadata, schema inspection, and safe verification helpers. Never attach silent payment execution to public discovery tools.',
          'Every metered workflow must include an irreversible human step gated by a HumanGate whose action sets or raises spendCap.amount (> 0) and spendCap.period (day or month).',
        ],
      },
    ],
    checklists: [
      {
        title: 'MCP Monetization Launch & Safety Gate',
        items: [
          'Public /api/mcp tool registry remains read-only and unchanged for free agent discovery.',
          'Metered route sets settlement.rail = "machine-payment", protocol = "x402" | "mpp", asset = "usdc" | "eurc".',
          'HumanGate blocks any agent attempt to raise spendCap.amount or move treasury funds.',
          'Facilitator and network fee Cost node is documented with per-call unit economics.',
        ],
      },
    ],
    artifactTemplates: [
      {
        filename: 'x402-mpp-humangate.json',
        language: 'json',
        content: `{
  "offerId": "metered-audit-endpoint",
  "settlement": {
    "rail": "machine-payment",
    "protocol": "x402",
    "asset": "usdc",
    "chain": "base",
    "unit": "request",
    "pricePerUnitUsd": "0.05",
    "spendCap": {
      "amount": 25,
      "period": "day",
      "owner": "HumanGate:principal-approval-required-to-raise"
    }
  },
  "publicDiscovery": {
    "mcpEndpoint": "/api/mcp",
    "mode": "read-only"
  }
}`,
      },
    ],
  },
  'funnel-architecture-skill-pack': {
    id: 'funnel-architecture-skill-pack',
    title: 'Direct-Response Funnel & Offer Ladder Skill Pack',
    summary:
      'Hook-Story-Offer page wireframe, Value Ladder mapping, OTO/Downsell state rules, and zero-income-promise Claims Guard checklist.',
    installTarget: 'Claude Code, Codex, Next.js App Router conversion flows',
    sections: [
      {
        heading: '1. Hook-Story-Offer Page Structure',
        body: [
          'Hook: Name the specific mechanism gap your buyer faces right now without hype or income guarantees.',
          'Epiphany Bridge Story: Walk through the false start, the structural insight that fixed it, and why the new system reduces trial-and-error.',
          'Value Stack & Offer: List every tangible deliverable with clear standalone value, state who should skip the offer, and attach an actionable Order Bump ($17 to $29) directly beside checkout.',
        ],
      },
      {
        heading: '2. Ethical OTO Upsell & Downsell State Machine',
        body: [
          'Present OTO 1 only after the core offer selection is confirmed, offering a complete bundle that automatically deduplicates any overlapping items already selected.',
          'Only display the OTO 1 Downsell if the buyer explicitly declines OTO 1; never show both OTO 1 and Downsell as simultaneous accepted charges.',
          'Avoid fake countdown timers, fabricated seat scarcity, or hidden recurring checkboxes.',
        ],
      },
    ],
    checklists: [
      {
        title: 'Honest Funnel Claims & UX Audit',
        items: [
          'Zero income promises, zero fabricated urgency timers, and zero hidden recurring charges.',
          'Every offer includes explicit "Who this fits" and "Skip if" boundaries.',
          'Bundle upgrades automatically subtract overlapping standalone items so buyers are never double-charged.',
          'Checkout clearly reports ready-to-connect vs live merchant-of-record status.',
        ],
      },
    ],
    artifactTemplates: [
      {
        filename: 'hook-story-offer-outline.md',
        language: 'markdown',
        content: `# Hook-Story-Offer Blueprint

## 1. Hook
- **Target Buyer:** [Specific builder or founder role]
- **Mechanism Gap:** [Exact failure mode solved without income promises]

## 2. Epiphany Bridge Story
- **Old Way:** [What broke and why]
- **Turning Point:** [Inspectable mechanism that changed outcomes]

## 3. Value Stack & Ladder
- **Tier 0 (Free):** [Lead magnet or MIT schema]
- **Tier 1 (Core + Bump):** [Core Playbook + Sprint Workbook]
- **Tier 2 (Skill Add-Ons):** [Modular packs aligned to chosen stream]
- **Tier 3 (OTO 1 / Continuity):** [Complete Suite or Monthly Intel]
- **Tier 4 (Apex):** [Scoped Implementation Sprint]`,
      },
    ],
  },
}

export type SecretsMarkdownSelection = {
  unlockedDeliverableIds?: readonly string[]
  customerSummaryLines?: readonly string[]
  /**
   * Restrict the export to these chapter numbers. Pre-billing fulfillment ships
   * stream 01 as the inspectable sample; the rest unlock with the paid edition.
   */
  chapterNumbers?: readonly string[]
}

export function getStreamChapter(id: IncomeStreamId): IncomeStreamChapter | undefined {
  return SECRETS_PLAYBOOK.chapters.find((chapter) => chapter.id === id)
}

export function renderSecretsMarkdown(selection?: SecretsMarkdownSelection | readonly string[]): string {
  const unlockedIds = Array.isArray(selection)
    ? new Set<string>(selection)
    : new Set<string>(selection && 'unlockedDeliverableIds' in selection && selection.unlockedDeliverableIds ? selection.unlockedDeliverableIds : ['agentic-income-secrets'])

  const summaryLines =
    !Array.isArray(selection) && selection && 'customerSummaryLines' in selection && selection.customerSummaryLines
      ? selection.customerSummaryLines
      : []

  const chapterNumbers =
    !Array.isArray(selection) && selection && 'chapterNumbers' in selection && selection.chapterNumbers
      ? new Set<string>(selection.chapterNumbers)
      : null

  const lines: string[] = [
    `# ${SECRETS_PLAYBOOK.title}`,
    '',
    `> ${SECRETS_PLAYBOOK.subtitle}`,
    `> Updated: ${SECRETS_PLAYBOOK.updatedAt}`,
    '',
  ]

  if (summaryLines.length > 0) {
    lines.push('## Order Fulfillment Manifest', '')
    for (const entry of summaryLines) {
      lines.push(`- ${entry}`)
    }
    lines.push('')
  }

  lines.push(
    '## Hook & Epiphany Bridge',
    '',
    `**Hook:** ${SECRETS_PLAYBOOK.epiphanyBridgeStory.hook}`,
    '',
    `**Backstory:** ${SECRETS_PLAYBOOK.epiphanyBridgeStory.backstory}`,
    '',
    `**Epiphany:** ${SECRETS_PLAYBOOK.epiphanyBridgeStory.epiphany}`,
    '',
    `**New Opportunity:** ${SECRETS_PLAYBOOK.epiphanyBridgeStory.newOpportunity}`,
    '',
    '## Operating Principles',
    '',
    ...SECRETS_PLAYBOOK.corePrinciples.map((principle) => `- ${principle}`),
    '',
  )

  for (const chapter of SECRETS_PLAYBOOK.chapters) {
    if (chapterNumbers && !chapterNumbers.has(chapter.number)) continue
    lines.push(
      `---`,
      '',
      `## Stream ${chapter.number}: ${chapter.title}`,
      '',
      `${chapter.subtitle}`,
      '',
      `- **Time to first dollar:** ${chapter.timeToFirstDollar}`,
      `- **Maintenance floor:** ${chapter.maintenanceFloor}`,
      `- **Typical price band:** ${chapter.priceBand}`,
      `- **Mechanism:** ${chapter.mechanism}`,
      '',
      '### Architecture',
      `- **Input:** ${chapter.architecture.input}`,
      `- **Agent work:** ${chapter.architecture.agentWork}`,
      `- **Human gate:** ${chapter.architecture.humanGate}`,
      `- **Customer output:** ${chapter.architecture.customerOutput}`,
      '',
      '### 5-Step Execution Workflow',
      ...chapter.workflowSteps.map((step, index) => `${index + 1}. ${step}`),
      '',
      `### ${chapter.scenarioEconomics.label}`,
      `- **Monthly gross (illustrative):** ${chapter.scenarioEconomics.monthlyGrossIllustrative}`,
      `- **Direct costs (illustrative):** ${chapter.scenarioEconomics.directCostsIllustrative}`,
      `- **Founder hours/month:** ${chapter.scenarioEconomics.founderHoursPerMonth}`,
      `- **Breakeven note:** ${chapter.scenarioEconomics.breakevenNote}`,
      ...chapter.scenarioEconomics.assumptions.map((assumption) => `- Assumption: ${assumption}`),
      '',
      '### Failure Modes to Prevent',
      ...chapter.failureModes.map((mode) => `- ${mode}`),
      '',
      '### Human-Gate Checklist',
      ...chapter.humanGateChecklist.map((item) => `- [ ] ${item}`),
      '',
      `**Recommended Add-Ons:** ${chapter.recommendedAddons.join(', ')}`,
      '',
    )
  }

  if (chapterNumbers) {
    const locked = SECRETS_PLAYBOOK.chapters.filter((chapter) => !chapterNumbers.has(chapter.number))
    if (locked.length > 0) {
      lines.push(
        '---',
        '',
        '## The other streams, unlocked with the playbook',
        '',
        ...locked.map(
          (chapter) =>
            `- **Stream ${chapter.number}: ${chapter.title}.** ${chapter.subtitle} Time to first dollar: ${chapter.timeToFirstDollar}. Price band: ${chapter.priceBand}.`,
        ),
        '',
        'This preview file carries stream 01 in full. The remaining chapters, their architecture tables, workflows, labeled economics, failure modes and gate checklists ship with the paid edition.',
        '',
      )
    }
  }

  const proposedIds: ProposedDeliverableId[] = [
    'secrets-sprint-workbook',
    'mcp-monetization-skill-pack',
    'funnel-architecture-skill-pack',
  ]

  for (const proposedId of proposedIds) {
    if (!unlockedIds.has(proposedId)) continue
    const spec = PROPOSED_DELIVERABLE_SPECS[proposedId]
    lines.push(`---`, '', `## Unlocked Add-On Deliverable: ${spec.title}`, '', spec.summary, '')
    lines.push(`- **Install target:** ${spec.installTarget}`, '')
    for (const section of spec.sections) {
      lines.push(`### ${section.heading}`, '')
      for (const paragraph of section.body) {
        lines.push(paragraph, '')
      }
    }
    for (const checklist of spec.checklists) {
      lines.push(`### ${checklist.title}`, '')
      for (const item of checklist.items) {
        lines.push(`- [ ] ${item}`)
      }
      lines.push('')
    }
    for (const tpl of spec.artifactTemplates) {
      lines.push(`### Template: \`${tpl.filename}\``, '', `\`\`\`${tpl.language}`, tpl.content, '```', '')
    }
  }

  return lines.join('\n')
}
