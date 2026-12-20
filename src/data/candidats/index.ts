import type { CandidatId, MetadataSerie, ProgrammeCandidat } from '../../model/types'
import { PROGRAMME_GLUCKSMANN } from './glucksmann'
import { PROGRAMME_LEPEN } from './lepen'
import { PROGRAMME_LISNARD } from './lisnard'
import { PROGRAMME_MELENCHON } from './melenchon'
import { PROGRAMME_PHILIPPE } from './philippe'
import { PROGRAMME_POLONY } from './polony'
import { PROGRAMME_RETAILLEAU } from './retailleau'

export const BASELINE_SERIE: MetadataSerie = {
  id: 'baseline',
  nom: 'Sans réforme (tendance actuelle)',
  nomCourt: 'Sans réforme',
  parti: 'Trajectoire tendancielle',
  couleurVar: 'var(--color-cand-baseline)',
  couleurClair: '#64748b',
  couleurSombre: '#94a3b8',
  pointille: true,
}

/** Ordre alphabétique strict par nom de famille : Glucksmann, Le Pen, Lisnard, Mélenchon, Philippe, Polony, Retailleau. */
export const CANDIDATS: readonly ProgrammeCandidat[] = [
  PROGRAMME_GLUCKSMANN,
  PROGRAMME_LEPEN,
  PROGRAMME_LISNARD,
  PROGRAMME_MELENCHON,
  PROGRAMME_PHILIPPE,
  PROGRAMME_POLONY,
  PROGRAMME_RETAILLEAU,
]

/**
 * Positionnement éditorial sur l'échiquier politique français de gauche à droite.
 * Polony est placée entre Glucksmann et Philippe pour rendre visibles son interventionnisme productif et social
 * d’une part, sa fermeté régalienne, migratoire et pénale et sa souveraineté nationale d’autre part.
 * Ce placement transversal est une convention de visualisation, pas une auto-étiquette de la candidate.
 */
export const ORDRE_ECHIQUIER_GAUCHE_DROITE: readonly CandidatId[] = [
  'melenchon',
  'glucksmann',
  'polony',
  'philippe',
  'lisnard',
  'retailleau',
  'lepen',
]

export const CANDIDATS_ECHIQUIER: readonly ProgrammeCandidat[] = [
  PROGRAMME_MELENCHON,
  PROGRAMME_GLUCKSMANN,
  PROGRAMME_POLONY,
  PROGRAMME_PHILIPPE,
  PROGRAMME_LISNARD,
  PROGRAMME_RETAILLEAU,
  PROGRAMME_LEPEN,
]

const RANG_ECHIQUIER: Record<CandidatId, number> = {
  melenchon: 0,
  glucksmann: 1,
  polony: 2,
  philippe: 3,
  lisnard: 4,
  retailleau: 5,
  lepen: 6,
}

export function trierCandidatsGaucheADroite(ids: readonly CandidatId[]): CandidatId[] {
  return [...ids].sort((a, b) => RANG_ECHIQUIER[a] - RANG_ECHIQUIER[b])
}

export const TOUTES_SERIES: readonly MetadataSerie[] = [...CANDIDATS, BASELINE_SERIE]
