import type { CandidateId, SourceId } from '../shared/types'

/** Barème progressif : `taux[i]` (en %) s’applique à la fraction comprise entre `seuils[i]` et `seuils[i + 1]`. */
export interface ProgressiveTaxSchedule {
  thresholds: readonly number[]
  rate: readonly number[]
  /** D’où vient ce tableau : affiché sous celui-ci. */
  origin: string
  sourceId: SourceId
}

export interface CandidateTaxSchedule {
  notice: string
  incomeTax: ProgressiveTaxSchedule
  csg: ProgressiveTaxSchedule
  details: readonly string[]
  /** Version antérieure remplacée, rappelée au lecteur. */
  previous: string
}

export type TaxSchedulesByCandidate = Partial<Record<CandidateId, CandidateTaxSchedule>>

export interface TaxBracket {
  from: number
  /** `null` pour la dernière tranche, sans plafond. */
  a: number | null
  rate: number
}

export function scheduleBrackets({ thresholds: seuils, rate: taux }: Pick<ProgressiveTaxSchedule, 'thresholds' | 'rate'>): TaxBracket[] {
  return seuils.map((de, i) => ({ from: de, a: seuils[i + 1] ?? null, rate: taux[i] }))
}
