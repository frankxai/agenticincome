/** What the page and the API share. Nothing here pulls in the browser. */
export type Picture = { src: string; width: number; height: number; mark?: { x: number; y: number; w: number; h: number } }

export type Fix = {
  title: string
  why: string
  fix: string
  /** 3 stops a visitor, 2 slows them, 1 the rest. */
  stops: number
  /** measured: by code. read: judged by an AI from the page's words. tried: judged by an AI from what happened when the page was used. */
  basis: 'measured' | 'read' | 'tried'
  where: string
  evidence: string
  places: number
  picture?: Picture
  /** Only in the example: what we changed afterwards. */
  fixed?: string
}

export type Review = {
  site: string
  date: string
  seconds: number
  pages: string[]
  fixes: Fix[]
  /** Titles of everything after the first three. */
  more: string[]
  tried: number
  /** Whether an AI read the pages. "off" when it is not switched on, "failed" when it did not answer. */
  read: 'yes' | 'off' | 'failed'
  notChecked: string[]
}

export type Update = { type: 'step'; text: string } | { type: 'review'; review: Review } | { type: 'error'; text: string }
