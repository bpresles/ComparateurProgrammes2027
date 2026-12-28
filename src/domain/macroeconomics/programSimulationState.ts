/** État annuel explicite du moteur de simulation d'un programme (mutations remplacées par des transitions pures). */
import type { IrfKey } from '../shared/dataContracts'

export interface SupplyState {
  readonly capitalProdCumuleConst: number
  readonly hystereseCumulee: number
}

export interface SectorJobFlowState {
  readonly emploisChomFilieresPrec: number
  readonly immigresFilieresPrec: number
}

export interface MigrationFlowState {
  readonly actifsMigPolitiquePrec: number
}

export interface OfferSmoothingState {
  readonly deltaAgeLisse: number
  readonly heuresTrav: number
  readonly deltaTauProd: number
  readonly deltaTauCap: number
  readonly deltaPopActiveMigLisse: number
}

export interface DemandState {
  readonly smicPrec: number
  readonly indiceChocEnergieCumul: number
  readonly chocPrixConsoPrec: number
  readonly chocPrixEnergiePrec: number
  readonly xPrecPct: Partial<Record<IrfKey, number>>
  readonly deltaXHistorique: Partial<Record<IrfKey, readonly number[]>>
}

export interface LaborState {
  readonly deltaUChomInst: number
  readonly frictionRetraite: number
  readonly ageCiblePrec: number
  readonly emploisPubPrec: number
}

export interface FinancesState {
  readonly deltaTauxApparent: number
}

export interface ProgramSimulationState {
  readonly supply: SupplyState
  readonly sectorJobs: SectorJobFlowState
  readonly migration: MigrationFlowState
  readonly offerSmoothing: OfferSmoothingState
  readonly demand: DemandState
  readonly labor: LaborState
  readonly finances: FinancesState
}

export function createInitialProgramSimulationState(): ProgramSimulationState {
  return {
    supply: {
      capitalProdCumuleConst: 0,
      hystereseCumulee: 0,
    },
    sectorJobs: {
      emploisChomFilieresPrec: 0,
      immigresFilieresPrec: 0,
    },
    migration: {
      actifsMigPolitiquePrec: 0,
    },
    offerSmoothing: {
      deltaAgeLisse: 0,
      heuresTrav: 0,
      deltaTauProd: 0,
      deltaTauCap: 0,
      deltaPopActiveMigLisse: 0,
    },
    demand: {
      smicPrec: 0,
      indiceChocEnergieCumul: 1,
      chocPrixConsoPrec: 0,
      chocPrixEnergiePrec: 0,
      xPrecPct: {},
      deltaXHistorique: {},
    },
    labor: {
      deltaUChomInst: 0,
      frictionRetraite: 0,
      ageCiblePrec: 0,
      emploisPubPrec: 0,
    },
    finances: {
      deltaTauxApparent: 0,
    },
  }
}
