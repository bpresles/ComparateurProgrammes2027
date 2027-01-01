/** Bloc Demande pur : convolution IRF, fuites de surchauffe, prix, salaire minimum et choc énergie. */
import type { IrfKey } from '../shared/dataContracts'
import type {
  AnnualPoint,
  ExecutionScenario,
  StructuralLevers,
} from '../shared/types'
import { clamp } from './math'
import type { MacroEnvironment } from './engineEnvironment'
import { priceRegulationExecutionRate } from './executionRates'
import type { DemandState } from './programSimulationState'
import type { YearlyAggregates } from './yearlyMeasures'

export interface DemandBlockInput {
  readonly levers: StructuralLevers
  readonly scenario: ExecutionScenario
  readonly profileIndex: number
  readonly is100: boolean
  readonly previousState: DemandState
  readonly prevPoint: AnnualPoint
  readonly baselinePoint: AnnualPoint
  readonly baselinePrevPoint: AnnualPoint
  readonly aggregates: YearlyAggregates
  readonly pibPotentiel: number
  readonly deltaActifsMigPolitique: number
}

export interface DemandBlockResult {
  readonly pibReel: number
  readonly croissanceReelle: number
  readonly outputGap: number
  readonly inflation: number
  readonly deflateur: number
  readonly pibNominal: number
  readonly inflationConso: number
  readonly indicePrixConso: number
  readonly smicCible: number
  readonly fuiteExterieureActive: boolean
  readonly ogFiscalBrut: number
  readonly nextState: DemandState
}

interface IrfContributionResult {
  readonly sommeIrfInvest: number
  readonly sommeIrfCourant: number
  readonly nextState: Pick<DemandState, 'xPrecPct' | 'deltaXHistorique'>
}

function aggregateIrfContribution(
  irf: readonly number[],
  priorShocks: readonly number[],
  profileIndex: number,
  bonusInvest: number,
): number {
  let contrib = 0
  for (let tau = 0; tau <= profileIndex; tau++) {
    contrib += (irf[tau] ?? 0) * bonusInvest * (priorShocks[profileIndex - tau] ?? 0)
  }
  return contrib
}

function computeIrfContributions(
  env: MacroEnvironment,
  aggregates: YearlyAggregates,
  prevRealGdp: number,
  profileIndex: number,
  is100: boolean,
  previousState: DemandState,
): IrfContributionResult {
  let sommeIrfInvest = 0
  let sommeIrfCourant = 0
  const xPrecPct: Partial<Record<IrfKey, number>> = { ...previousState.xPrecPct }
  const deltaXHistorique: Partial<Record<IrfKey, readonly number[]>> = {}

  for (const cle of Object.keys(env.irfTable) as IrfKey[]) {
    const chocPct = ((aggregates.byIrfKey[cle] ?? 0) / prevRealGdp) * 100
    const dx = chocPct - (previousState.xPrecPct[cle] ?? 0)
    xPrecPct[cle] = chocPct
    const previousHistory = previousState.deltaXHistorique[cle]
    const hist = previousHistory ? [...previousHistory] : []
    hist[profileIndex] = dx
    deltaXHistorique[cle] = hist

    const estInvest = cle === 'inv_public' || cle === 'investissement_hors_apu'
    const bonusInv = is100 && estInvest ? env.supplyCoeff.confidenceBonus100 : 1.0
    const contrib = aggregateIrfContribution(
      env.irfTable[cle],
      hist,
      profileIndex,
      bonusInv,
    )
    if (estInvest) sommeIrfInvest += contrib
    else sommeIrfCourant += contrib
  }

  return {
    sommeIrfInvest,
    sommeIrfCourant,
    nextState: { xPrecPct, deltaXHistorique },
  }
}

function applyDemandLeakage(
  grossOg: number,
  threshold: number,
  retention: number,
): { readonly netOg: number; readonly leakageActive: boolean } {
  const leakageActive = grossOg > threshold
  const netOg = leakageActive
    ? threshold + retention * (grossOg - threshold)
    : grossOg
  return { netOg, leakageActive }
}

function computeMinimumWageTarget(
  env: MacroEnvironment,
  levers: StructuralLevers,
  profileIndex: number,
  is100: boolean,
): number {
  const shock = levers.minWageRealShockPct
  return shock
    ? shock.targetPct *
        (shock.profile[profileIndex] ?? 1) *
        (is100 ? 1.0 : env.medianLeverExecutionRates.smic)
    : 0
}

function computeEnergyPriceRegulationImpact(
  env: MacroEnvironment,
  levers: StructuralLevers,
  scenario: ExecutionScenario,
  profileIndex: number,
): number {
  const regulation = levers.energyPriceRegulation
  return regulation
    ? (regulation.inflationImpactProfilePts[profileIndex] ?? 0) *
        priceRegulationExecutionRate(env, regulation, scenario)
    : 0
}

