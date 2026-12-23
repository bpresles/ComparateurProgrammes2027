import { PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import type { ComparaisonComplete } from './comparateur'
import { calculerEvaluationFond } from './evaluationFond'
import { calculerRatiosMesures } from './evaluationMesures'
import type {
  CategorieProgrammeId,
  EvaluationCategorie,
  EvaluationFormelle,
  MesureThematique,
  SousNotePilierFormel,
} from './programmesTypes'
import type { CandidatId, ScenarioExecution } from './types'

/**
 * Calcule la qualité formelle (/100) d'un jeu de mesures (une par axe) :
 * - F1 : Précision & couverture des axes (40 pts)
 * - F2 : Rigueur du chiffrage budgétaire (30 pts)
 * - F3 : Faisabilité juridique & capacité d'exécution (30 pts)
 */
export function calculerEvaluationFormelleMesures(
  mesures: readonly MesureThematique[],
  scenario: ScenarioExecution,
): { evaluationFormelle: EvaluationFormelle; ratios: ReturnType<typeof calculerRatiosMesures> } {
  const ratios = calculerRatiosMesures(mesures, scenario)
  const f1: SousNotePilierFormel = {
    id: 'F1',
    titre: `Précision & couverture des ${mesures.length} axes`,
    description: `${ratios.axesDocumentes} / ${mesures.length} axes documentés dans les sources publiques.`,
    score: 40 * ratios.precision,
    max: 40,
  }
  const f2: SousNotePilierFormel = {
    id: 'F2',
    titre: 'Rigueur du chiffrage budgétaire',
    description: `${ratios.axesChiffres} axes chiffrés sur les axes à incidence budgétaire.`,
    score: 30 * ratios.chiffrage,
    max: 30,
  }
  const f3: SousNotePilierFormel = {
    id: 'F3',
    titre: 'Faisabilité juridique & exécution',
    description:
      scenario === 'median'
        ? 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario médian.'
        : scenario === 'rupture'
          ? 'Vecteur juridique (60 %, traités UE débloqués) et capacités RH/industrielles (40 %) en scénario Rupture.'
          : 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario 100 %.',
    score: 30 * ratios.faisabilite,
    max: 30,
  }

  const piliers = [f1, f2, f3] as const
  const sommeExacte = piliers.reduce((acc, p) => acc + p.score, 0)
  return {
    evaluationFormelle: {
      sommeExacte,
      noteFinale: Math.round(sommeExacte),
      piliers,
    },
    ratios,
  }
}

/**
 * La qualité formelle juge le programme proposé (précision, chiffrage, faisabilité) et non son exécution :
 * elle est toujours évaluée avec l'hypothèse « programme à 100 % », quel que soit le scénario actif.
 */
export const SCENARIO_QUALITE_FORMELLE: ScenarioExecution = '100'

/**
 * Calcule les deux évaluations distinctes et complémentaires d'un candidat dans une catégorie :
 * 1. Impact sur le fond (/100) — indicateur principal par défaut (`sommeExacte`, `noteFinale`, `evaluationFond`)
 * 2. Qualité formelle (/100) — indicateur secondaire (`evaluationFormelle`)
 */
export function calculerEvaluationCategorie(
  categorieId: CategorieProgrammeId,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): EvaluationCategorie {
  const mesures = PROGRAMMES_THEMATIQUES[categorieId].mesuresParCandidat[candidatId]
  const { evaluationFormelle, ratios } = calculerEvaluationFormelleMesures(
    mesures,
    SCENARIO_QUALITE_FORMELLE,
  )
  const evaluationFond = calculerEvaluationFond(categorieId, candidatId, comparaison)

  return {
    candidatId,
    categorieId,
    scenario: comparaison.scenario,
    sommeExacte: evaluationFond.sommeExacte,
    noteFinale: evaluationFond.noteFinale,
    evaluationFond,
    evaluationFormelle,
    ratios,
  }
}

export function calculerComparatifCategorie(
  categorieId: CategorieProgrammeId,
  candidatsIds: readonly CandidatId[],
  comparaison: ComparaisonComplete,
): readonly EvaluationCategorie[] {
  return candidatsIds.map((id) => calculerEvaluationCategorie(categorieId, id, comparaison))
}
