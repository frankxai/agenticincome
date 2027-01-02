import { getOffer } from './offers.ts'

/**
 * What we do for clients. Prices for the review, the agent setup and the monthly partner are the
 * starting prices already published at https://www.frankx.ai/work-with-me (read 30 December 2026):
 * Architecture Assessment, Architecture Sprint and Architecture Partner. The page price comes from lib/offers.ts.
 * All prices exclude VAT.
 *
 * The written check is new. It is the small paid step between the free file and a sprint, and its
 * price comes off a page sprint or agent setup booked within CHECK_CREDIT_DAYS.
 */
export type ServiceId = 'check' | 'review' | 'page' | 'agents' | 'partner'

export type Service = {
  id: ServiceId
  name: string
  from: number
  monthly?: true
  /** A set price. Without it, the price is where the work starts. */
  fixed?: true
  time: string
  gets: string[]
  needs: string[]
  done: string[]
}

const pagePrice = Number(getOffer('implementation-sprint')!.price.replace(/\D/g, ''))

export const CHECK_CREDIT_DAYS = 30
/** The services the price of the check comes off. */
export const CREDITED: ServiceId[] = ['page', 'agents']

export const SERVICES: Service[] = [
  {
    id: 'check', name: 'Written check', from: 290, fixed: true, time: '3 working days',
    gets: ['Frank reads one page, one change made with AI, or one task you want to hand over', 'The three things to change first, with the new words or the new rule written out', 'A plain answer on whether you need more help'],
    needs: ['A link, a file, or read access to one repository'],
    done: ['You have the written answer, and your questions about it are answered'],
  },
  {
    id: 'review', name: 'Code and team review', from: 3000, time: '1 to 2 days',
    gets: ['A written review of your code, checks and how your team works with AI', 'The five changes worth making first, in order', 'A cost and time estimate for each'],
    needs: ['Read access to one repository', 'One hour with the person who runs it'],
    done: ['You have the written review and have asked your questions about it'],
  },
  {
    id: 'page', name: 'Page sprint', from: pagePrice, time: '10 days',
    gets: ['One page, planned, written and built', 'A preview you can open on your phone', 'The code, with tests and a care checklist'],
    needs: ['One person who can approve words and design', 'Access to your code, or a new repository'],
    done: ['The page passes its checks on phone and desktop', 'You have approved the preview', 'You publish it when you are ready'],
  },
  {
    id: 'agents', name: 'AI agent setup for your team', from: 8000, time: '2 weeks',
    gets: [
      'One set of instructions that every AI tool on your team follows',
      'Checks that stop a faulty change before it goes live',
      'A second AI from another company reviewing each change',
      'Written limits, so passwords, payments and deletes stay with a person',
      'One real feature from your list, built this way with your developers',
      'A working session and a written guide',
    ],
    needs: ['One repository and one developer who knows it', 'One feature you want built', 'Your own accounts for the AI tools'],
    done: ['The feature is live and your developer has shipped a second change without us', 'A deliberately faulty change is stopped by the checks'],
  },
  {
    id: 'partner', name: 'Monthly partner', from: 3000, monthly: true, time: 'A list of work agreed each month',
    gets: ['Reviews of the plans and changes that matter most', 'Working sessions with your team', 'Answers between sessions'],
    needs: ['One person who sets the priorities'],
    done: ['Each month starts with a written list and ends with what was finished'],
  },
]

export const euro = (amount: number) => `€${amount.toLocaleString('en-GB')}`
export const priceOf = (service: Service) => `${service.fixed ? '' : 'From '}${euro(service.from)}${service.monthly ? ' a month' : ''}`
