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
  to: number | null
  rate: number
}

export function scheduleBrackets({ thresholds, rate }: Pick<ProgressiveTaxSchedule, 'thresholds' | 'rate'>): TaxBracket[] {
  return thresholds.map((from, i) => {
    const taux = rate[i]
    if (taux === undefined) {
      throw new Error(`Taux manquant pour la tranche ${i + 1} du barème`)
    }
    return { from, to: thresholds[i + 1] ?? null, rate: taux }
  })
}