export function computeDemandBlock(
  env: MacroEnvironment,
  input: DemandBlockInput,
): DemandBlockResult {
  const { demandCoeff } = env
  const {
    levers,
    scenario,
    profileIndex: k,
    is100,
    previousState,
    prevPoint,
    baselinePoint,
    baselinePrevPoint,
    aggregates,
    pibPotentiel,
    deltaActifsMigPolitique,
  } = input

  // 2. Bloc Demande : convolution IRF, fuite extérieure (demande courante + FBCF équipements), taux, prix
  const irf = computeIrfContributions(
    env,
    aggregates,
    prevPoint.realGdp,
    k,
    is100,
    previousState,
  )

  const kappa = clamp(
    1 - demandCoeff.kappaSlope * prevPoint.outputGap,
    demandCoeff.kappaMin,
    demandCoeff.kappaMax,
  )
  const ogInvestBrut = kappa * irf.sommeIrfInvest
  const investLeakage = applyDemandLeakage(
    ogInvestBrut,
    demandCoeff.investOverheatThreshold,
    demandCoeff.postLeakageInvRetention,
  )

  const ogCourantBrut = kappa * irf.sommeIrfCourant
  const currentLeakage = applyDemandLeakage(
    ogCourantBrut,
    demandCoeff.currentOverheatThreshold,
    demandCoeff.postLeakageRetention,
  )

  const fuiteExterieureActive = currentLeakage.leakageActive || investLeakage.leakageActive
  const ogFiscalBrut = ogInvestBrut + ogCourantBrut
  const ogFiscalNet = investLeakage.netOg + currentLeakage.netOg

  // Paradoxe du labeur en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014) :
  // le taux d'intérêt réel augmente si le programme accentue la désinflation (prev.inflation < bPrev.inflation) ou creuse le spread.
  const deltaTauxReelPrev =
    prevPoint.sovereignSpread -
    demandCoeff.realRateDisinflationWeight * (prevPoint.inflation - baselinePrevPoint.inflation)
  const ogTaux = demandCoeff.rateFeedback * deltaTauxReelPrev
  const piReg = computeEnergyPriceRegulationImpact(env, levers, scenario, k)
  const ogRegPrix = demandCoeff.priceRegDemandCoeff * Math.max(0, -piReg)

  const outputGap = baselinePoint.outputGap + ogFiscalNet + ogTaux + ogRegPrix
  const pibReel = pibPotentiel * (1 + outputGap / 100)
  const croissanceReelle = (pibReel / prevPoint.realGdp - 1) * 100

  const smicCible = computeMinimumWageTarget(env, levers, k, is100)
  const deltaSmic = smicCible - previousState.smicPrec

  const piCouts = demandCoeff.minWageInflationCost * deltaSmic
  const fluxRestrictionMigPct =
    deltaActifsMigPolitique < 0
      ? (Math.abs(deltaActifsMigPolitique) / env.baseline2026.activePopulationM) * 100
      : 0
  const piPenurieMig = demandCoeff.migShortageInflationPerFlowPt * fluxRestrictionMigPct
  const inflation = Math.max(
    demandCoeff.inflationFloor,
    baselinePoint.inflation +
      demandCoeff.phillipsSlope * (outputGap - baselinePoint.outputGap) +
      piCouts +
      piPenurieMig +
      piReg,
  )
  const deflateur = prevPoint.deflator * (1 + inflation / 100)
  const pibNominal = prevPoint.nominalGdp * (1 + croissanceReelle / 100) * (1 + inflation / 100)
  const inflationConso =
    baselinePoint.cpiInflation +
    (inflation - baselinePoint.inflation) +
    (aggregates.directCpiPriceShockPts - previousState.chocPrixConsoPrec)
  const indicePrixConso = prevPoint.cpiIndex * (1 + inflationConso / 100)
  const indiceChocEnergieCumul = Math.max(
    0.01,
    previousState.indiceChocEnergieCumul *
      (
        1 +
        (piReg + aggregates.directEnergyPriceShockPts - previousState.chocPrixEnergiePrec) /
          100
      ),
  )

  return {
    pibReel,
    croissanceReelle,
    outputGap,
    inflation,
    deflateur,
    pibNominal,
    inflationConso,
    indicePrixConso,
    smicCible,
    fuiteExterieureActive,
    ogFiscalBrut,
    nextState: {
      smicPrec: smicCible,
      indiceChocEnergieCumul,
      chocPrixConsoPrec: aggregates.directCpiPriceShockPts,
      chocPrixEnergiePrec: aggregates.directEnergyPriceShockPts,
      xPrecPct: irf.nextState.xPrecPct,
      deltaXHistorique: irf.nextState.deltaXHistorique,
    },
  }
}
