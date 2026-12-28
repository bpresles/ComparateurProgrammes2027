/** Agrégation annuelle pure des mesures et leviers d'un programme. */
import type { IrfKey } from '../shared/dataContracts'
import type {
  DistributionFlow,
  ExecutionScenario,
  MeasureSubType,
  ProgramMeasure,
  StructuralLevers,
} from '../shared/types'
import type { DistributionModule } from './distribution'
import { computeMeasureDistributionEffect } from './distributionBlock'
import type { MacroEnvironment } from './engineEnvironment'
import {
  effectiveMeasureAmount,
  measureProfile,
  offGovernmentInvestmentExecutionRate,
} from './executionRates'

export interface YearlyAggregates {
  spendingBnConst: number
  revenueBnConst: number
  publicInvBnConst: number
  netProductiveCapitalBnConst: number
  domesticProdCitTaxesBnConst: number
  capitalAndLoopholeTaxesBnConst: number
  standardContributionsBnConst: number
  highContributionsBnConst: number
  offGovInvBnConst: number
  byIrfKey: Partial<Record<IrfKey, number>>
  distributionFlows: DistributionFlow[]
  /** Choc direct sur l'IPC, en points de pourcentage annuels. */
  directCpiPriceShockPts: number
  /** Part énergie du choc direct, pour son incidence différenciée par décile. */
  directEnergyPriceShockPts: number
}

const SUBTYPE_IRF_KEYS: Readonly<Partial<Record<MeasureSubType, IrfKey>>> = {
  mutuelles: 'mutuelles',
  capitalisation: 'capitalisation',
  regularisation: 'regularisation',
  contribution_ue: 'contribution_ue',
  tva_baisse: 'tva_baisse',
  ttf: 'ttf',
  niches_fiscales: 'niches_fiscales',
  multinationales: 'niches_fiscales',
}

function resolveIrfKey(env: MacroEnvironment, m: ProgramMeasure): IrfKey {
  if (m.subType === 'fraude' && env.categoryDirection[m.category] === 'recette') {
    return 'fraude_fiscale'
  }
  if (m.subType === undefined) return m.category
  return SUBTYPE_IRF_KEYS[m.subType] ?? m.category
}

interface ProductionTaxBuckets {
  readonly domesticProdCitTaxesBnConst: number
  readonly capitalAndLoopholeTaxesBnConst: number
}

function productionTaxBuckets(m: ProgramMeasure, amount: number): ProductionTaxBuckets {
  if (m.category !== 'impots_production_is') {
    return { domesticProdCitTaxesBnConst: 0, capitalAndLoopholeTaxesBnConst: 0 }
  }
  const isCapitalOrLoophole =
    m.subType === 'niches_fiscales' || m.subType === 'multinationales'
  return isCapitalOrLoophole
    ? { domesticProdCitTaxesBnConst: 0, capitalAndLoopholeTaxesBnConst: amount }
    : { domesticProdCitTaxesBnConst: amount, capitalAndLoopholeTaxesBnConst: 0 }
}

interface ContributionBuckets {
  readonly standardContributionsBnConst: number
  readonly highContributionsBnConst: number
}

function contributionBuckets(m: ProgramMeasure, amount: number): ContributionBuckets {
  if (m.category !== 'cotisations_cout_travail') {
    return { standardContributionsBnConst: 0, highContributionsBnConst: 0 }
  }
  if (m.subType === 'exonerations_hautes') {
    return { standardContributionsBnConst: 0, highContributionsBnConst: amount }
  }
  if (m.subType === 'capitalisation') {
    return { standardContributionsBnConst: 0, highContributionsBnConst: 0 }
  }
  return { standardContributionsBnConst: amount, highContributionsBnConst: 0 }
}

interface MeasureAllocation {
  readonly spendingBnConst: number
  readonly revenueBnConst: number
  readonly publicInvBnConst: number
  readonly netProductiveCapitalBnConst: number
  readonly domesticProdCitTaxesBnConst: number
  readonly capitalAndLoopholeTaxesBnConst: number
  readonly standardContributionsBnConst: number
  readonly highContributionsBnConst: number
  readonly irfKey: IrfKey
}

function allocateMeasure(
  env: MacroEnvironment,
  m: ProgramMeasure,
  amount: number,
): MeasureAllocation {
  const isSpending = env.categoryDirection[m.category] === 'depense'
  const isPublicInv = m.category === 'inv_public'
  const productionTaxes = productionTaxBuckets(m, amount)
  const contributions = contributionBuckets(m, amount)
  const capitalAssetTaxes = m.category === 'impots_capital_patrimoine' ? amount : 0

  return {
    spendingBnConst: isSpending ? amount : 0,
    revenueBnConst: isSpending ? 0 : amount,
    publicInvBnConst: isPublicInv ? amount : 0,
    netProductiveCapitalBnConst: isPublicInv
      ? amount * (m.productiveCapacityShare ?? 1.0)
      : 0,
    domesticProdCitTaxesBnConst: productionTaxes.domesticProdCitTaxesBnConst,
    capitalAndLoopholeTaxesBnConst:
      productionTaxes.capitalAndLoopholeTaxesBnConst + capitalAssetTaxes,
    standardContributionsBnConst: contributions.standardContributionsBnConst,
    highContributionsBnConst: contributions.highContributionsBnConst,
    irfKey: resolveIrfKey(env, m),
  }
}

