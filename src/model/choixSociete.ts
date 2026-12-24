import {
  SITUATIONS_CHOIX_SOCIETE,
  type ReponseLikert,
  type SituationChoixSociete,
} from '../data/choixSociete'
import type { ComparaisonComplete } from './comparateur'
import { calculerEvaluationCategorie } from './evaluationProgrammes'
import type { CategorieProgrammeId } from './programmesTypes'
import type { CandidatId } from './types'

/**
 * Moteur pur du Pilier C « Vos souhaits & choix » :
 * - ordonnancement entrelacé déterministe sans doublon de domaine consécutif
 * - score Likert pondéré combinant notes d'Impact sur le fond (dimensions)
 *   et proximité d'orientation (distance de Manhattan normalisée sur [0, 100]).
 * Zéro dépendance DOM/React.
 */

export type ReponsesChoixSociete = Partial<Record<string, ReponseLikert>>

export function estSituationExploree(reponse: ReponseLikert | undefined): boolean {
  return reponse !== undefined
}

export function estReponseActive(reponse: ReponseLikert | undefined): boolean {
  return reponse !== undefined && reponse !== 'pas_d_avis'
}

export function valeurOrientationLikert(reponse: ReponseLikert): number | null {
  switch (reponse) {
    case 'totalement_d_accord':
      return 1
    case 'plutot_d_accord':
      return 0.5
    case 'plutot_pas_d_accord':
      return -0.5
    case 'pas_d_accord_du_tout':
      return -1
    case 'pas_d_avis':
      return null
  }
}

function construireFilesRoundRobin(
  situations: readonly SituationChoixSociete[],
  ordreDomaines: readonly CategorieProgrammeId[],
): SituationChoixSociete[] {
  const parDomaine = new Map<CategorieProgrammeId, SituationChoixSociete[]>()
  for (const s of situations) {
    const liste = parDomaine.get(s.domaine)
    if (liste) liste.push(s)
    else parDomaine.set(s.domaine, [s])
  }

  const cles = [...ordreDomaines.filter((d) => parDomaine.has(d))]
  for (const d of parDomaine.keys()) {
    if (!cles.includes(d)) cles.push(d)
  }

  const resultat: SituationChoixSociete[] = []
  let reste = true
  while (reste) {
    reste = false
    for (const d of cles) {
      const file = parDomaine.get(d)
      if (file && file.length > 0) {
        resultat.push(file.shift()!)
        if (file.length > 0) reste = true
      }
    }
  }
  return resultat
}

function extraireSansDoublon(
  file: SituationChoixSociete[],
  domainePrecedent: CategorieProgrammeId | null,
): SituationChoixSociete | undefined {
  if (file.length === 0) return undefined
  if (domainePrecedent === null) return file.shift()
  const idx = file.findIndex((s) => s.domaine !== domainePrecedent)
  if (idx >= 0) return file.splice(idx, 1)[0]
  return file.shift()
}

/**
 * Ordonne les affirmations de façon déterministe et entrelacée :
 * - file `prio` : round-robin sur le Top 5 des priorités de l'utilisateur
 * - file `autres` : round-robin inter-domaines sur les autres thèmes
 * - alternance stricte P1, A1, P2, A2... tant que les deux files sont non vides
 * - garde-fou : zéro doublon de domaine consécutif tant qu'un autre domaine reste disponible.
 */
