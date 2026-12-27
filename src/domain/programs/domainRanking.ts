/** Classement pur des candidats par domaine et global sur l’ensemble des domaines. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import { createOrderById } from '../shared/indexing'
import type { CandidateId, ExecutionScenario } from '../shared/types'
import type { RankingCriterion } from './ranking'
import { createProgramEvaluationModule } from './programEvaluation'
import type {
  ProgramCategoryId,
  CategoryEvaluation,
  EvaluationMode,
  CategoryDefinition,
} from './types'

export type RankingDomain = 'global-domaines' | ProgramCategoryId
export type EconomyRankingSubView = 'programme' | RankingCriterion

export interface DomainRankingRow {
  id: CandidateId
  name: string
  shortName: string
  party: string
  colorVar: string
  rank: number
  exactScore: number
  finalScore: number
  exactSubstanceScore: number
  substanceScore: number
  exactFormalScore: number
  formalScore: number
  evaluation: CategoryEvaluation
}

export interface DomainRankingResult {
  domain: ProgramCategoryId
  categoryDef: CategoryDefinition
  scenario: ExecutionScenario
  mode: EvaluationMode
  rows: readonly DomainRankingRow[]
}

export interface GlobalDomainRankingRow {
  id: CandidateId
  name: string
  shortName: string
  party: string
  colorVar: string
  rank: number
  exactScore: number
  finalScore: number
  exactSubstanceScore: number
  substanceScore: number
  exactFormalScore: number
  formalScore: number
  byCategory: Record<ProgramCategoryId, CategoryEvaluation>
}

export interface GlobalDomainRankingResult {
  scenario: ExecutionScenario
  mode: EvaluationMode
  rows: readonly GlobalDomainRankingRow[]
}

export function createDomainRankingModule(ctx: ProgramsContext) {
  const { computeCategoryEvaluation: computeCategoryEvaluation } = createProgramEvaluationModule(ctx)
  const ordreAlpha = createOrderById(ctx.candidates.map((c) => c.id))

  function assignRanks<T extends { id: CandidateId; exactScore: number }>(
    items: readonly T[],
  ): (T & { rank: number })[] {
    const tries = [...items].sort((a, b) => {
      const diff = b.exactScore - a.exactScore
      if (Math.abs(diff) > 1e-6) return diff
      return ordreAlpha[a.id] - ordreAlpha[b.id]
    })

    let dernierRang = 0
    let dernierScore: number | null = null

    return tries.map((item, idx) => {
      const rang =
        dernierScore !== null && Math.abs(item.exactScore - dernierScore) < 1e-4
          ? dernierRang
          : idx + 1
      dernierRang = rang
      dernierScore = item.exactScore
      return { ...item, rank: rang }
    })
  }

  function computeDomainRanking(
    comparaison: FullComparison,
    domaine: ProgramCategoryId,
    mode: EvaluationMode = 'fond',
  ): DomainRankingResult {
    const rubrique = ctx.categoriesById[domaine]
    const items = ctx.candidates.map((candidat) => {
      const evaluation = computeCategoryEvaluation(domaine, candidat.id, comparaison)
      const scoreFondExact = evaluation.substanceEvaluation.exactSum
      const noteFond = evaluation.substanceEvaluation.finalScore
      const scoreFormeExact = evaluation.formalEvaluation.exactSum
      const noteForme = evaluation.formalEvaluation.finalScore
      const scoreExact = mode === 'fond' ? scoreFondExact : scoreFormeExact
      const noteFinale = mode === 'fond' ? noteFond : noteForme

      return {
        id: candidat.id,
        name: candidat.name,
        shortName: candidat.shortName,
        party: candidat.party,
        colorVar: candidat.colorVar,
        exactScore: scoreExact,
        finalScore: noteFinale,
        exactSubstanceScore: scoreFondExact,
        substanceScore: noteFond,
        exactFormalScore: scoreFormeExact,
        formalScore: noteForme,
        evaluation,
      }
    })

    return {
      domain: domaine,
      categoryDef: rubrique,
      scenario: comparaison.scenario,
      mode,
      rows: assignRanks(items),
    }
  }

  function computeGlobalDomainRanking(
    comparaison: FullComparison,
    mode: EvaluationMode = 'fond',
  ): GlobalDomainRankingResult {
    const nbCat = ctx.categories.length
    const items = ctx.candidates.map((candidat) => {
      const parCategorie = {} as Record<ProgramCategoryId, CategoryEvaluation>
      let sommeFond = 0
      let sommeForme = 0
      for (const cat of ctx.categories) {
        const ev = computeCategoryEvaluation(cat.id, candidat.id, comparaison)
        parCategorie[cat.id] = ev
        sommeFond += ev.substanceEvaluation.exactSum
        sommeForme += ev.formalEvaluation.exactSum
      }
      const scoreFondExact = sommeFond / nbCat
      const scoreFormeExact = sommeForme / nbCat
      const scoreExact = mode === 'fond' ? scoreFondExact : scoreFormeExact
      return {
        id: candidat.id,
        name: candidat.name,
        shortName: candidat.shortName,
        party: candidat.party,
        colorVar: candidat.colorVar,
        exactScore: scoreExact,
        finalScore: Math.round(scoreExact),
        exactSubstanceScore: scoreFondExact,
        substanceScore: Math.round(scoreFondExact),
        exactFormalScore: scoreFormeExact,
        formalScore: Math.round(scoreFormeExact),
        byCategory: parCategorie,
      }
    })

    return {
      scenario: comparaison.scenario,
      mode,
      rows: assignRanks(items),
    }
  }

  return {
    computeDomainRanking: computeDomainRanking,
    computeGlobalDomainRanking: computeGlobalDomainRanking,
  }
}