interface OffGovernmentInvestmentResult {
  readonly offGovInvBnConst: number
  readonly netProductiveCapitalBnConst: number
}

function computeOffGovernmentInvestment(
  env: MacroEnvironment,
  leviers: StructuralLevers,
  indexAnneeReforme: number,
  scenario: ExecutionScenario,
): OffGovernmentInvestmentResult {
  const h = leviers.offGovernmentInvestment
  if (!h) {
    return { offGovInvBnConst: 0, netProductiveCapitalBnConst: 0 }
  }
  const rhoH = offGovernmentInvestmentExecutionRate(env, h, scenario)
  const offGovInvBnConst = h.fullYearAmount * (h.profile[indexAnneeReforme] ?? 1) * rhoH
  const partProductiveH = h.productiveCapacityShare ?? 1.0
  return {
    offGovInvBnConst,
    netProductiveCapitalBnConst: offGovInvBnConst * partProductiveH,
  }
}

export function aggregateYearMeasures(
  env: MacroEnvironment,
  mesures: readonly ProgramMeasure[],
  leviers: StructuralLevers,
  indexAnneeReforme: number,
  scenario: ExecutionScenario,
  measureDistributionRule: DistributionModule['regleDistributionMesure'],
): YearlyAggregates {
  let spendingBnConst = 0
  let revenueBnConst = 0
  let publicInvBnConst = 0
  let netProductiveCapitalBnConst = 0
  let domesticProdCitTaxesBnConst = 0
  let capitalAndLoopholeTaxesBnConst = 0
  let standardContributionsBnConst = 0
  let highContributionsBnConst = 0
  const byIrfKey: Partial<Record<IrfKey, number>> = {}
  const distributionFlows: DistributionFlow[] = []
  let directCpiPriceShockPts = 0
  let directEnergyPriceShockPts = 0

  for (const m of mesures) {
    // Transfert interne APU (ex. CADES -> Sécurité sociale) : strictement 0 Md€ consolidé dans tous les scénarios.
    if (m.internalGovTransfer) continue

    const coefProfil = measureProfile(m, scenario)[indexAnneeReforme] ?? 1
    const montantEff = effectiveMeasureAmount(env, m, scenario) * coefProfil

    const rule = measureDistributionRule(m)
    const distributionEffect = computeMeasureDistributionEffect(
      rule,
      montantEff,
      env.categoryDirection[m.category],
      env.householdConsumption2026Bn,
    )
    if (distributionEffect.incomeFlow) {
      distributionFlows.push(distributionEffect.incomeFlow)
    }
    directCpiPriceShockPts += distributionEffect.cpiPriceShockPts
    directEnergyPriceShockPts += distributionEffect.energyPriceShockPts

    const allocation = allocateMeasure(env, m, montantEff)
    spendingBnConst += allocation.spendingBnConst
    revenueBnConst += allocation.revenueBnConst
    publicInvBnConst += allocation.publicInvBnConst
    netProductiveCapitalBnConst += allocation.netProductiveCapitalBnConst
    domesticProdCitTaxesBnConst += allocation.domesticProdCitTaxesBnConst
    capitalAndLoopholeTaxesBnConst += allocation.capitalAndLoopholeTaxesBnConst
    standardContributionsBnConst += allocation.standardContributionsBnConst
    highContributionsBnConst += allocation.highContributionsBnConst
    byIrfKey[allocation.irfKey] = (byIrfKey[allocation.irfKey] ?? 0) + montantEff
  }

  const offGovInvestment = computeOffGovernmentInvestment(
    env,
    leviers,
    indexAnneeReforme,
    scenario,
  )
  const offGovInvBnConst = offGovInvestment.offGovInvBnConst
  netProductiveCapitalBnConst += offGovInvestment.netProductiveCapitalBnConst
  if (leviers.offGovernmentInvestment) {
    byIrfKey.investissement_hors_apu =
      (byIrfKey.investissement_hors_apu ?? 0) + offGovInvBnConst
  }

  return {
    spendingBnConst,
    revenueBnConst,
    publicInvBnConst,
    netProductiveCapitalBnConst,
    domesticProdCitTaxesBnConst,
    capitalAndLoopholeTaxesBnConst,
    standardContributionsBnConst,
    highContributionsBnConst,
    offGovInvBnConst,
    byIrfKey,
    distributionFlows,
    directCpiPriceShockPts,
    directEnergyPriceShockPts,
  }
}
