/** Bloc Offre pur : PIB potentiel, lissage des leviers d'offre et accumulation du capital productif. */
import type { AnnualPoint, StructuralLevers } from '../shared/types'
import type { MacroEnvironment } from './engineEnvironment'
import type {
  OfferSmoothingState,
  SupplyState,
} from './programSimulationState'
import type { YearlyAggregates } from './yearlyMeasures'

export interface OfferBlockInput {
  readonly levers: StructuralLevers
  readonly profileIndex: number
  readonly is100: boolean
  readonly previousSupply: SupplyState
  readonly previousSmoothing: OfferSmoothingState
  readonly prevPoint: AnnualPoint
  readonly baselinePoint: AnnualPoint
  readonly aggregates: YearlyAggregates
  readonly immigresFilieres: number
  readonly actifsMigPolitique: number
}

export interface OfferBlockResult {
  readonly ageCible: number
  readonly pibPotentiel: number
  readonly croissancePotentielle: number
  readonly nextSmoothing: OfferSmoothingState
}

export function computeOfferBlock(
  env: MacroEnvironment,
  input: OfferBlockInput,
): OfferBlockResult {
  const { supplyCoeff, medianLeverExecutionRates, baseline2026 } = env
  const {
    levers,
    profileIndex,
    is100,
    previousSupply,
    previousSmoothing,
    prevPoint,
    baselinePoint,
    aggregates,
    immigresFilieres,
    actifsMigPolitique,
  } = input

  // 1. Bloc Offre : PIB potentiel Y*_t (rendement durable à 2 %/an net uniquement sur l'ajout net de capacité productive)
  const gainCapitalPotentiel =
    supplyCoeff.netCapitalReturn * (previousSupply.capitalProdCumuleConst / prevPoint.realGdp)

  const ageCible = levers.pensionsAgeDelta
    ? levers.pensionsAgeDelta.targetYearsDelta *
      (levers.pensionsAgeDelta.profile[profileIndex] ?? 1) *
      (is100 ? 1.0 : medianLeverExecutionRates.pensions)
    : 0
  const deltaAgeLisse =
    (1 - supplyCoeff.pensionSmoothing) * previousSmoothing.deltaAgeLisse +
    supplyCoeff.pensionSmoothing * ageCible

  const heuresCible = levers.hoursSupplyPct
    ? (levers.hoursSupplyPct.targetPct / 100) * (is100 ? 1.0 : medianLeverExecutionRates.laborMarket)
    : 0
  const heuresTrav =
    (1 - supplyCoeff.laborSmoothing) * previousSmoothing.heuresTrav +
    supplyCoeff.laborSmoothing * heuresCible

  const deltaTauProd =
    (1 - supplyCoeff.prodSmoothing) * previousSmoothing.deltaTauProd +
    supplyCoeff.prodSmoothing * (aggregates.domesticProdCitTaxesBnConst / prevPoint.realGdp)
  const deltaTauCap =
    (1 - supplyCoeff.capSmoothing) * previousSmoothing.deltaTauCap +
    supplyCoeff.capSmoothing * (aggregates.capitalAndLoopholeTaxesBnConst / prevPoint.realGdp)

  const deltaPopActiveMigCible = (immigresFilieres + actifsMigPolitique) / baseline2026.activePopulationM
  const deltaPopActiveMigLisse =
    (1 - supplyCoeff.migSmoothing) * previousSmoothing.deltaPopActiveMigLisse +
    supplyCoeff.migSmoothing * deltaPopActiveMigCible

  const facteurOffre =
    1 +
    gainCapitalPotentiel -
    previousSupply.hystereseCumulee +
    supplyCoeff.thetaPension * deltaAgeLisse +
    supplyCoeff.thetaLabor * heuresTrav +
    supplyCoeff.thetaMig * deltaPopActiveMigLisse -
    supplyCoeff.thetaProd * deltaTauProd -
    supplyCoeff.thetaCap * deltaTauCap

  const pibPotentiel = baselinePoint.potentialGdp * facteurOffre
  const croissancePotentielle = (pibPotentiel / prevPoint.potentialGdp - 1) * 100

  return {
    ageCible,
    pibPotentiel,
    croissancePotentielle,
    nextSmoothing: {
      deltaAgeLisse,
      heuresTrav,
      deltaTauProd,
      deltaTauCap,
      deltaPopActiveMigLisse,
    },
  }
}

/**
 * Accumulation du capital productif net (uniquement la part d'ajout net de capacité productive, hors substitution)
 * et hystérèse potentielle en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023).
 */
export function advanceSupplyState(
  env: MacroEnvironment,
  previousSupply: SupplyState,
  aggregates: YearlyAggregates,
  outputGap: number,
  baselineOutputGap: number,
): SupplyState {
  const capitalProdCumuleConst =
    previousSupply.capitalProdCumuleConst + aggregates.netProductiveCapitalBnConst
  const aggravationSousEmploi =
    outputGap < env.supplyCoeff.ogHysteresisThreshold
      ? Math.max(0, baselineOutputGap - outputGap)
      : 0
  const hystereseCumulee =
    aggravationSousEmploi > 0
      ? Math.min(
          env.supplyCoeff.hysteresisCap,
          previousSupply.hystereseCumulee +
            env.supplyCoeff.hysteresisPerUnderemploymentPt * aggravationSousEmploi,
        )
      : previousSupply.hystereseCumulee
  return { capitalProdCumuleConst, hystereseCumulee }
}
