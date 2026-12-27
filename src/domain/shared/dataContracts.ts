/**
 * Contrats de données injectables dans le domaine pur (sans dépendre de `data/`).
 */
import type {
  InstrumentCategory,
  LegalTier,
  DistributionParameters,
  ExecutionScenario,
  InstrumentDirection,
  MeasureSubType,
} from './types'

export interface MacroBaseline2026 {
  readonly year: number
  readonly gdp2025Bn: number
  readonly nominalGdpBn: number
  readonly realGrowthPct: number
  readonly deflatorPct: number
  readonly cpiInflationPct: number
  readonly iloUnemploymentPct: number
  readonly nairuPct: number
  readonly activePopulationM: number
  readonly revenuePctGdp: number
  readonly spendingPctGdp: number
  readonly primarySpendingPctGdp: number
  readonly interestPctGdp: number
  readonly deficitPctGdp: number
  readonly debt2026Bn: number
  readonly debtPctGdp: number
  readonly implicitRatePct: number
  readonly debtMaturityYears: number
  readonly rolloverRate: number
  readonly ecbOatStockBn: number
  readonly annualEcbRolloverBn: number
}

export interface BaselineParameters {
  readonly potentialGrowthPct: readonly number[]
  readonly outputGapPct: readonly number[]
  readonly inflationPct: readonly number[]
  readonly cpiInflationPct: readonly number[]
  readonly nairuPct: readonly number[]
  readonly interestPctGdp: readonly (number | null)[]
  readonly primarySpendingPctGdp: readonly number[]
  readonly oatMarketRatePct: readonly number[]
}

export interface ExecutionScenarioMetadata {
  readonly id: ExecutionScenario
  readonly label: string
  readonly shortLabel: string
  readonly legend: string
  readonly tooltip: string
}

export type IrfKey =
  | InstrumentCategory
  | 'tva_baisse'
  | 'fraude_fiscale'
  | 'ttf'
  | 'niches_fiscales'
  | 'mutuelles'
  | 'capitalisation'
  | 'regularisation'
  | 'contribution_ue'
  | 'investissement_hors_apu'

export interface MacroModelParameters {
  readonly executionScenarios: readonly ExecutionScenarioMetadata[]
  readonly scenarioMeta: Readonly<Record<ExecutionScenario, ExecutionScenarioMetadata>>
  readonly categoryDirection: Readonly<Record<InstrumentCategory, InstrumentDirection>>
  readonly medianExecutionRates: Readonly<Record<InstrumentCategory, number>>
  readonly medianSubTypeExecutionRates: Readonly<Partial<Record<MeasureSubType, number>>>
  readonly legalTierRates: Readonly<Record<ExecutionScenario, Readonly<Record<LegalTier, number>>>>
  readonly medianTierBRates: {
    readonly flechage_epargne: number
    readonly bce_secondaire: number
  }
  readonly medianLeverExecutionRates: {
    readonly nationalBankingHub: number
    readonly privateOffGovInvestment: number
    readonly pensions: number
    readonly laborMarket: number
    readonly smic: number
    readonly priceRegulation: number
    readonly avoidedCosts: number
    readonly migration: number
  }
  readonly irfTable: Readonly<Record<IrfKey, readonly number[]>>
  readonly supplyCoeff: {
    readonly netCapitalReturn: number
    readonly thetaPension: number
    readonly pensionSmoothing: number
    readonly thetaLabor: number
    readonly laborSmoothing: number
    readonly thetaProd: number
    readonly prodSmoothing: number
    readonly thetaCap: number
    readonly capSmoothing: number
    readonly thetaMig: number
    readonly migSmoothing: number
    readonly hysteresisPerUnderemploymentPt: number
    readonly ogHysteresisThreshold: number
    readonly hysteresisCap: number
    readonly confidenceBonus100: number
  }
  readonly demandCoeff: {
    readonly kappaMin: number
    readonly kappaMax: number
    readonly kappaSlope: number
    readonly rateFeedback: number
    readonly realRateDisinflationWeight: number
    readonly currentOverheatThreshold: number
    readonly postLeakageRetention: number
    readonly investOverheatThreshold: number
    readonly postLeakageInvRetention: number
    readonly phillipsSlope: number
    readonly minWageInflationCost: number
    readonly migShortageInflationPerFlowPt: number
    readonly inflationFloor: number
    readonly priceRegDemandCoeff: number
  }
  readonly laborCoeff: {
    readonly okun: number
    readonly nairuConvergence: number
    readonly publicEmploymentCoeff: number
    readonly directSectorEmploymentCoeff: number
    readonly minUnemployment: number
    readonly maxUnemployment: number
    readonly nairuMinWagePer10Pct: number
    readonly nairuStandardContrib: number
    readonly nairuHighContrib: number
    readonly instUnemploymentSmoothing: number
    readonly nairuMigShortagePerPt: number
    readonly pensionHikeFriction: number
    readonly pensionCutFriction: number
    readonly pensionFrictionDecay: number
  }
  readonly financesCoeff: {
    readonly activityRevenueRate: number
    readonly unemploymentStabilizer: number
    readonly spreadPerDebtPt: number
    readonly spreadSurcharge130: number
    readonly debtSpreadThreshold: number
    readonly spreadPerDeficitPt: number
    readonly goldenRuleInstSpread: number
    readonly credibleDeficitImprovementThreshold: number
    readonly primaryDeficitShockThreshold: number
    readonly primaryDeficitShockSlope: number
    readonly primaryDeficitShockCap: number
    readonly confrontationInstSpread: number
    readonly confrontationDeficitLowThreshold: number
    readonly confrontationDeficitHighThreshold: number
    readonly confrontationRatioFloor: number
    readonly privateMarketShareUnderFullTreasury: number
    readonly spreadMin: number
    readonly spreadMax: number
    readonly minMarketRate: number
  }
}

