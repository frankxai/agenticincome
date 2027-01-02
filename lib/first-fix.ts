import type { ServiceId } from './services.ts'

/**
 * Two answers in, one priority and one ready-made file out. Pure: no IO, no env, no randomness,
 * so the page, a shared link and the tests agree. The rules are fixed. No AI writes the result.
 */

export const NEEDS = [
  { id: 'page', label: 'A page that gets more enquiries', detail: 'Your website, an offer or a landing page.' },
  { id: 'code', label: 'Developers who build safely with AI', detail: 'Claude Code, Codex, Cursor or similar.' },
  { id: 'work', label: 'Less repeated work for my team', detail: 'Answers, reports, content or data entry.' },
] as const

export type Need = (typeof NEEDS)[number]['id']
type Step = { title: string; detail: string; minutes: number }
type Case = {
  id: string
  label: string
  detail: string
  headline: string
  why: string
  steps: [Step, Step, Step]
  /** The part of the file that belongs to this answer. */
  note: [string, string, string]
  /** The next step we recommend, and the reason, in the visitor's own terms. */
  next: 'self' | ServiceId
  because: string
}

export const ASK: Record<Need, string> = {
  page: 'What happens on that page now?',
  code: 'How does your team use AI now?',
  work: 'Which work comes back most?',
}

