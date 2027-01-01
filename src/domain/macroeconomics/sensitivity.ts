/**
 * Analyse pure de sensibilité macroéconomique : variations de trajectoire de référence
 * (optimiste / centrale / dégradée) et 7 perturbations paramétriques (multiplicateurs,
 * migration, prêts hors APU, distribution, répercussion TVA).
 * Zéro dépendance hors `domain/macroeconomics` et `domain/shared`.
 */
import type { IrfKey, MacroContext } from '../shared/dataContracts'
import type { CandidateProgram, ExecutionScenario, CandidateId, SeriesMetadata } from '../shared/types'
import { computeComparison, type FullComparison } from './comparator'

export type BaselineVariantId = 'optimiste' | 'centrale' | 'degradee'

export type ParametricVariantId =
  | 'multiplicateurs-bas'
  | 'multiplicateurs-hauts'
  | 'migration-prudente'
  | 'prets-hors-apu-bas'
  | 'prets-hors-apu-haut'
  | 'distribution-alpha-bas'
  | 'taxes-conso-baisse-faible'

export type SensitivityHorizon = '2027-2035' | 2030 | 2032 | 2035

export type SensitivityWeightProfile =
  | 'equilibre-3-piliers'
  | 'parts-egales'
  | 'finances-publiques'
  | 'emploi-niveau-vie'

export interface BaselineVariantMeta {
  readonly id: BaselineVariantId
  readonly label: string
  readonly description: string
}

export interface ParametricVariantMeta {
  readonly id: ParametricVariantId
  readonly label: string
  readonly description: string
}

export const BASELINE_VARIANTS: readonly BaselineVariantMeta[] = [
  {
    id: 'optimiste',
    label: 'Trajectoire optimiste',
    description: 'Croissance potentielle +0,4 pt/an et taux OAT −0,8 pt (plancher 2,0 %) dès 2027.',
  },
  {
    id: 'centrale',
    label: 'Trajectoire centrale',
    description: 'Hypothèses tendancielles de référence (Insee / Commission européenne / PLF 2027).',
  },
  {
    id: 'degradee',
    label: 'Trajectoire dégradée',
    description: 'Croissance potentielle −0,4 pt/an (plancher 0,2 %) et taux OAT +1,0 pt dès 2027.',
  },
] as const

export const PARAMETRIC_VARIANTS: readonly ParametricVariantMeta[] = [
  {
    id: 'multiplicateurs-bas',
    label: 'Multiplicateurs budgétaires bas (× 0,8)',
    description: 'Toutes les réponses impulsionnelles (IRF) multipliées par 0,8.',
  },
  {
    id: 'multiplicateurs-hauts',
    label: 'Multiplicateurs budgétaires hauts (× 1,2)',
    description: 'Toutes les réponses impulsionnelles (IRF) multipliées par 1,2.',
  },
  {
    id: 'migration-prudente',
    label: 'Élasticité migratoire prudente (θ_mig = 0,55)',
    description: 'Élasticité du PIB potentiel à la population active migratoire ramenée de 0,95 à 0,55.',
  },
  {
    id: 'prets-hors-apu-bas',
    label: 'Tirage prêts hors APU bas (40 %)',
    description: 'Taux d’absorption des prêts de pôle bancaire national ramené de 60 % à 40 %.',
  },
  {
    id: 'prets-hors-apu-haut',
    label: 'Tirage prêts hors APU haut (80 %)',
    description: 'Taux d’absorption des prêts de pôle bancaire national relevé de 60 % à 80 %.',
  },
  {
    id: 'distribution-alpha-bas',
    label: 'Transmission PIB → revenu médian basse (0,50)',
    description: 'Part du PIB potentiel transmise au revenu primaire médian ramenée à 0,50.',
  },
  {
    id: 'taxes-conso-baisse-faible',
    label: 'Répercussion faible des baisses de TVA (15 %)',
    description: 'Transmission aux prix des baisses de TVA/accises ramenée à 15 %.',
  },
] as const

export interface SensitivityRankedCandidate {
  readonly id: CandidateId
  readonly name: string
  readonly shortName: string
  readonly party: string
  readonly rank: number
  readonly score: number
}

