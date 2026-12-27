/** Adaptateur secondaire statique pour le socle macroéconomique, la distribution et les précédents H1–H11. */
import type { MacroRepositoryPort } from '../../../application/ports/repositories'
import {
  YEARS,
  REFORM_YEARS,
  SUMMARY_YEARS,
  BASELINE_2026,
  BASELINE_TREND_PARAMS,
} from './data/baseline'
import {
  LIVING_STANDARD_P95_2024,
  LIVING_STANDARD_COMPOSITION_2021,
  HOUSEHOLD_CONSUMPTION_2026_BN,
  DUBE_MIN_WAGE_INCIDENCE_CURVE,
  PRICE_FACTOR_2026_OVER_2024,
  CUT_PASSTHROUGH_RANGE,
  LIVING_STANDARD_GINI_2024,
  DECILE_AVERAGES_2024,
  DISTRIBUTION_CLASSES_COUNT,
  ERFS_2021_CU_SCOPE_M,
  MEDIAN_LIVING_STANDARD_2024,
  CENTRAL_DISTRIBUTION_PARAMS,
  HOUSEHOLD_CONSUMPTION_GDP_SHARE,
  IMMIGRATION_SAVINGS_CASH_SHARE,
  ERFS_2024_POPULATION_SCOPE_M,
  DECILE_THRESHOLDS_2024,
  POVERTY_RATE_2024,
  TAX_CUT_PASSTHROUGH,
  ENERGY_TAX_PASSTHROUGH,
  TAX_HIKE_PASSTHROUGH,
  IMMEDIATE_VAT_PASSTHROUGH,
  LONG_TERM_VAT_PASSTHROUGH,
} from './data/distribution'
import {
  DEMAND_COEFF,
  FINANCES_COEFF,
  SUPPLY_COEFF,
  LABOR_COEFF,
  EXECUTION_SCENARIOS,
  SCENARIO_META,
  CATEGORY_DIRECTION,
  IRF_TABLE,
  MEDIAN_LEVER_EXECUTION_RATES,
  MEDIAN_EXECUTION_RATES,
  MEDIAN_SUBTYPE_EXECUTION_RATES,
  MEDIAN_TIER_B_RATES,
  LEGAL_TIER_RATES,
} from './data/modelParameters'
import { HISTORICAL_PRECEDENTS } from './data/historicalPrecedents'
import type { MacroContext } from '../../../domain/shared/dataContracts'

const CONTEXTE_MACRO_STATIQUE: MacroContext = {
  years: YEARS,
  reformYears: REFORM_YEARS,
  summaryYears: SUMMARY_YEARS,
  baseline2026: BASELINE_2026,
  baselineTrend: BASELINE_TREND_PARAMS,
  modelParameters: {
    executionScenarios: EXECUTION_SCENARIOS,
    scenarioMeta: SCENARIO_META,
    categoryDirection: CATEGORY_DIRECTION,
    medianExecutionRates: MEDIAN_EXECUTION_RATES,
    medianSubTypeExecutionRates: MEDIAN_SUBTYPE_EXECUTION_RATES,
    legalTierRates: LEGAL_TIER_RATES,
    medianTierBRates: MEDIAN_TIER_B_RATES,
    medianLeverExecutionRates: MEDIAN_LEVER_EXECUTION_RATES,
    irfTable: IRF_TABLE,
    supplyCoeff: SUPPLY_COEFF,
    demandCoeff: DEMAND_COEFF,
    laborCoeff: LABOR_COEFF,
    financesCoeff: FINANCES_COEFF,
  },
  distributionCalibration: {
    distributionClassesCount: DISTRIBUTION_CLASSES_COUNT,
    erfs2024PopulationScopeM: ERFS_2024_POPULATION_SCOPE_M,
    erfs2021CuScopeM: ERFS_2021_CU_SCOPE_M,
    medianLivingStandard2024: MEDIAN_LIVING_STANDARD_2024,
    livingStandardGini2024: LIVING_STANDARD_GINI_2024,
    povertyRate2024: POVERTY_RATE_2024,
    decileThresholds2024: DECILE_THRESHOLDS_2024,
    livingStandardP95_2024: LIVING_STANDARD_P95_2024,
    decileAverages2024: DECILE_AVERAGES_2024,
    priceFactor2026Over2024: PRICE_FACTOR_2026_OVER_2024,
    householdConsumptionGdpShare: HOUSEHOLD_CONSUMPTION_GDP_SHARE,
    householdConsumption2026Bn: HOUSEHOLD_CONSUMPTION_2026_BN,
    immediateVatPassthrough: IMMEDIATE_VAT_PASSTHROUGH,
    longTermVatPassthrough: LONG_TERM_VAT_PASSTHROUGH,
    energyTaxPassthrough: ENERGY_TAX_PASSTHROUGH,
    taxHikePassthrough: TAX_HIKE_PASSTHROUGH,
    taxCutPassthrough: TAX_CUT_PASSTHROUGH,
    cutPassthroughRange: CUT_PASSTHROUGH_RANGE,
    immigrationSavingsCashShare: IMMIGRATION_SAVINGS_CASH_SHARE,
    centralDistributionParams: CENTRAL_DISTRIBUTION_PARAMS,
    livingStandardComposition2021: LIVING_STANDARD_COMPOSITION_2021,
    dubeMinWageIncidenceCurve: DUBE_MIN_WAGE_INCIDENCE_CURVE,
  },
}

export function createStaticMacroRepository(): MacroRepositoryPort {
  return {
    getMacroContext: () => CONTEXTE_MACRO_STATIQUE,
    listHistoricalPrecedents: () => HISTORICAL_PRECEDENTS,
  }
}
