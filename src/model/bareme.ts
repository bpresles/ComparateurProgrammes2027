import type { CandidatId, SourceId } from './types'

/** Barème progressif : `taux[i]` (en %) s’applique à la fraction comprise entre `seuils[i]` et `seuils[i + 1]`. */
export interface BaremeProgressif {
  seuils: readonly number[]
  taux: readonly number[]
  /** D’où vient ce tableau : affiché sous celui-ci. */
  origine: string
  sourceId: SourceId
}

export interface BaremeCandidat {
  mention: string
  impotRevenu: BaremeProgressif
  csg: BaremeProgressif
  precisions: readonly string[]
  /** Version antérieure remplacée, rappelée au lecteur. */
  ancien: string
}

export type BaremesParCandidat = Partial<Record<CandidatId, BaremeCandidat>>

export interface TrancheBareme {
  de: number
  /** `null` pour la dernière tranche, sans plafond. */
  a: number | null
  taux: number
}

export function tranchesBareme({ seuils, taux }: Pick<BaremeProgressif, 'seuils' | 'taux'>): TrancheBareme[] {
  return seuils.map((de, i) => ({ de, a: seuils[i + 1] ?? null, taux: taux[i] }))
}