export const CASES: Record<Need, Case[]> = {
  page: [
    {
      id: 'leave', label: 'People look, then leave', detail: 'Few visitors ask or buy.',
      headline: 'Rewrite the first screen.',
      why: 'When people leave without acting, first check that the page says what they get, what it costs and what happens after the button.',
      steps: [
        { title: 'Read your first screen on a phone', detail: 'Do not scroll. Write down what is offered, to whom, and what the button does.', minutes: 10 },
        { title: 'Fill in the page brief', detail: 'It holds the first screen, the order of the page and the checks.', minutes: 30 },
        { title: 'Press every button', detail: 'Try the form with your own number and address. Note anything it refuses.', minutes: 20 },
      ],
      note: [
        'Write down the line where you would stop reading: [line]',
        'What it costs, or how a visitor finds out: [answer]',
        'What happens in the first day after they press the button: [answer]',
      ],
      next: 'check', because: 'You already have a page. Find out which three things to change before you pay for a new one.',
    },
    {
      id: 'quiet', label: 'People ask, then go quiet', detail: 'You get questions and few customers.',
      headline: 'Answer the question before they ask it.',
      why: 'The questions people send you show what the page leaves out. Price, timing and who does the work are the first three to look for.',
      steps: [
        { title: 'Collect the last five questions', detail: 'Copy them from your email in the words people used.', minutes: 20 },
        { title: 'Put each answer on the page', detail: 'Place it next to the button it belongs to.', minutes: 40 },
        { title: 'Say what happens after they write', detail: 'Who replies, how soon, and what it costs them to ask.', minutes: 15 },
      ],
      note: [
        'The five questions people ask, in their words: [1] [2] [3] [4] [5]',
        'The answer to each, in one line, placed beside the button it belongs to',
        'How soon you reply, and who: [name, time]',
      ],
      next: 'check', because: 'Your page brings questions in. A second pair of eyes on it costs less than rebuilding it.',
    },
    {
      id: 'dated', label: 'It is out of date', detail: 'Old facts, or it is awkward on a phone.',
      headline: 'Repair the phone version first.',
      why: 'Wrong prices and buttons nobody can press are the quickest faults to find, and many can be fixed without a new design.',
      steps: [
        { title: 'Do what a customer would do', detail: 'Use your phone. Find the price, then try to ask or buy.', minutes: 15 },
        { title: 'List what is wrong or broken', detail: 'Old prices, cut-off text, small buttons, dead links.', minutes: 15 },
        { title: 'Correct the facts, then the look', detail: 'Start with anything that stops a person from asking or paying.', minutes: 60 },
      ],
      note: [
        'Facts that changed since this page was written: [prices, dates, names, places]',
        'What breaks on a phone: [list, worst first]',
        'What must stay because customers or search engines rely on it: [addresses, forms]',
      ],
      next: 'self', because: 'Our free review looks for many of these faults. Start there before you pay anyone.',
    },
    {
      id: 'none', label: 'There is no page yet', detail: 'You have something to offer and nowhere to send people.',
      headline: 'Agree the first screen before anyone builds.',
      why: 'A page is quick to build and slow to agree on. Settle who it is for, what they get and what they press, and the rest has something to follow.',
      steps: [
        { title: 'Find one real request', detail: 'Use a message or a call from the last month. Keep that person’s words.', minutes: 15 },
        { title: 'Fill in the page brief', detail: 'It holds the first screen, the order of the page and the checks.', minutes: 30 },
        { title: 'Read it to someone who does not know you', detail: 'Ask what you sell and what they would press. Change the line they got wrong.', minutes: 15 },
      ],
      note: [
        'The real request this page answers: [paste it, without names]',
        'What you can show as proof today: [one thing]',
        'Who approves the words before anyone builds: [name]',
      ],
      next: 'page', because: 'There is nothing to check yet. With this brief filled in, a page can be planned, written and built in ten days.',
    },
  ],
  code: [
    {
      id: 'mixed', label: 'Everyone in their own way', detail: 'Different tools, different habits.',
      headline: 'Give every AI tool the same rules.',
      why: 'An agent follows the instructions it finds in the project. When each person keeps their own, the same request can give different code.',
      steps: [
        { title: 'Ask each developer for their instructions', detail: 'Rule files, saved prompts, notes. Put them side by side.', minutes: 30 },
        { title: 'Agree on one file', detail: 'Start from the AGENTS.md on this page and keep it under a page long.', minutes: 45 },
        { title: 'Give two tools the same small task', detail: 'Compare what they changed. Where they differ, a rule is missing.', minutes: 40 },
      ],
      note: [
        'Tools in use today: [list]',
        'Rules we disagreed on, and what we decided: [list]',
        'Each tool reads this file. Personal rule files may add to it and never contradict it',
      ],
      next: 'agents', because: 'Several people have to change how they work, and that goes better on a real feature than in a document.',
    },
    {
      id: 'slow', label: 'Agents are fast, reviews are slow', detail: 'Finished changes wait for someone to read them.',
      headline: 'Make each change smaller, and have a second AI read it first.',
      why: 'A person should spend their time on what only a person can judge. Size, tests and obvious faults can be checked before they open it.',
      steps: [
        { title: 'Look at the last ten changes', detail: 'Note the size of each and how long it waited.', minutes: 20 },
        { title: 'Set a size limit', detail: 'The AGENTS.md on this page asks for one task per change.', minutes: 15 },
        { title: 'Let a second AI review the next one', detail: 'Use a tool from another company than the one that wrote it.', minutes: 30 },
      ],
      note: [
        'Most lines in one change: [200]',
        'A second AI reads each change before a person is asked',
        'The person checks what the change is for, what could break and what is missing',
      ],
      next: 'check', because: 'One waiting change shows where the time goes. Have that one read before you change the whole process.',
    },
    {
      id: 'slipped', label: 'Something slipped through', detail: 'A fault reached customers, or nearly did.',
      headline: 'Turn that mistake into a check.',
      why: 'People forget a lesson and a check does not. If the same fault comes in again, the check stops it before anyone has to notice.',
      steps: [
        { title: 'Write down what got through', detail: 'What changed, who looked at it and what they could not see.', minutes: 20 },
        { title: 'Write a test that fails on it', detail: 'Put the old fault back in a copy and make sure the test goes red.', minutes: 60 },
        { title: 'Add the rule to AGENTS.md', detail: 'Name what an agent may never change without a person.', minutes: 15 },
      ],
      note: [
        'What got through, and when: [one line]',
        'The test that now fails on it: [file]',
        'Work near that part of the code always needs a person',
      ],
      next: 'agents', because: 'You need checks that stop a faulty change, and someone has to prove that they do.',
    },
    {
      id: 'none', label: 'We have not started', detail: 'Or only one person tries things out.',
      headline: 'Write the rules before the first agent starts.',
      why: 'One small task with clear limits teaches your team more than a plan. The file below holds the limits.',
      steps: [
        { title: 'Choose one small task', detail: 'Something you would give a new colleague in the first week.', minutes: 15 },
        { title: 'Add AGENTS.md to the project', detail: 'Fill in how to run the tests and who approves a change.', minutes: 20 },
        { title: 'Let one developer try it', detail: 'Keep a note of every correction. Those notes are your next rules.', minutes: 60 },
      ],
      note: [
        'The first task: [something small you can undo]',
        'One developer runs it and reads every line',
        'Every correction becomes a line in this file',
      ],
      next: 'self', because: 'Try one task first. You will know much better what to ask for, and it costs nothing.',
    },
  ],
  work: [
    {
      id: 'answers', label: 'Answering the same questions', detail: 'Customers or colleagues ask, and someone types it again.',
      headline: 'Let an agent draft the answers. A person sends them.',
      why: 'The answers already exist in the messages you sent. An agent can find the right one, and you keep the last look.',
      steps: [
        { title: 'Count one week', detail: 'How many of these questions come in, and how long each one takes.', minutes: 15 },
        { title: 'Collect ten good answers', detail: 'Take real ones and remove names and addresses.', minutes: 30 },
        { title: 'Test the handover sheet on ten old questions', detail: 'Count how many drafts you would have sent unchanged.', minutes: 45 },
      ],
      note: [
        'Where the good answers are: [folder or mailbox]',
        'Questions a person always answers: [refunds, complaints, contracts]',
        'The draft names the old answer it is based on',
      ],
      next: 'check', because: 'Before you automate this, have someone check the task, the limits and the test.',
    },
    {
      id: 'reports', label: 'Reports and updates', detail: 'Collecting the same numbers from the same places.',
      headline: 'Let an agent collect the numbers. You write the conclusion.',
      why: 'Collecting and laying out numbers is the same every time. Deciding what they mean is your part of the job.',
      steps: [
        { title: 'Write down where each number comes from', detail: 'One line per number, with the place and the person who owns it.', minutes: 30 },
        { title: 'Mark the numbers that must be exact', detail: 'Those need a second source or a person.', minutes: 15 },
        { title: 'Rebuild last month’s report', detail: 'Compare it with the one you sent. Any difference is a missing rule.', minutes: 60 },
      ],
      note: [
        'Each number, its source and its owner: [list]',
        'Numbers that must be exact: [list]. A person compares those with the source',
        'A missing number stays empty. The agent never estimates it',
      ],
      next: 'check', because: 'A wrong number is worse than a slow report. Have the rules read before you rely on them.',
    },
    {
      id: 'content', label: 'Writing and publishing content', detail: 'Posts, newsletters and product texts.',
      headline: 'Let an agent prepare the versions. You approve the words.',
      why: 'One good text can become several versions. Your examples decide whether they still sound like you.',
      steps: [
        { title: 'Choose five texts you are proud of', detail: 'They show the agent how you write.', minutes: 20 },
        { title: 'List the claims it may use', detail: 'Give a source for each. Everything else needs a person.', minutes: 30 },
        { title: 'Make one week of content', detail: 'Count how many lines you had to rewrite.', minutes: 60 },
      ],
      note: [
        'Five texts that sound like us: [links]',
        'Claims it may use, each with a source: [list]',
        'Words we do not use: [list]',
      ],
      next: 'check', because: 'It is your name under the text. Have the examples and limits checked first.',
    },
    {
      id: 'data', label: 'Moving data between tools', detail: 'Copying from forms, mail or sheets into another system.',
      headline: 'Let an agent move the data, and ask when something does not fit.',
      why: 'Copying is easy to describe and easy to test. The exceptions are the real work, so write those down first.',
      steps: [
        { title: 'Follow ten records from start to finish', detail: 'Note every time a person had to think.', minutes: 40 },
        { title: 'Write a rule for each exception', detail: 'If there is no rule, the agent stops and asks.', minutes: 30 },
        { title: 'Test on copies', detail: 'Compare field by field with what a person entered.', minutes: 45 },
      ],
      note: [
        'From where to where, field by field: [list]',
        'Exceptions, and the rule for each: [list]',
        'Two records that look the same go to a person',
      ],
      next: 'check', because: 'Your exceptions decide whether this works. Have them read before anything touches live data.',
    },
  ],
}