export type RankComparisonFn = (
  comparison: FullComparison,
  horizon: SensitivityHorizon,
  weightProfile: SensitivityWeightProfile,
) => readonly SensitivityRankedCandidate[]

export interface MacroSensitivityRow {
  readonly id: CandidateId
  readonly name: string
  readonly shortName: string
  readonly party: string
  readonly centralRank: number
  readonly centralScore: number
  readonly parametricMin: number
  readonly parametricMax: number
  readonly baselineScores: Readonly<Record<BaselineVariantId, number>>
  readonly baselineRanks: Readonly<Record<BaselineVariantId, number>>
  readonly minRank: number
  readonly maxRank: number
  readonly stableRankAcrossBaselines: boolean
  readonly closeToPrevious: boolean
  readonly uncertaintyGroup: number
}

export interface MacroSensitivityResult {
  readonly scenario: ExecutionScenario
  readonly horizon: SensitivityHorizon
  readonly weightProfile: SensitivityWeightProfile
  readonly baselineRanksIdentical: boolean
  readonly variantCount: number
  readonly variants: readonly { readonly id: ParametricVariantId; readonly label: string }[]
  readonly rows: readonly MacroSensitivityRow[]
}

function buildBaselineContext(ctx: MacroContext, variant: BaselineVariantId): MacroContext {
  if (variant === 'centrale') return ctx
  const { potentialGrowthPct, oatMarketRatePct } = ctx.baselineTrend
  if (variant === 'optimiste') {
    return {
      ...ctx,
      baselineTrend: {
        ...ctx.baselineTrend,
        potentialGrowthPct: potentialGrowthPct.map((v, idx) => (idx >= 1 ? v + 0.4 : v)),
        oatMarketRatePct: oatMarketRatePct.map((v, idx) => (idx >= 1 ? Math.max(2.0, v - 0.8) : v)),
      },
    }
  }
  return {
    ...ctx,
    baselineTrend: {
      ...ctx.baselineTrend,
      potentialGrowthPct: potentialGrowthPct.map((v, idx) => (idx >= 1 ? Math.max(0.2, v - 0.4) : v)),
      oatMarketRatePct: oatMarketRatePct.map((v, idx) => (idx >= 1 ? v + 1.0 : v)),
    },
  }
}

function scaleIrfTable(
  irfTable: MacroContext['modelParameters']['irfTable'],
  factor: number,
): MacroContext['modelParameters']['irfTable'] {
  const scaled = {} as Record<IrfKey, readonly number[]>
  for (const key of Object.keys(irfTable) as IrfKey[]) {
    scaled[key] = irfTable[key].map((v) => v * factor)
  }
  return scaled
}

function buildParametricContext(ctx: MacroContext, variant: ParametricVariantId): MacroContext {
  const { modelParameters: mp, distributionCalibration: cal } = ctx
  switch (variant) {
    case 'multiplicateurs-bas':
      return {
        ...ctx,
        modelParameters: { ...mp, irfTable: scaleIrfTable(mp.irfTable, 0.8) },
      }
    case 'multiplicateurs-hauts':
      return {
        ...ctx,
        modelParameters: { ...mp, irfTable: scaleIrfTable(mp.irfTable, 1.2) },
      }
    case 'migration-prudente':
      return {
        ...ctx,
        modelParameters: {
          ...mp,
          supplyCoeff: { ...mp.supplyCoeff, thetaMig: 0.55 },
        },
      }
    case 'prets-hors-apu-bas':
      return {
        ...ctx,
        modelParameters: {
          ...mp,
          medianLeverExecutionRates: { ...mp.medianLeverExecutionRates, nationalBankingHub: 0.4 },
        },
      }
    case 'prets-hors-apu-haut':
      return {
        ...ctx,
        modelParameters: {
          ...mp,
          medianLeverExecutionRates: { ...mp.medianLeverExecutionRates, nationalBankingHub: 0.8 },
        },
      }
    case 'distribution-alpha-bas':
      return {
        ...ctx,
        distributionCalibration: {
          ...cal,
          centralDistributionParams: {
            ...cal.centralDistributionParams,
            potentialPassThrough: 0.5,
          },
        },
      }
    case 'taxes-conso-baisse-faible':
      return {
        ...ctx,
        distributionCalibration: {
          ...cal,
          taxCutPassthrough: 0.15,
        },
      }
  }
}

