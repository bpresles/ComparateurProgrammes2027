/** Adaptateur secondaire statique pour les données socio-fiscales de référence. */
import type { TaxRepositoryPort } from '../../../application/ports/repositories'
import { TAX_SCHEDULES } from './data/taxBrackets'
import {
  BENEFIT_SCHEDULES_2026,
  INCOME_TAX_SCHEDULE_2026,
  REFERENCE_MICRO_MEASURES,
  MICRO_MEASURE_PARAMS,
  SAMPLE_PROFILES,
  CANDIDATE_PENSION_BENCHMARKS,
  NON_DEDUCTIBLE_CSG_RATES_2026,
  AGE_BRACKETS,
} from './data/referenceTaxation'
import type { ReferenceTaxationData } from '../../../domain/myCandidate/contracts'

const DONNEES_FISCALITE_STATIQUE: ReferenceTaxationData = {
  ageBrackets: AGE_BRACKETS,
  incomeTaxSchedule2026: INCOME_TAX_SCHEDULE_2026,
  benefitSchedules2026: BENEFIT_SCHEDULES_2026,
  nonDeductibleCsgRates2026: NON_DEDUCTIBLE_CSG_RATES_2026,
  candidatePensionBenchmarks: CANDIDATE_PENSION_BENCHMARKS,
  microMeasureParams: MICRO_MEASURE_PARAMS,
  referenceMicroMeasures: REFERENCE_MICRO_MEASURES,
  sampleProfiles: SAMPLE_PROFILES,
}

export function createStaticTaxRepository(): TaxRepositoryPort {
  return {
    getTaxData: () => DONNEES_FISCALITE_STATIQUE,
    listAgeBrackets: () => AGE_BRACKETS,
    listSampleProfiles: () => SAMPLE_PROFILES,
    getTaxSchedules: () => TAX_SCHEDULES,
  }
}