export type Answers = { need?: Need; now?: string }

const needOf = (value: string | null | undefined) => NEEDS.find(({ id }) => id === value)?.id

/** The address holds the two choices and nothing the visitor typed, so Back and a shared link work. */
export function answersFromSearch(search: string): Answers {
  const params = new URLSearchParams(search)
  const need = needOf(params.get('need'))
  if (!need) return {}
  const now = CASES[need].find(({ id }) => id === params.get('now'))?.id
  return now ? { need, now } : { need }
}

export function searchFromAnswers({ need, now }: Answers): string {
  return need ? `?need=${need}${now ? `&now=${now}` : ''}` : ''
}

export function findCase({ need, now }: Answers): Case | null {
  return need ? CASES[need].find(({ id }) => id === now) ?? null : null
}

/** What the visitor may fill in. It stays in the browser. */
export const NEVER = [
  { id: 'secrets', label: 'Read or change passwords and keys' },
  { id: 'money', label: 'Change prices or payments' },
  { id: 'people', label: 'Use real customer data' },
  { id: 'delete', label: 'Delete files or records it did not make' },
  { id: 'publish', label: 'Publish to the live site' },
] as const

export type Details = {
  offer: string; buyer: string; action: string
  about: string; tests: string; approver: string; never: string[]
  task: string; times: string; minutes: string
}
export const NO_DETAILS: Details = {
  offer: '', buyer: '', action: '', about: '', tests: '', approver: '', never: NEVER.map(({ id }) => id), task: '', times: '', minutes: '',
}
export const MOST = 80

