import { catalogRefusal, checkoutRelease, findCatalogProduct } from './polar.ts'

export type OfferStage = 'entry' | 'pack' | 'system' | 'continuity'

export type Offer = {
  slug: string
  tier: string
  ladderStage: OfferStage
  title: string
  shortTitle: string
  price: string
  summary: string
  promise: string
  cta: string
  audience: string
  firstWin: string
  deliverables: string[]
  outcomes: string[]
  proof: string[]
  support: string
  upgradePath: string
  deliveryPath: string
  checkoutOutcome: string
  refundPolicy: string
  receiptInstruction: string
  accessMode?: 'scope-first'
  checkout: {
    provider: 'internal' | 'external'
    envKey?: string
    /** When set, a checkout link on any other host is refused. */
    host?: string
    fallback: 'delivery' | 'request-access'
    /**
     * Label shown once Polar checkout is live for this offer (see lib/polar.ts).
     * `cta` above stays the pre-checkout, request-access wording; this replaces
     * it only when the server confirms a real checkout exists.
     */
    buyLabel?: string
  }
}

export const offers: Offer[] = [
  {
    slug: 'starter-kit',
    tier: 'Free entry',
    ladderStage: 'entry',
    title: 'Income Flywheel Starter Kit',
    shortTitle: 'Starter Kit',
    price: 'Free',
    summary: 'The first loop: pick a category, structure an inspectable comparison, route a recurring payer, and capture an owned subscriber.',
    promise: 'Leave in 30 minutes with one buildable comparison path and the exact checklist for turning it into an owned revenue loop.',
    cta: 'Open starter kit',
    audience: 'Builders who want to prove one honest revenue loop before buying a template or joining a membership.',
    firstWin: 'Choose one AI-tool category, one comparison shape, one recurring-payer route, and one email capture checklist.',
    deliverables: [
      'First-loop Markdown playbook',
      'Recurring-payer shortlist criteria',
      'Comparison-page outline with non-affiliate slot',
      'Email capture checklist',
      '30-minute execution sprint',
    ],
    outcomes: [
      'A category you have tested firsthand and can write about honestly',
      'A comparison structure that leads with criteria and tradeoffs',
      'A disclosure-safe route to recurring tools',
      'Your first workflow-specific email capture',
    ],
    proof: [
      'Built from the same catalog schema that powers /tools.',
      'Applies the recommendation-first rule before any payout route.',
      'Delivered immediately on-site with a direct Markdown download.',
    ],
    support: 'Self-serve. Run the 30-minute sprint first, then inspect paid packs only when you want pre-built templates.',
    upgradePath: 'Next, check your page with the free Claims Guard. The Blueprint (€65) compares three routes on your numbers and prints a dated plan.',
    deliveryPath: '/delivery/starter-kit',
    checkoutOutcome: 'The checkout route opens the Starter Kit delivery page immediately with zero payment step.',
    refundPolicy: 'Free product. No payment or refund flow required.',
    receiptInstruction: 'No receipt needed; the kit is available on-site and as a direct Markdown download.',
    checkout: {
      provider: 'internal',
      fallback: 'delivery',
    },
  },
  {
    slug: 'vibe-os-pack',
    tier: 'Free kit',
    ladderStage: 'pack',
    title: 'Vibe OS Pack',
    shortTitle: 'Vibe OS Pack',
    price: 'Free',
    summary: 'Name a mood such as deep focus or workout. It writes a Suno prompt with a tempo, a key and instruments, and can mix tones on your computer.',
    promise: 'Turn the mood you want into a music prompt you can paste into Suno.',
    cta: 'Download Vibe OS',
    audience: 'Creators, producers, and builders using Suno or local Python audio scripts who want repeatable prompt structure and acoustic layering.',
    firstWin: 'Run the prompt generator for deep focus and paste the result into Suno.',
    deliverables: [
      'START-HERE.md: the first command to run',
      'Three guides for writing Suno prompts, usable by Claude Code',
      'tools/vibe-prompt-generator.py: turns a mood into a prompt',
      'A mixer and two tone generators in Python',
      'Research notes with sources, and two example sessions',
    ],
    outcomes: [
      'The same prompt structure every time',
      'Tempo, key and instruments chosen for the mood you name',
      'Your music mixed with tones on your own computer',
      'Research notes that say where the evidence is weak',
    ],
    proof: [
      'The source is public in frankxai/vibe-os under the FSL-1.1 licence.',
      'The zip holds the exact files listed on this page.',
      'It makes no medical or therapeutic claim. Suno makes the music and may charge you.',
    ],
    support: 'Self-serve. The start guide has the commands. You need your own Suno account to make the music.',
    upgradePath: 'When you publish your music, use the free Claims Guard on the page that sells it.',
    deliveryPath: '/downloads/vibe-os-pack.zip',
    checkoutOutcome: 'The download starts at once. There is no payment and no form.',
    refundPolicy: 'Free. There is nothing to refund.',
    receiptInstruction: 'No receipt is needed. Keep the zip file, or download it again here.',
    checkout: {
      provider: 'internal',
      fallback: 'delivery',
    },
  },
  {
    slug: 'claims-guard-pack',
    tier: 'Free kit',
    ladderStage: 'pack',
    title: 'Claims Guard Pack',
    shortTitle: 'Claims Guard Pack',
    price: 'Free',
    summary: 'Checks a sales page for risky promises, numbers with no source, stock phrases and a missing next step. It runs on your computer or inside your AI tool.',
    promise: 'Find the claims you cannot support before you publish the page. It reports them, and you decide what to change.',
    cta: 'Download Claims Guard',
    audience: 'Founders, writers and small teams who publish sales pages, posts and emails and want a second look before they go out.',
    firstWin: 'Run it on the page written to fail, then on one page of your own.',
    deliverables: [
      'START-HERE.md: the commands to run and where to put the files',
      'SKILL.md: the five checks, for Claude, Codex, Cursor and similar tools',
      'scripts/claims-guard.mjs: the same checks as a command, with nothing else to install',
      'Two test pages, one that passes and one written to fail',
      'ci/claims-guard.yml: runs the check on every change in GitHub',
    ],
    outcomes: [
      'A list of every risky phrase with its line number',
      'Numbers without a source marked before a reader asks',
      'Paid links that lack a disclosure marked',
      'The same check for every page you publish',
    ],
    proof: [
      'The source is public in frankxai/agentic-business-os under the MIT licence.',
      'The zip holds the exact files listed on this page.',
      'It is an editing check and never legal advice.',
    ],
    support: 'Self-serve. The start guide has the commands. Report a fault on the public GitHub repository.',
    upgradePath: 'It is also in the four-pack bundle, which is free too.',
    deliveryPath: '/downloads/claims-guard-pack.zip',
    checkoutOutcome: 'The download starts at once. There is no payment and no form.',
    refundPolicy: 'Free. There is nothing to refund.',
    receiptInstruction: 'No receipt is needed. Keep the zip file, or download it again here.',
    checkout: {
      provider: 'internal',
      fallback: 'delivery',
    },
  },
  {
    slug: 'blueprint',
    tier: 'Paid kit',
    ladderStage: 'system',
    title: 'Agentic Income Blueprint',
    shortTitle: 'Blueprint',
    price: '€65',
    summary: 'A desk in your browser that compares three ways to be paid for what you know, prints a dated plan, and helps you test, publish and price the first one.',
    promise: 'Find the income stream that fits your hours, then plan the first one.',
    cta: 'See the Blueprint',
    audience: 'Someone with a skill, a few hours a week and nothing on sale yet.',
    firstWin: 'Put in your hours and prices, choose a route and print a one-page plan with every date on it.',
    deliverables: [
      'A browser desk: plan, compare, check a page, choose partners and price an offer',
      'A handbook of seven short guides, as a PDF and a web page',
      'Two finished tool comparisons with raw results and the scripts to repeat them',
      'Twelve partner records with terms, sources and the day each was read',
      'A rehearsal of 27 checkout situations for your delivery code',
      'Templates for a plan, a comparison, an offer and your stop rules',
    ],
    outcomes: [
      'One route chosen on your own numbers',
      'A printed plan with dates and a day to decide',
      'A comparison page that shows its sources',
      'A price that covers tax, fees, refunds and your time',
    ],
    proof: [
      'The pictures on the page come from the real desk.',
      'Raw results for both comparisons are in the package.',
      'Every sum uses numbers you can see and change. We do not promise income.',
    ],
    support: 'Broken files and corrections. Consulting is separate.',
    upgradePath: 'When you know what to sell and want the page built, see the page sprint.',
    deliveryPath: '/delivery/blueprint',
    checkoutOutcome: 'Whop takes the payment and gives you the download in your account.',
    refundPolicy: 'We refund you in full within 30 days of purchase, even if you have downloaded the files. Write to the address on your receipt.',
    receiptInstruction: 'Keep your Whop receipt.',
    checkout: {
      provider: 'external',
      envKey: 'AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL',
      host: 'whop.com',
      fallback: 'request-access',
      buyLabel: 'Get the Blueprint',
    },
  },
  {
    slug: 'abos-pack-bundle',
    tier: 'Free kit',
    ladderStage: 'system',
    title: 'Agentic Business OS Pack Bundle',
    shortTitle: 'ABOS Pack Bundle',
    price: 'Free',
    summary: 'Four sets of plain text files and small scripts that give your AI tools your plans, costs, design rules and weekly routine.',
    promise: 'Give Claude Code, Codex and similar tools the facts about your business, in files you own and can read.',
    cta: 'Download the four packs',
    audience: 'Solo founders and small teams who already work with an AI coding tool and want it to follow their rules.',
    firstWin: 'Pick one folder, add it to your tool and use it on one real task this week.',
    deliverables: [
      'Claims Guard: checks a page for risky promises and numbers with no source',
      'Business Intelligence: keeps decisions, offers and tool costs in one place',
      'Design Contract: writes down how your pages should look',
      'Weekly Rhythm: plans Monday and reviews Friday, three things at most',
      'START-HERE.md and a check that every file arrived intact',
    ],
    outcomes: [
      'Your AI tool stops asking for the same background twice',
      'Decisions and tool costs stay in files you can search',
      'Every tool follows the same design rules',
      'A short plan on Monday and an honest review on Friday',
    ],
    proof: [
      'The source is public in frankxai/agentic-business-os under the MIT licence.',
      'Plain Markdown, JSON and small scripts that run on your computer.',
      'The zip holds the exact files listed on this page.',
    ],
    support: 'Self-serve. The start guide has the commands. Report a fault on the public GitHub repository.',
    upgradePath: 'When you want these rules set up in your own code with your team, ask for a proposal.',
    deliveryPath: '/downloads/abos-pack-bundle.zip',
    checkoutOutcome: 'The download starts at once. There is no payment and no form.',
    refundPolicy: 'Free. There is nothing to refund.',
    receiptInstruction: 'No receipt is needed. Keep the zip file, or download it again here.',
    checkout: {
      provider: 'internal',
      fallback: 'delivery',
    },
  },
  {
    slug: 'agent-team-pro',
    tier: 'Production crew',
    ladderStage: 'system',
    title: 'Agent Team Pro',
    shortTitle: 'Agent Team Pro',
    price: '$129',
    summary: 'Multi-agent role specifications, bounded loop contracts, and independent reviewer gates extending the public skill pack into a multi-branch build workflow.',
    promise: 'Structure scout, builder, and independent-reviewer roles with explicit human money gates, stop budgets, and 12 months of release updates.',
    cta: 'Join Agent Team Pro waitlist',
    audience: 'Technical builders already running the free public skill pack who want isolated git worktree workflows and reviewer contracts.',
    firstWin: 'Configure one builder and independent-reviewer loop with explicit iteration budgets and human-gated publish rules.',
    deliverables: [
      'Role profiles for scout, builder, copy auditor, and reviewer',
      'Bounded loop contracts with iteration and elapsed-time ceilings',
      'Git worktree isolation and pre-merge verification checklists',
      '12 months of tagged release updates via Polar license key',
      'Architecture and boundary specification (PRODUCT.md)',
    ],
    outcomes: [
      'Clear separation between write branches and independent review',
      'Hard fail-closed boundaries around billing, DNS, and external sends',
      'Repeatable draft-PR verification before any production merge',
      'Structured handoff notes across sessions and coding tools',
    ],
    proof: [
      'Extends the public MIT skill contract in frankxai/agentic-income-skills.',
      'Labeled transparently in catalog.json as payload in assembly so checkout cannot open prematurely.',
      'Sells workflow machinery and templates rather than guaranteed financial outcomes.',
    ],
    support: '12 months of packaged updates once released, plus repository issue support for licensed buyers.',
    upgradePath: 'Request an Implementation Sprint if your team wants custom multi-agent workflows built and verified in your repository.',
    deliveryPath: '/offers/agent-team-pro#request-access',
    checkoutOutcome: 'Payload is currently in assembly and checkout is disabled. Joining the waitlist notifies you when v1.0 ships.',
    refundPolicy: 'No checkout is open today. Upon release, backed by our standard 30-day no-questions Polar refund.',
    receiptInstruction: 'No payment or receipt exists until v1.0 assembly completes and Polar checkout opens.',
    checkout: {
      provider: 'external',
      envKey: 'AGENTIC_INCOME_AGENT_TEAM_PRO_CHECKOUT_URL',
      fallback: 'request-access',
      buyLabel: 'Get Agent Team Pro',
    },
  },
  {
    slug: 'private-intel',
    tier: 'Monthly briefing',
    ladderStage: 'continuity',
    title: 'Private Intel',
    shortTitle: 'Private Intel',
    price: '$19/mo',
    summary: 'Monthly research briefings tracking affiliate commission diffs, sunset notices, new recurring AI programs, and comparison niches worth testing.',
    promise: 'Keep your recurring-payer ledger and comparison roadmap current each month without re-auditing dozens of partner terms from scratch.',
    cta: 'Request member access',
    audience: 'Publishers running active comparison pages or tool directories who want dated term-change diffs before quarterly public updates.',
    firstWin: 'Spot commission changes, cookie-window updates, or broken partner routes from one dated monthly Markdown brief.',
    deliverables: [
      'Monthly dated YYYY-MM-BRIEF.md research report',
      'Verified commission-rate and cookie-window diff table',
      'New recurring-payer shortlist additions and removals',
      'Three researched comparison opportunities with buyer-intent notes',
      'Async subscriber Q&A window',
    ],
    outcomes: [
      'Faster detection of partner-program term changes',
      'Grounded topic selection backed by documented buyer switching friction',
      'Fewer dead links or outdated commission disclosures on live pages',
      'Steady monthly review cadence',
    ],
    proof: [
      'Extends the verified affiliate catalog that powers /tools.',
      'Every brief entry carries a verification date and primary-source link.',
      'Prepared for recurring Polar subscription management with one-click portal cancellation.',
    ],
    support: 'Monthly brief delivery and async Q&A window. Done-for-you page builds are not included.',
    upgradePath: 'Pair with Implementation Sprint when you want a dedicated comparison or product surface engineered end-to-end.',
    deliveryPath: '/delivery/private-intel',
    checkoutOutcome: 'When recurring checkout is connected on Polar, subscribers route directly to the Private Intel delivery desk.',
    refundPolicy: 'Cancel anytime from the payment provider customer portal. If the first month was not useful, reply within 30 days for a full refund.',
    receiptInstruction: 'Keep the provider receipt and use the delivery desk to confirm monthly brief and Q&A access.',
    checkout: {
      provider: 'external',
      envKey: 'AGENTIC_INCOME_PRIVATE_INTEL_CHECKOUT_URL',
      fallback: 'request-access',
      buyLabel: 'Start Private Intel',
    },
  },
  {
    slug: 'implementation-sprint',
    tier: 'Agent-as-a-Service',
    ladderStage: 'continuity',
    title: 'Revenue System Implementation Sprint',
    shortTitle: 'Implementation Sprint',
    price: 'From €4,500',
    summary: 'One offer page planned, written, built and tested in your own repository in ten days. You agree the scope and the final price in writing first. Prices exclude VAT.',
    promise: 'Get one offer page built in ten days, and keep everything we make.',
    cta: 'See the ten days',
    audience: 'Founder-led teams with domain expertise or an existing audience who want a working product surface built and verified rather than a slide deck.',
    firstWin: 'A written scope brief: customer job, commercial model, evidence standard, system boundary, delivery plan, and explicit stop conditions.',
    deliverables: [
      'A written scope and a cost sheet',
      'The page plan and its copy',
      'Working code with tests, in your repository',
      'A live preview, checked on phone and desktop',
      'Decisions, open points and a weekly care checklist',
    ],
    outcomes: [
      'One concrete customer path built in your own codebase',
      'A reviewable implementation your team can operate independently',
      'Inline disclosures, instrumentation boundaries, and proof near claims',
      'A clear go or no-go decision after inspecting the live preview',
    ],
    proof: [
      'The public skills repository exposes the underlying operating method.',
      'The deployable template and live routing directory show working components of the system.',
      'Every sprint is gated by repository checks, preview inspection, and written handoff.',
    ],
    support: 'Support and iteration boundaries are agreed in writing inside the scoped plan before any work begins.',
    upgradePath: 'Operate the system independently with our MIT skills, or package your workflow into a repeatable digital product.',
    deliveryPath: '/offers/implementation-sprint#request-access',
    checkoutOutcome: 'No payment is taken on this site. Send a project enquiry to discuss deliverables and acceptance checks.',
    refundPolicy: 'No checkout is active on-site for this service. Any commercial agreement states milestones, acceptance, and cancellation terms upfront.',
    receiptInstruction: 'No receipt is issued until a separate written scope and invoice are agreed.',
    accessMode: 'scope-first',
    checkout: {
      provider: 'internal',
      fallback: 'request-access',
    },
  },
]

export function getOffer(slug: string): Offer | undefined {
  return offers.find((offer) => offer.slug === slug)
}

export function checkoutPath(offer: Offer): string {
  return `/api/checkout?offer=${offer.slug}`
}

/**
 * The static checkout link for an offer, or null. Static links point at a live
 * checkout, so they open only on CHECKOUT_RELEASE=live (lib/polar.ts),
 * and an offer backed by a catalog product also needs the catalog to permit
 * the sale. A link pasted into the environment cannot open checkout alone.
 */
export function checkoutUrl(offer: Offer): string | null {
  if (!offer.checkout.envKey) return null
  if (checkoutRelease() !== 'live') return null
  const product = findCatalogProduct(offer.slug)
  if (product && catalogRefusal(product)) return null
  const value = process.env[offer.checkout.envKey]
  if (!value) return null

  try {
    const url = new URL(value)
    if (offer.checkout.host && url.hostname !== offer.checkout.host) return null
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}
