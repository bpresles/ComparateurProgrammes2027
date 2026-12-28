/** Bloc Marché du travail pur : NAIRU, friction retraite, emplois publics et chômage. */
import type { AnnualPoint, StructuralLevers } from '../shared/types'
import { clamp } from './math'
import type { MacroEnvironment } from './engineEnvironment'
import type { LaborState } from './programSimulationState'
import type { YearlyAggregates } from './yearlyMeasures'

export interface LaborBlockInput {
  readonly levers: StructuralLevers
  readonly profileIndex: number
  readonly is100: boolean
  readonly previousState: LaborState
  readonly prevPoint: AnnualPoint
  readonly baselinePoint: AnnualPoint
  readonly aggregates: YearlyAggregates
  readonly smicCible: number
  readonly ageCible: number
  readonly croissanceReelle: number
  readonly croissancePotentielle: number
  readonly actifsMigPolitique: number
  readonly immigresFilieres: number
  readonly deltaImmigresFilieres: number
  readonly deltaEmploisChomFilieres: number
  readonly emploisChomFilieresPrec: number
}

export interface LaborBlockResult {
  readonly nairu: number
  readonly chomageBit: number
  readonly nextState: LaborState
}

interface NairuStepResult {
  readonly nairu: number
  readonly deltaUChomInst: number
  readonly frictionRetraite: number
  readonly ageCiblePrec: number
}

function computeNairuStep(
  env: MacroEnvironment,
  input: LaborBlockInput,
): NairuStepResult {
  const { laborCoeff, medianLeverExecutionRates, baseline2026 } = env
  const {
    levers,
    is100,
    previousState,
    prevPoint,
    baselinePoint,
    aggregates,
    smicCible,
    ageCible,
    actifsMigPolitique,
  } = input

  const deltaUCoutTrav =
    laborCoeff.nairuMinWagePer10Pct * (smicCible / 10) +
    laborCoeff.nairuStandardContrib *
      ((aggregates.standardContributionsBnConst / prevPoint.realGdp) * 100) +
    laborCoeff.nairuHighContrib *
      ((aggregates.highContributionsBnConst / prevPoint.realGdp) * 100)

  const chomInstCible = levers.targetNairuUnemployment
    ? levers.targetNairuUnemployment.deltaPts *
      (is100 ? 1.0 : medianLeverExecutionRates.laborMarket)
    : 0
  const deltaUChomInst =
    (1 - laborCoeff.instUnemploymentSmoothing) * previousState.deltaUChomInst +
    laborCoeff.instUnemploymentSmoothing * chomInstCible

  const deltaAgeEtape = ageCible - previousState.ageCiblePrec
  const coeffFriction =
    deltaAgeEtape >= 0 ? laborCoeff.pensionHikeFriction : laborCoeff.pensionCutFriction
  const frictionRetraite =
    laborCoeff.pensionFrictionDecay * previousState.frictionRetraite +
    coeffFriction * deltaAgeEtape

  const deltaUNairuPenurieMig =
    actifsMigPolitique < 0
      ? laborCoeff.nairuMigShortagePerPt *
        ((Math.abs(actifsMigPolitique) / baseline2026.activePopulationM) * 100)
      : 0

  const nairu =
    baselinePoint.nairu +
    deltaUCoutTrav +
    deltaUChomInst +
    frictionRetraite +
    deltaUNairuPenurieMig

  return {
    nairu,
    deltaUChomInst,
    frictionRetraite,
    ageCiblePrec: ageCible,
  }
}

interface PublicEmploymentStepResult {
  readonly empPubCible: number
  readonly deltaEmploisPub: number
  readonly emploisPubPrec: number
}

function computePublicEmploymentStep(
  env: MacroEnvironment,
  levers: StructuralLevers,
  profileIndex: number,
  is100: boolean,
  previousEmploisPubPrec: number,
): PublicEmploymentStepResult {
  const publicJobs = levers.publicJobsDelta
  const empPubCible = publicJobs
    ? publicJobs.positionsMillions *
      (publicJobs.profile[profileIndex] ?? 1) *
      (is100
        ? 1.0
        : publicJobs.positionsMillions >= 0
          ? env.medianExecutionRates.conso_publique_hausse
          : env.medianExecutionRates.conso_publique_baisse)
    : 0
  const deltaEmploisPub = empPubCible - previousEmploisPubPrec
  return { empPubCible, deltaEmploisPub, emploisPubPrec: empPubCible }
}

interface UnemploymentResult {
  readonly nairuEffectif: number
  readonly chomageBit: number
}

function computeUnemploymentRate(
  env: MacroEnvironment,
  input: LaborBlockInput,
  nairu: number,
  empPubCible: number,
  deltaEmploisPub: number,
): UnemploymentResult {
  const { laborCoeff, baseline2026 } = env
  const {
    prevPoint,
    baselinePoint,
    immigresFilieres,
    deltaImmigresFilieres,
    deltaEmploisChomFilieres,
    emploisChomFilieresPrec,
    croissanceReelle,
    croissancePotentielle,
  } = input

  const popActiveCourante = baseline2026.activePopulationM + immigresFilieres
  const effetDilutionImmigres =
    deltaImmigresFilieres > 0
      ? prevPoint.iloUnemployment * (deltaImmigresFilieres / popActiveCourante)
      : 0

  // Ancre structurelle intégrant les créations permanentes d'emplois (filières productives et recrutements nets) ;
  // les non-remplacements de départs à la retraite (empPubCible < 0) sortent de la population active sans relever le NAIRU à long terme.
  const nairuEffectif = clamp(
    nairu -
      laborCoeff.publicEmploymentCoeff * (Math.max(0, empPubCible) / popActiveCourante) * 100 -
      laborCoeff.directSectorEmploymentCoeff *
        (emploisChomFilieresPrec / popActiveCourante) *
        100 -
      (immigresFilieres > 0
        ? baselinePoint.iloUnemployment * (immigresFilieres / popActiveCourante)
        : 0),
    laborCoeff.minUnemployment,
    laborCoeff.maxUnemployment,
  )

  const chomageBit = clamp(
    prevPoint.iloUnemployment -
      laborCoeff.okun * (croissanceReelle - croissancePotentielle) +
      laborCoeff.nairuConvergence * (nairuEffectif - prevPoint.iloUnemployment) -
      laborCoeff.publicEmploymentCoeff * (deltaEmploisPub / popActiveCourante) * 100 -
      laborCoeff.directSectorEmploymentCoeff *
        (deltaEmploisChomFilieres / popActiveCourante) *
        100 -
      effetDilutionImmigres,
    laborCoeff.minUnemployment,
    laborCoeff.maxUnemployment,
  )

  return { nairuEffectif, chomageBit }
}

export function computeLaborBlock(
  env: MacroEnvironment,
  input: LaborBlockInput,
): LaborBlockResult {
  const nairuStep = computeNairuStep(env, input)
  const employmentStep = computePublicEmploymentStep(
    env,
    input.levers,
    input.profileIndex,
    input.is100,
    input.previousState.emploisPubPrec,
  )
  const unemployment = computeUnemploymentRate(
    env,
    input,
    nairuStep.nairu,
    employmentStep.empPubCible,
    employmentStep.deltaEmploisPub,
  )

  return {
    nairu: nairuStep.nairu,
    chomageBit: unemployment.chomageBit,
    nextState: {
      deltaUChomInst: nairuStep.deltaUChomInst,
      frictionRetraite: nairuStep.frictionRetraite,
      ageCiblePrec: nairuStep.ageCiblePrec,
      emploisPubPrec: employmentStep.emploisPubPrec,
    },
  }
}