function indexRankedById(
  ranked: readonly SensitivityRankedCandidate[],
): Map<CandidateId, SensitivityRankedCandidate> {
  const map = new Map<CandidateId, SensitivityRankedCandidate>()
  for (const row of ranked) map.set(row.id, row)
  return map
}

/**
 * Exécute les variantes de trajectoire tendancielle (3) et de paramètres (7) pour mesurer la
 * robustesse du classement macroéconomique global et regrouper les programmes proches.
 */
export function computeMacroSensitivity(params: {
  readonly scenario: ExecutionScenario
  readonly horizon: SensitivityHorizon
  readonly weightProfile: SensitivityWeightProfile
  readonly baselineSeries: SeriesMetadata
  readonly candidates: readonly CandidateProgram[]
  readonly macroContext: MacroContext
  readonly rankComparison: RankComparisonFn
  readonly centralComparison?: FullComparison
}): MacroSensitivityResult {
  const {
    scenario,
    horizon,
    weightProfile,
    baselineSeries,
    candidates,
    macroContext,
    rankComparison,
    centralComparison,
  } = params

  const runVariant = (variantCtx: MacroContext, overrideComp?: FullComparison) => {
    const comp =
      overrideComp ??
      computeComparison(scenario, {
        baselineSeries,
        candidates,
        macroContext: variantCtx,
      })
    return rankComparison(comp, horizon, weightProfile)
  }

  const centralRanked = runVariant(macroContext, centralComparison)
  const optimisticRanked = indexRankedById(runVariant(buildBaselineContext(macroContext, 'optimiste')))
  const degradedRanked = indexRankedById(runVariant(buildBaselineContext(macroContext, 'degradee')))
  const centralMap = indexRankedById(centralRanked)

  const parametricMaps = PARAMETRIC_VARIANTS.map((v) =>
    indexRankedById(runVariant(buildParametricContext(macroContext, v.id))),
  )

  const baseRows = centralRanked.map((central) => {
    const opt = optimisticRanked.get(central.id)!
    const deg = degradedRanked.get(central.id)!
    const cent = centralMap.get(central.id)!

    const parametricScores = [central.score]
    const allRanks = [opt.rank, cent.rank, deg.rank]

    for (const pMap of parametricMaps) {
      const item = pMap.get(central.id)!
      parametricScores.push(item.score)
      allRanks.push(item.rank)
    }

    return {
      id: central.id,
      name: central.name,
      shortName: central.shortName,
      party: central.party,
      centralRank: central.rank,
      centralScore: central.score,
      parametricMin: Math.min(...parametricScores),
      parametricMax: Math.max(...parametricScores),
      baselineScores: {
        optimiste: opt.score,
        centrale: cent.score,
        degradee: deg.score,
      },
      baselineRanks: {
        optimiste: opt.rank,
        centrale: cent.rank,
        degradee: deg.rank,
      },
      minRank: Math.min(...allRanks),
      maxRank: Math.max(...allRanks),
      stableRankAcrossBaselines: opt.rank === cent.rank && cent.rank === deg.rank,
    }
  })

  const rows: MacroSensitivityRow[] = []
  let currentGroup = 1
  for (let i = 0; i < baseRows.length; i++) {
    const curr = baseRows[i]!
    const prev = i > 0 ? baseRows[i - 1]! : null
    const gap = prev ? prev.centralScore - curr.centralScore : Infinity
    const rangesOverlap = prev
      ? curr.parametricMax >= prev.parametricMin && prev.parametricMax >= curr.parametricMin
      : false
    const closeToPrevious = prev !== null && (gap < 2.0 || (rangesOverlap && gap < 3.0))
    if (i > 0 && !closeToPrevious) {
      currentGroup += 1
    }
    rows.push({
      ...curr,
      closeToPrevious,
      uncertaintyGroup: currentGroup,
    })
  }

  return {
    scenario,
    horizon,
    weightProfile,
    baselineRanksIdentical: rows.every((r) => r.stableRankAcrossBaselines),
    variantCount: PARAMETRIC_VARIANTS.length,
    variants: PARAMETRIC_VARIANTS.map((v) => ({ id: v.id, label: v.label })),
    rows,
  }
}