export function ordonnerSituationsEntrelacees(
  situations: readonly SituationChoixSociete[],
  priorites: readonly CategorieProgrammeId[],
): SituationChoixSociete[] {
  const setPrio = new Set(priorites)
  const prioBrut = situations.filter((s) => setPrio.has(s.domaine))
  const autresBrut = situations.filter((s) => !setPrio.has(s.domaine))

  const domainesAutres: CategorieProgrammeId[] = []
  for (const s of autresBrut) {
    if (!domainesAutres.includes(s.domaine)) domainesAutres.push(s.domaine)
  }

  const filePrio = construireFilesRoundRobin(prioBrut, priorites)
  const fileAutres = construireFilesRoundRobin(autresBrut, domainesAutres)

  const ordonnees: SituationChoixSociete[] = []
  let prendrePrio = true

  while (filePrio.length > 0 || fileAutres.length > 0) {
    const precedent = ordonnees.length > 0 ? ordonnees[ordonnees.length - 1].domaine : null
    let choix: SituationChoixSociete | undefined

    if (filePrio.length > 0 && fileAutres.length > 0) {
      if (prendrePrio) {
        const idxPrio = precedent ? filePrio.findIndex((s) => s.domaine !== precedent) : 0
        if (idxPrio >= 0) {
          choix = filePrio.splice(idxPrio, 1)[0]
        } else {
          choix = extraireSansDoublon(fileAutres, precedent)
        }
      } else {
        const idxAutres = precedent ? fileAutres.findIndex((s) => s.domaine !== precedent) : 0
        if (idxAutres >= 0) {
          choix = fileAutres.splice(idxAutres, 1)[0]
        } else {
          choix = extraireSansDoublon(filePrio, precedent)
        }
      }
      prendrePrio = !prendrePrio
    } else if (filePrio.length > 0) {
      choix = extraireSansDoublon(filePrio, precedent)
    } else {
      choix = extraireSansDoublon(fileAutres, precedent)
    }

    if (choix) ordonnees.push(choix)
  }

  return ordonnees
}

export interface ResultatScoreChoixSociete {
  readonly nbReponses: number
  readonly scores: Readonly<Record<CandidatId, number>>
}

const CANDIDATS_IDS: readonly CandidatId[] = [
  'glucksmann',
  'lepen',
  'lisnard',
  'melenchon',
  'philippe',
  'polony',
  'retailleau',
]

/** Calcule la note F(c) (moyenne /100 des dimensions demandées) pour une affirmation `fond`. */
export function calculerNoteFondAffirmation(
  domaine: CategorieProgrammeId,
  dimensionIds: readonly string[],
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): number {
  const ev = calculerEvaluationCategorie(domaine, candidatId, comparaison)
  const dims = ev.evaluationFond.dimensions.filter((d) => dimensionIds.includes(d.dimensionId))
  if (dims.length === 0) return 50
  const somme = dims.reduce((acc, sd) => acc + (sd.max > 0 ? (100 * sd.score) / sd.max : 50), 0)
  return somme / dims.length
}

/**
 * Calcule le score Pilier C (échelle Likert 5 niveaux) pour chaque candidat.
 * Retourne `null` si aucune affirmation n'a reçu d'avis exprimé (hors `pas_d_avis`).
 */
export function calculerScoreChoixSociete(
  reponses: ReponsesChoixSociete,
  comparaison: ComparaisonComplete,
  situations: readonly SituationChoixSociete[] = SITUATIONS_CHOIX_SOCIETE,
): ResultatScoreChoixSociete | null {
  const actives = situations.filter((s) => estReponseActive(reponses[s.id]))
  if (actives.length === 0) return null

  const sommes: Record<CandidatId, number> = {
    glucksmann: 0,
    lepen: 0,
    lisnard: 0,
    melenchon: 0,
    philippe: 0,
    polony: 0,
    retailleau: 0,
  }
  let sommePoids = 0

  for (const s of actives) {
    const rep = reponses[s.id]
    if (!rep || rep === 'pas_d_avis') continue

    if (s.source === 'fond') {
      const poids =
        rep === 'totalement_d_accord' || rep === 'pas_d_accord_du_tout' ? 1 : 0.5
      const inverser = rep === 'plutot_pas_d_accord' || rep === 'pas_d_accord_du_tout'
      sommePoids += poids
      for (const id of CANDIDATS_IDS) {
        const f = calculerNoteFondAffirmation(s.domaine, s.dimensionIds, id, comparaison)
        const score = inverser ? 100 - f : f
        sommes[id] += poids * score
      }
    } else {
      const u = valeurOrientationLikert(rep)
      if (u === null) continue
      const poids = 1
      sommePoids += poids
      for (const id of CANDIDATS_IDS) {
        const p = s.positions[id]
        sommes[id] += poids * (100 * (1 - Math.abs(u - p) / 2))
      }
    }
  }

  if (sommePoids <= 0) return null

  return {
    nbReponses: actives.length,
    scores: {
      glucksmann: sommes.glucksmann / sommePoids,
      lepen: sommes.lepen / sommePoids,
      lisnard: sommes.lisnard / sommePoids,
      melenchon: sommes.melenchon / sommePoids,
      philippe: sommes.philippe / sommePoids,
      polony: sommes.polony / sommePoids,
      retailleau: sommes.retailleau / sommePoids,
    },
  }
}
