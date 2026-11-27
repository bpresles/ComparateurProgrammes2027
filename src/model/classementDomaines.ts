import { CANDIDATS } from '../data/candidats'
import {
  CATEGORIES_PROGRAMMES,
  CATEGORIES_PROGRAMMES_PAR_ID,
} from '../data/programmesThematiques'
import type { CritereClassement } from './classement'
import type { ComparaisonComplete } from './comparateur'
import { calculerEvaluationCategorie } from './evaluationProgrammes'
import type {
  CategorieProgrammeId,
  EvaluationCategorie,
  ModeEvaluation,
  RubriqueCategorie,
} from './programmesTypes'
import type { CandidatId, ScenarioExecution } from './types'

export type DomaineClassement = 'global-domaines' | CategorieProgrammeId
export type SousVueEconomieClassement = 'programme' | CritereClassement

export interface LigneClassementDomaine {
  id: CandidatId
  nom: string
  nomCourt: string
  parti: string
  couleurVar: string
  rang: number
  /** Score exact selon le mode actif ('fond' par défaut, ou 'forme'). */
  scoreExact: number
  noteFinale: number
  scoreFondExact: number
  noteFond: number
  scoreFormeExact: number
  noteForme: number
  evaluation: EvaluationCategorie
}

export interface ResultatClassementDomaine {
  domaine: CategorieProgrammeId
  rubrique: RubriqueCategorie
  scenario: ScenarioExecution
  mode: ModeEvaluation
  lignes: readonly LigneClassementDomaine[]
}

export interface LigneClassementGlobalDomaines {
  id: CandidatId
  nom: string
  nomCourt: string
  parti: string
  couleurVar: string
  rang: number
  /** Moyenne exacte des 10 domaines selon le mode actif ('fond' par défaut, ou 'forme'). */
  scoreExact: number
  noteFinale: number
  scoreFondExact: number
  noteFond: number
  scoreFormeExact: number
  noteForme: number
  parCategorie: Record<CategorieProgrammeId, EvaluationCategorie>
}

export interface ResultatClassementGlobalDomaines {
  scenario: ScenarioExecution
  mode: ModeEvaluation
  lignes: readonly LigneClassementGlobalDomaines[]
}

const ORDRE_ALPHA_CANDIDAT: Record<CandidatId, number> = {
  glucksmann: 0,
  lepen: 1,
  lisnard: 2,
  melenchon: 3,
  philippe: 4,
  retailleau: 5,
}

function attribuerRangs<T extends { id: CandidatId; scoreExact: number }>(
  items: readonly T[],
): (T & { rang: number })[] {
  const tries = [...items].sort((a, b) => {
    const diff = b.scoreExact - a.scoreExact
    if (Math.abs(diff) > 1e-6) return diff
    return ORDRE_ALPHA_CANDIDAT[a.id] - ORDRE_ALPHA_CANDIDAT[b.id]
  })

  let dernierRang = 0
  let dernierScore: number | null = null

  return tries.map((item, idx) => {
    const rang =
      dernierScore !== null && Math.abs(item.scoreExact - dernierScore) < 1e-4
        ? dernierRang
        : idx + 1
    dernierRang = rang
    dernierScore = item.scoreExact
    return { ...item, rang }
  })
}

/**
 * Classe les 6 candidats sur une des 10 catégories thématiques à partir de l'évaluation sur 100
 * selon le mode actif : 'fond' (par défaut, Impact sur le fond) ou 'forme' (Qualité formelle).
 */
export function calculerClassementDomaine(
  comparaison: ComparaisonComplete,
  domaine: CategorieProgrammeId,
  mode: ModeEvaluation = 'fond',
): ResultatClassementDomaine {
  const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[domaine]
  const brutes = CANDIDATS.map((cand) => {
    const evaluation = calculerEvaluationCategorie(domaine, cand.id, comparaison)
    const scoreFondExact = evaluation.evaluationFond.sommeExacte
    const noteFond = evaluation.evaluationFond.noteFinale
    const scoreFormeExact = evaluation.evaluationFormelle.sommeExacte
    const noteForme = evaluation.evaluationFormelle.noteFinale
    const scoreExact = mode === 'fond' ? scoreFondExact : scoreFormeExact
    const noteFinale = mode === 'fond' ? noteFond : noteForme

    return {
      id: cand.id,
      nom: cand.nom,
      nomCourt: cand.nomCourt,
      parti: cand.parti,
      couleurVar: cand.couleurVar,
      scoreExact,
      noteFinale,
      scoreFondExact,
      noteFond,
      scoreFormeExact,
      noteForme,
      evaluation,
    }
  })

  return {
    domaine,
    rubrique,
    scenario: comparaison.scenario,
    mode,
    lignes: attribuerRangs(brutes),
  }
}

/**
 * Classe les 6 candidats sur la moyenne équipondérée (10 % chacun) des 10 catégories thématiques
 * selon le mode actif ('fond' par défaut, ou 'forme').
 */
export function calculerClassementGlobalDomaines(
  comparaison: ComparaisonComplete,
  mode: ModeEvaluation = 'fond',
): ResultatClassementGlobalDomaines {
  const brutes = CANDIDATS.map((cand) => {
    const parCategorie = {} as Record<CategorieProgrammeId, EvaluationCategorie>
    let sommeFond = 0
    let sommeForme = 0
    for (const cat of CATEGORIES_PROGRAMMES) {
      const ev = calculerEvaluationCategorie(cat.id, cand.id, comparaison)
      parCategorie[cat.id] = ev
      sommeFond += ev.evaluationFond.sommeExacte
      sommeForme += ev.evaluationFormelle.sommeExacte
    }
    const scoreFondExact = sommeFond / CATEGORIES_PROGRAMMES.length
    const scoreFormeExact = sommeForme / CATEGORIES_PROGRAMMES.length
    const scoreExact = mode === 'fond' ? scoreFondExact : scoreFormeExact

    return {
      id: cand.id,
      nom: cand.nom,
      nomCourt: cand.nomCourt,
      parti: cand.parti,
      couleurVar: cand.couleurVar,
      scoreExact,
      noteFinale: Math.round(scoreExact),
      scoreFondExact,
      noteFond: Math.round(scoreFondExact),
      scoreFormeExact,
      noteForme: Math.round(scoreFormeExact),
      parCategorie,
    }
  })

  return {
    scenario: comparaison.scenario,
    mode,
    lignes: attribuerRangs(brutes),
  }
}
