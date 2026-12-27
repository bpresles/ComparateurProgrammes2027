import type { CandidateId, SeriesMetadata, CandidateProgram } from '../../../../../domain/shared/types'
import { GLUCKSMANN_PROGRAM } from './glucksmann'
import { LEPEN_PROGRAM } from './lepen'
import { LISNARD_PROGRAM } from './lisnard'
import { MELENCHON_PROGRAM } from './melenchon'
import { PHILIPPE_PROGRAM } from './philippe'
import { POLONY_PROGRAM } from './polony'
import { RETAILLEAU_PROGRAM } from './retailleau'

export const BASELINE_SERIES: SeriesMetadata = {
  id: 'baseline',
  name: 'Sans réforme (tendance actuelle)',
  shortName: 'Sans réforme',
  party: 'Trajectoire tendancielle',
  colorVar: 'var(--color-cand-baseline)',
  lightColor: '#64748b',
  darkColor: '#94a3b8',
  dashed: true,
}

/** Ordre alphabétique strict par nom de famille : Glucksmann, Le Pen, Lisnard, Mélenchon, Philippe, Polony, Retailleau. */
export const CANDIDATES: readonly CandidateProgram[] = [
  GLUCKSMANN_PROGRAM,
  LEPEN_PROGRAM,
  LISNARD_PROGRAM,
  MELENCHON_PROGRAM,
  PHILIPPE_PROGRAM,
  POLONY_PROGRAM,
  RETAILLEAU_PROGRAM,
]

/**
 * Positionnement éditorial sur l'échiquier politique français de gauche à droite.
 * Polony est placée entre Glucksmann et Philippe pour rendre visibles son interventionnisme productif et social
 * d’une part, sa fermeté régalienne, migratoire et pénale et sa souveraineté nationale d’autre part.
 * Ce placement transversal est une convention de visualisation, pas une auto-étiquette de la candidate.
 */
export const LEFT_TO_RIGHT_SPECTRUM_ORDER: readonly CandidateId[] = [
  'melenchon',
  'glucksmann',
  'polony',
  'philippe',
  'lisnard',
  'retailleau',
  'lepen',
]

export const CANDIDATES_SPECTRUM: readonly CandidateProgram[] = [
  MELENCHON_PROGRAM,
  GLUCKSMANN_PROGRAM,
  POLONY_PROGRAM,
  PHILIPPE_PROGRAM,
  LISNARD_PROGRAM,
  RETAILLEAU_PROGRAM,
  LEPEN_PROGRAM,
]

const RANG_ECHIQUIER: Record<CandidateId, number> = {
  melenchon: 0,
  glucksmann: 1,
  polony: 2,
  philippe: 3,
  lisnard: 4,
  retailleau: 5,
  lepen: 6,
}

export function sortCandidatesLeftToRight(ids: readonly CandidateId[]): CandidateId[] {
  return [...ids].sort((a, b) => RANG_ECHIQUIER[a] - RANG_ECHIQUIER[b])
}

export const ALL_SERIES: readonly SeriesMetadata[] = [...CANDIDATES, BASELINE_SERIES]
