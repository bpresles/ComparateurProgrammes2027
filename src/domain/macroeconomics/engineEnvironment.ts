/** Contexte immuable injecté dans les blocs purs du moteur macroéconomique. */
import type { MacroBaseline2026, MacroModelParameters } from '../shared/dataContracts'

export interface MacroEnvironment {
  readonly baseline2026: MacroBaseline2026
  readonly householdConsumption2026Bn: number
  readonly demandCoeff: MacroModelParameters['demandCoeff']
  readonly supplyCoeff: MacroModelParameters['supplyCoeff']
  readonly laborCoeff: MacroModelParameters['laborCoeff']
  readonly financesCoeff: MacroModelParameters['financesCoeff']
  readonly categoryDirection: MacroModelParameters['categoryDirection']
  readonly irfTable: MacroModelParameters['irfTable']
  readonly medianLeverExecutionRates: MacroModelParameters['medianLeverExecutionRates']
  readonly medianExecutionRates: MacroModelParameters['medianExecutionRates']
  readonly medianSubTypeExecutionRates: MacroModelParameters['medianSubTypeExecutionRates']
  readonly medianTierBRates: MacroModelParameters['medianTierBRates']
  readonly legalTierRates: MacroModelParameters['legalTierRates']
}
