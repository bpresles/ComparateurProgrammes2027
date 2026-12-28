/** Flux annuels d'impulsion pure : emplois des filières productives et population active migratoire. */
import type { ExecutionScenario, StructuralLevers } from '../shared/types'
import type { MacroEnvironment } from './engineEnvironment'
import { migrationExecutionRate } from './executionRates'
import type {
  MigrationFlowState,
  SectorJobFlowState,
} from './programSimulationState'

export interface SectorJobFlowInput {
  readonly investSectorJobs: StructuralLevers['investSectorJobs']
  readonly profileIndex: number
  readonly is100: boolean
  readonly ratioInvestPlan: number
  readonly previousState: SectorJobFlowState
}

export interface SectorJobFlowResult {
  readonly deltaEmploisChomFilieres: number
  readonly deltaImmigresFilieres: number
  readonly immigresFilieres: number
  readonly nextState: SectorJobFlowState
}

export function computeSectorJobFlows(input: SectorJobFlowInput): SectorJobFlowResult {
  const ef = input.investSectorJobs
  let deltaEmploisChomFilieres = 0
  let deltaImmigresFilieres = 0
  let immigresFilieres = 0
  let emploisChomFilieresPrec = input.previousState.emploisChomFilieresPrec
  let immigresFilieresPrec = input.previousState.immigresFilieresPrec

  if (ef) {
    const coefSc = input.is100 ? 1.0 : input.ratioInvestPlan
    const chomCible = ef.fullYearUnemployedJobsM * (ef.profile[input.profileIndex] ?? 1) * coefSc
    immigresFilieres = ef.fullYearImmigrantWorkersM * (ef.profile[input.profileIndex] ?? 1) * coefSc
    deltaEmploisChomFilieres = chomCible - emploisChomFilieresPrec
    deltaImmigresFilieres = immigresFilieres - immigresFilieresPrec
    emploisChomFilieresPrec = chomCible
    immigresFilieresPrec = immigresFilieres
  }

  return {
    deltaEmploisChomFilieres,
    deltaImmigresFilieres,
    immigresFilieres,
    nextState: { emploisChomFilieresPrec, immigresFilieresPrec },
  }
}

export interface MigrationFlowInput {
  readonly migration: StructuralLevers['migrationActivePopulationM']
  readonly scenario: ExecutionScenario
  readonly profileIndex: number
  readonly previousState: MigrationFlowState
}

export interface MigrationFlowResult {
  readonly actifsMigPolitique: number
  readonly deltaActifsMigPolitique: number
  readonly nextState: MigrationFlowState
}

export function computeMigrationFlows(
  env: MacroEnvironment,
  input: MigrationFlowInput,
): MigrationFlowResult {
  const migration = input.migration
  const actifsMigPolitique = migration
    ? migration.targetActiveMillions *
      (migration.profile[input.profileIndex] ?? 1) *
      migrationExecutionRate(env, migration, input.scenario)
    : 0
  const deltaActifsMigPolitique =
    actifsMigPolitique - input.previousState.actifsMigPolitiquePrec
  return {
    actifsMigPolitique,
    deltaActifsMigPolitique,
    nextState: { actifsMigPolitiquePrec: actifsMigPolitique },
  }
}
