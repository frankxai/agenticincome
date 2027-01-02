import { collect as collectUntyped } from './engine/collect.mjs'
import { runChecks as runChecksUntyped } from './engine/checks.mjs'
import { checkTarget as checkTargetUntyped } from './engine/guard.mjs'
import { makePlan as makePlanUntyped } from './engine/plan.mjs'
import * as reading from './engine/reading.mjs'
import { usePages as usePagesUntyped } from './engine/tryout.mjs'
import type { launch } from './browser.ts'

/** Types for the vendored engine (see engine/SOURCE.md), covering only what this site uses. */
export type Shot = { width: number; height: number; data: string }
export type Rect = { x: number; y: number; w: number; h: number }
export type Tried = { page: string; did: string; got: string; fault?: string }
export type Snapshot = {
  startedAt: string
  pages: { url: string }[]
  shots: Record<string, Shot>
  parts?: { name: string; data: string }[]
  tryout?: Tried[]
  notRun: { check: string; reason: string }[]
}
export type Finding = {
  id: string; title: string; why: string; fix: string; stops?: number; count: number
  basis: 'measured' | 'heuristic' | 'read' | 'tried'
  evidence: { page: string; viewport: number; value: string; screenshot?: { shot?: string; rect?: Rect } }
}
export type PageText = { id: string; page: string; tag: string; text: string; folded?: boolean; href?: string }
type Launch = typeof launch

export const QUESTIONS = reading.QUESTIONS as Record<string, string>
export const elementsOf = reading.elementsOf as unknown as (s: Snapshot) => PageText[]
export const checkReading = reading.checkReading as unknown as (answer: unknown, s: Snapshot, o: { measured: Finding[] }) => { accepted: unknown[]; rejected: { reason: string }[] }
export const readingFindings = reading.readingFindings as unknown as (accepted: unknown[]) => Finding[]
export const collect = collectUntyped as unknown as (o: {
  launch: Launch; startUrl: string; mode: 'url'; authorized: string; allowLocal: boolean; maxPages: number; budgetMs: number; widths: number[]
  axe: { source: string; version: string }; log: (line: string) => void
}) => Promise<Snapshot>
export const tryPages = usePagesUntyped as unknown as (s: Snapshot, o: { launch: Launch; allowLocal: boolean; budgetMs: number; atOnce: number }) => Promise<void>
export const checkTarget = checkTargetUntyped as unknown as (url: string, o: { allowLocal: boolean; authorized: string }) => Promise<unknown>
export const runChecks = runChecksUntyped as unknown as (s: Snapshot) => Finding[]
export const makePlan = makePlanUntyped as unknown as (f: Finding[]) => { findings: (Finding & { stops: number })[] }
