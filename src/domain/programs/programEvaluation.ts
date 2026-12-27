/** Évaluation pure de la qualité formelle et de l’impact sur le fond d’une catégorie. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import type { CandidateId, ExecutionScenario } from '../shared/types'
import { createSubstanceEvaluationModule } from './substanceEvaluation'
import { computeMeasureRatios } from './measureEvaluation'
import type {
  ProgramCategoryId,
  CategoryEvaluation,
  FormalEvaluation,
  ThematicMeasure,
  FormalPillarSubScore,
} from './types'

export function computeMeasuresFormalEvaluation(
  mesures: readonly ThematicMeasure[],
  scenario: ExecutionScenario,
): { formalEvaluation: FormalEvaluation; ratios: ReturnType<typeof computeMeasureRatios> } {
  const ratios = computeMeasureRatios(mesures, scenario)
  const f1: FormalPillarSubScore = {
    id: 'F1',
    title: `Précision & couverture des ${mesures.length} axes`,
    description: `${ratios.documentedAxes} / ${mesures.length} axes documentés dans les sources publiques.`,
    score: 40 * ratios.precision,
    max: 40,
  }
  const f2: FormalPillarSubScore = {
    id: 'F2',
    title: 'Rigueur du chiffrage budgétaire',
    description: `${ratios.costedAxes} axes chiffrés sur les axes à incidence budgétaire.`,
    score: 30 * ratios.costing,
    max: 30,
  }
  const f3: FormalPillarSubScore = {
    id: 'F3',
    title: 'Faisabilité juridique & exécution',
    description:
      scenario === 'median'
        ? 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario médian.'
        : scenario === 'rupture'
          ? 'Vecteur juridique (60 %, traités UE débloqués) et capacités RH/industrielles (40 %) en scénario Rupture.'
          : 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario 100 %.',
    score: 30 * ratios.feasibility,
    max: 30,
  }

  const piliers = [f1, f2, f3] as const
  const sommeExacte = piliers.reduce((acc, p) => acc + p.score, 0)
  return {
    formalEvaluation: {
      exactSum: sommeExacte,
      finalScore: Math.round(sommeExacte),
      pillars: piliers,
    },
    ratios,
  }
}

export const FORMAL_QUALITY_SCENARIO: ExecutionScenario = '100'

export function createProgramEvaluationModule(
  ctx: Pick<ProgramsContext, 'categoriesById' | 'thematicPrograms' | 'allSeries'>,
) {
  const fond = createSubstanceEvaluationModule(ctx)

  function computeCategoryEvaluation(
    categorieId: ProgramCategoryId,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): CategoryEvaluation {
    const mesures = ctx.thematicPrograms[categorieId].measuresByCandidate[candidatId]
    const { formalEvaluation: evaluationFormelle, ratios } = computeMeasuresFormalEvaluation(
      mesures,
      FORMAL_QUALITY_SCENARIO,
    )
    const evaluationFond = fond.computeSubstanceEvaluation(categorieId, candidatId, comparaison)

    return {
      candidateId: candidatId,
      categoryId: categorieId,
      scenario: comparaison.scenario,
      exactSum: evaluationFond.exactSum,
      finalScore: evaluationFond.finalScore,
      substanceEvaluation: evaluationFond,
      formalEvaluation: evaluationFormelle,
      ratios,
    }
  }

  function computeCategoryComparison(
    categorieId: ProgramCategoryId,
    candidatsIds: readonly CandidateId[],
    comparaison: FullComparison,
  ): readonly CategoryEvaluation[] {
    return candidatsIds.map((id) => computeCategoryEvaluation(categorieId, id, comparaison))
  }

  return {
    calculerEvaluationFormelleMesures: computeMeasuresFormalEvaluation,
    FORMAL_QUALITY_SCENARIO: FORMAL_QUALITY_SCENARIO,
    computeCategoryEvaluation: computeCategoryEvaluation,
    computeCategoryComparison: computeCategoryComparison,
  }
}
