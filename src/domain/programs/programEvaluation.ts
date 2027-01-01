/** Évaluation pure de la qualité formelle et crédibilité et de l’impact sur le fond d’une catégorie. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import type { AmountDispute, CandidateId, ExecutionScenario } from '../shared/types'
import { createSubstanceEvaluationModule } from './substanceEvaluation'
import { computeMeasureRatios, type CandidateDisputeLookup } from './measureEvaluation'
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
  candidateDisputes?: CandidateDisputeLookup,
): { formalEvaluation: FormalEvaluation; ratios: ReturnType<typeof computeMeasureRatios> } {
  const ratios = computeMeasureRatios(mesures, scenario, candidateDisputes)
  const nbBudgetaires = mesures.filter((m) => m.costingLevel !== 'sans-objet').length
  const f1Description =
    ratios.documentedAxes === 0
      ? `Aucun axe documenté sur ${mesures.length} dans les sources publiques.`
      : ratios.documentedAxes === 1
        ? `1 axe sur ${mesures.length} documenté dans les sources publiques.`
        : `${ratios.documentedAxes} axes sur ${mesures.length} documentés dans les sources publiques.`
  const disputeDetails: string[] = []
  if (ratios.outOfRangeAxes > 0) {
    disputeDetails.push(
      ratios.outOfRangeAxes === 1
        ? '1 axe hors fourchette d’audit'
        : `${ratios.outOfRangeAxes} axes hors fourchette d’audit`,
    )
  }
  const contestedOnly = ratios.disputedAxes - ratios.outOfRangeAxes
  if (contestedOnly > 0) {
    disputeDetails.push(
      contestedOnly === 1 ? '1 axe contesté' : `${contestedOnly} axes contestés`,
    )
  }
  const baseF2 =
    nbBudgetaires === 0
      ? 'Aucun axe à incidence budgétaire dans ce domaine.'
      : ratios.costedAxes === 0
        ? `Aucun axe chiffré sur ${nbBudgetaires} à incidence budgétaire.`
        : ratios.costedAxes === 1
          ? `1 axe chiffré sur ${nbBudgetaires} à incidence budgétaire.`
          : `${ratios.costedAxes} axes chiffrés sur ${nbBudgetaires} à incidence budgétaire.`
  const f2Description =
    disputeDetails.length > 0 && nbBudgetaires > 0
      ? `${baseF2.slice(0, -1)} (${disputeDetails.join(', ')}).`
      : baseF2
  const f1: FormalPillarSubScore = {
    id: 'F1',
    title: `Complétude et précision des ${mesures.length} axes`,
    description: f1Description,
    score: 35 * ratios.precision,
    max: 35,
  }
  const f2: FormalPillarSubScore = {
    id: 'F2',
    title: 'Rigueur et crédibilité du chiffrage',
    description: f2Description,
    score: 35 * ratios.costing,
    max: 35,
  }
  const f3: FormalPillarSubScore = {
    id: 'F3',
    title: 'Réalisme et faisabilité juridique et opérationnelle',
    description:
      scenario === 'median'
        ? 'À droit et traités constants : vecteur juridique (60 %) et capacités RH/industrielles (40 %), calculés sur les axes documentés.'
        : scenario === 'rupture'
          ? 'En rupture ou révision des traités : vecteur juridique (60 %) et capacités RH/industrielles (40 %), calculés sur les axes documentés.'
          : 'À 100 % : vecteur juridique (60 %) et capacités RH/industrielles (40 %), calculés sur les axes documentés.',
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

export const SUBSTANCE_SCENARIO: ExecutionScenario = 'rupture'
export const FORMAL_QUALITY_SCENARIO: ExecutionScenario = 'median'

export function createProgramEvaluationModule(
  ctx: Pick<ProgramsContext, 'candidates' | 'categoriesById' | 'thematicPrograms' | 'allSeries'>,
) {
  const fond = createSubstanceEvaluationModule(ctx)
  const disputesByCandidate = new Map<CandidateId, ReadonlyMap<string, AmountDispute>>()
  for (const candidate of ctx.candidates) {
    const map = new Map<string, AmountDispute>()
    for (const m of candidate.measures) {
      if (m.dispute) map.set(m.id, m.dispute)
    }
    disputesByCandidate.set(candidate.id, map)
  }

  function computeCategoryEvaluation(
    categorieId: ProgramCategoryId,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): CategoryEvaluation {
    const mesures = ctx.thematicPrograms[categorieId].measuresByCandidate[candidatId]
    const { formalEvaluation, ratios } = computeMeasuresFormalEvaluation(
      mesures,
      FORMAL_QUALITY_SCENARIO,
      disputesByCandidate.get(candidatId),
    )
    const evaluationFond = fond.computeSubstanceEvaluation(categorieId, candidatId, comparaison)

    return {
      candidateId: candidatId,
      categoryId: categorieId,
      scenario: comparaison.scenario,
      exactSum: evaluationFond.exactSum,
      finalScore: evaluationFond.finalScore,
      substanceEvaluation: evaluationFond,
      formalEvaluation: formalEvaluation,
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
    SUBSTANCE_SCENARIO,
    FORMAL_QUALITY_SCENARIO: FORMAL_QUALITY_SCENARIO,
    computeCategoryEvaluation: computeCategoryEvaluation,
    computeCategoryComparison: computeCategoryComparison,
  }
}