export interface LivingStandardComposition2021 {
  readonly salaires: readonly number[]
  readonly pensions: readonly number[]
  readonly allocations_chomage: readonly number[]
  readonly minima_sociaux: readonly number[]
  readonly prestations_logement: readonly number[]
  readonly prestations_familiales: readonly number[]
  readonly prime_activite: readonly number[]
  readonly revenus_patrimoine: readonly number[]
  readonly revenus_independants: readonly number[]
  readonly csg_crds: readonly number[]
  readonly ir_patrimoine: readonly number[]
}

export interface DistributionCalibration {
  readonly distributionClassesCount: number
  readonly erfs2024PopulationScopeM: number
  readonly erfs2021CuScopeM: number
  readonly medianLivingStandard2024: number
  readonly livingStandardGini2024: number
  readonly povertyRate2024: number
  readonly decileThresholds2024: readonly number[]
  readonly livingStandardP95_2024: number
  readonly decileAverages2024: readonly number[]
  readonly priceFactor2026Over2024: number
  readonly householdConsumptionGdpShare: number
  readonly householdConsumption2026Bn: number
  readonly immediateVatPassthrough: number
  readonly longTermVatPassthrough: number
  readonly energyTaxPassthrough: number
  readonly taxHikePassthrough: number
  readonly taxCutPassthrough: number
  readonly cutPassthroughRange: { readonly low: number; readonly high: number }
  readonly immigrationSavingsCashShare: number
  readonly centralDistributionParams: DistributionParameters
  readonly livingStandardComposition2021: LivingStandardComposition2021
  readonly dubeMinWageIncidenceCurve: readonly { readonly q: number; readonly elasticity: number }[]
}

export interface MacroContext {
  readonly years: readonly number[]
  readonly reformYears: readonly number[]
  readonly summaryYears: readonly number[]
  readonly baseline2026: MacroBaseline2026
  readonly baselineTrend: BaselineParameters
  readonly modelParameters: MacroModelParameters
  readonly distributionCalibration: DistributionCalibration
}

export interface ProgramsContext {
  readonly candidates: readonly import('./types').CandidateProgram[]
  readonly allSeries: readonly import('./types').SeriesMetadata[]
  readonly categories: readonly import('../programs/types').CategoryDefinition[]
  readonly categoriesById: Readonly<
    Record<import('../programs/types').ProgramCategoryId, import('../programs/types').CategoryDefinition>
  >
  readonly thematicPrograms: Readonly<
    Record<import('../programs/types').ProgramCategoryId, import('../programs/types').ProgramCategoryData>
  >
}
