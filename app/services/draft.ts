import { NO_DETAILS, type Details } from '@/lib/first-fix'
import { EMPTY_REQUEST, type Request } from '@/lib/proposal'
import type { ServiceId } from '@/lib/services'

/** Memory only. It survives Back and Change, and a reload empties it. */
function store<T extends object>(empty: T) {
  let value = empty
  const listeners = new Set<() => void>()
  return {
    read: () => value,
    empty: () => empty,
    change(next: Partial<T>) {
      value = { ...value, ...next }
      listeners.forEach((listener) => listener())
    },
    listen(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

/** What the visitor typed into the file. */
export const details = store<Details>(NO_DETAILS)
/** The proposal in progress. The guide starts it and the form edits it. */
export const draft = store<Request>(EMPTY_REQUEST)

let started: Pick<Request, 'services' | 'goal'> = { services: [], goal: '' }

/** Start the proposal from the guide without touching anything the visitor chose or wrote themselves. */
export function startProposal(service: ServiceId, goal: string) {
  const now = draft.read()
  const own = now.services.join() !== started.services.join()
  const next = {
    services: own ? [...new Set([...now.services, service])] : [service],
    goal: now.goal.trim() && now.goal !== started.goal ? now.goal : goal,
  }
  started = next
  draft.change(next)
}