/** One line, no closing full stop, and empty when it holds no letter or digit. */
const tidy = (text: string) => {
  const line = text.replace(/[\r\n`]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MOST).replace(/[\s.]+$/, '')
  return /[\p{L}\p{N}]/u.test(line) ? line : ''
}
const or = (text: string, blank: string) => tidy(text) || `[${blank}]`
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const amount = (text: string) => Number(text.replace(',', '.'))

/** Hours in an average month. Null until both numbers are filled in and fit in one. */
export function monthlyHours({ times, minutes }: Pick<Details, 'times' | 'minutes'>): number | null {
  const hours = (amount(times) * amount(minutes) * 52) / 12 / 60
  return hours > 0 && hours <= 730 ? hours : null
}

/** "17 hours", or minutes when it is less than one hour. */
export function hoursInWords(hours: number): string {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} minute${Math.round(hours * 60) > 1 ? 's' : ''}`
  const round = hours < 10 ? Math.round(hours * 2) / 2 : Math.round(hours)
  return `${round} hour${round === 1 ? '' : 's'}`
}

export type FirstScreen = { headline: string; button: string; ready: boolean }
export function firstScreen({ offer, buyer, action }: Details): FirstScreen {
  const [what, who, press] = [offer, buyer, action].map(tidy)
  return {
    headline: `${what ? capital(what) : 'What you offer'}, for ${who || 'the people who buy it'}`,
    button: press ? capital(press) : 'The one thing to do',
    ready: Boolean(what && who && press),
  }
}

export type ReadyFile = { name: string; text: string }

/** Below this many hours a month, a task is too small to spend money on: six hours are worth less than the written check. */
export const SMALL_TASK_HOURS = 6

export function buildFile(answers: Answers, details: Details): ReadyFile | null {
  const found = findCase(answers)
  if (!found) return null
  const { need } = answers
  const yours = [`## ${found.label}`, ...found.note.map((line) => `- ${line}`), '']
  if (need === 'page') {
    const screen = firstScreen(details)
    return {
      name: 'page-brief.md',
      text: [
        '# Page brief', '',
        '## First screen',
        `- Who it is for: ${or(details.buyer, 'who buys it')}`,
        `- What they get: ${or(details.offer, 'what you sell')}`,
        `- The one thing to do: ${or(details.action, 'ask, book or buy')}`,
        `- A plain first headline: ${screen.ready ? `${screen.headline}.` : '[what they get], for [who buys it].'}`,
        '- Beside the button: what it costs, or how they find out, and what happens next', '',
        ...yours,
        '## Order of the page',
        '1. The first screen', '2. What they receive, as a short list', '3. Proof: work they can open, or a customer who agreed to be named',
        '4. How it works, with days or dates', '5. Price, and what changes it', '6. The questions people really ask', '7. The same button again', '',
        '## Check before it goes live',
        '- [ ] A stranger can say what you sell after reading the first screen', '- [ ] It works on a phone without sideways scrolling',
        '- [ ] Every button and form has been tried', '- [ ] Every number has a source', '- [ ] Prices match everywhere on the site',
        '- [ ] It says who replies and when', '',
        '## Take out',
        '- Claims nobody can check', '- A second button that competes with the first', '- Words your buyers do not use', '',
        '## Use it with an AI tool',
        'Paste this brief together with your current page and ask:',
        '"List where this page differs from the brief. Quote the line, then suggest one replacement. Do not invent facts, numbers or customers."', '',
      ].join('\n'),
    }
  }
  if (need === 'code') {
    const never = NEVER.filter(({ id }) => details.never.includes(id))
    return {
      name: 'AGENTS.md',
      text: [
        '# AGENTS.md', '', 'Every AI tool that works in this project follows this file.', '',
        '## The project',
        `- What it does: ${or(details.about, 'one sentence')}`, `- Run the tests: ${tidy(details.tests) ? `\`${tidy(details.tests)}\`` : '[command]'}`, '',
        ...yours,
        '## Before you change anything',
        '- Read the files you are about to change, and one test that covers them', '- Say in five lines or fewer what you will change and why', '- If the task can be read in two ways, ask', '',
        ...(never.length ? ['## Never without a person', ...never.map(({ label }) => `- ${label}`), ''] : []),
        '## Every change',
        '- One task, on its own branch', '- Add a test that fails without your change', '- Leave code you were not asked about as it is', '- Never switch off a test or a check to make a change pass', '',
        '## A change is finished when',
        '- All tests pass in a clean copy of the project', '- A second AI, from another company, or a person has read it', `- ${tidy(details.approver) ? capital(tidy(details.approver)) : '[Name]'} has approved it`, '',
        '## When something goes wrong',
        '- Stop. Say what you did, what happened and what you do not know', '- After the repair, add the rule or the test that would have caught it', '',
      ].join('\n'),
    }
  }
  const hours = monthlyHours(details)
  return {
    name: 'handover.md',
    text: [
      `# Handover: ${or(details.task, 'name of the task')}`, '',
      '## Size',
      hours === null ? '- [times a week] times a week, [minutes] minutes each' : `- Each week: ${amount(details.times)}. Minutes each: ${amount(details.minutes)}. Together about ${hoursInWords(hours)} a month`, '',
      ...yours,
      '## What comes in', '- Where it arrives: [mailbox, form, sheet]', '- What a normal one looks like: [paste one, without names]', '',
      '## What the agent does', '1. Reads the request and names its type', '2. Finds the matching example or rule', '3. Prepares the result and says which example it used', '',
      '## What a person does', '- Approves it before it is sent, published or saved', '- Corrects it, and adds the correction to the examples', '',
      '## The agent stops and asks when', '- No example or rule fits', '- Money, a contract, health or a complaint is involved', '- Two sources disagree', '',
      '## Test before you use it',
      '- Take ten old cases with a known good result', '- Count how many the agent got right without help: __ of 10', '- Write a rule for each one it got wrong, then test again with ten others', '',
      '## Run the test in an AI tool',
      'Paste this sheet and ten old cases, without names and without the result. Then ask:',
      '"Prepare the result for each case. Name the example or rule you used. If none fits, write STOP and say what is missing."', '',
    ].join('\n'),
  }
}

export type NextStep = { id: 'self' | ServiceId; recommended: boolean; because: string }

/** Do it yourself, a small paid step, the full job. One is recommended, and a step that makes no sense is left out. */
export function nextSteps(answers: Answers, details: Details): NextStep[] {
  const found = findCase(answers)
  if (!found || !answers.need) return []
  const hours = answers.need === 'work' ? monthlyHours(details) : null
  if (hours !== null && hours < SMALL_TASK_HOURS) {
    return [{ id: 'self', recommended: true, because: `This takes about ${hoursInWords(hours)} a month. That is too little to pay anyone for.` }]
  }
  const full: ServiceId = answers.need === 'page' ? 'page' : answers.need === 'code' ? 'agents' : 'partner'
  // Without a page or a first change there is nothing to check yet.
  const ids = found.id === 'none' ? ['self', full] as const : ['self', 'check', full] as const
  return ids.map((id) => ({ id, recommended: id === found.next, because: id === found.next ? found.because : '' }))
}

/** A first line for the proposal, so nobody explains the problem twice. */
export function goalFrom(answers: Answers, details: Details): string {
  const found = findCase(answers)
  if (!found || !answers.need) return ''
  const [offer, buyer, task] = [details.offer, details.buyer, details.task].map(tidy)
  const topic = answers.need === 'page' ? (offer ? `Our page for ${offer}${buyer ? `, for ${buyer}` : ''}.` : 'Our page.')
    : answers.need === 'code' ? 'How our developers build with AI.' : task ? `Repeated work: ${task}.` : 'Repeated work in our team.'
  return `${topic} Now: ${found.label.charAt(0).toLowerCase()}${found.label.slice(1)}.`
}
