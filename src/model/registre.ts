/** Registre des mesures recensées : types et calculs purs. */
import type { CategorieProgrammeId, MesureThematique, DonneesCategorieProgramme } from './programmesTypes'
import type { CandidatId } from './types'

export interface MesureRecensee {
  mesure: string
  citation: string
  source: string
  date: string
  /** Page ou section du document cité. */
  emplacement: string
  autresSources: readonly string[]
}

/** Nombre de mesures recensées par candidat puis par axe. */
export type IndexRegistre = Partial<Record<CandidatId, Record<string, number>>>

/** Mesures d’un candidat dans un domaine, groupées par axe. */
export type MesuresParAxe = Record<string, readonly MesureRecensee[]>

export interface CouvertureRegistre {
  /** Fiches thématiques décrivant une proposition. */
  fichesDocumentees: number
  /** Parmi elles, fiches accompagnées d’au moins une mesure recensée. */
  fichesAdossees: number
  /** Pourcentage entier. */
  taux: number
}

export class AxeInconnuError extends Error {
  constructor(axeId: string, categorieId: CategorieProgrammeId) {
    super(`Axe inconnu dans le domaine ${categorieId} : ${axeId}`)
    this.name = 'AxeInconnuError'
  }
}

export function fichesDuCandidat(
  programmes: Readonly<Record<string, DonneesCategorieProgramme>>,
  candidatId: CandidatId,
): readonly MesureThematique[] {
  return Object.values(programmes).flatMap((p) => p.mesuresParCandidat[candidatId])
}

export function calculerCouverture(
  fiches: readonly Pick<MesureThematique, 'axeId' | 'niveauPrecision'>[],
  comptes: Readonly<Record<string, number>>,
): CouvertureRegistre {
  const documentees = fiches.filter((f) => f.niveauPrecision !== 'non-precise')
  const fichesAdossees = documentees.filter((f) => (comptes[f.axeId] ?? 0) > 0).length
  const fichesDocumentees = documentees.length
  const taux = fichesDocumentees === 0 ? 0 : Math.round((100 * fichesAdossees) / fichesDocumentees)
  return { fichesDocumentees, fichesAdossees, taux }
}
