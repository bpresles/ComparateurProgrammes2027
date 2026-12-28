/** Comparaison pure des 7 programmes et de la trajectoire « Sans réforme ». */
import { indexById } from '../shared/indexing'
import type { MacroContext } from '../shared/dataContracts'
import type { SeriesMetadata, CandidateProgram, SimulationResult, ExecutionScenario, SeriesId } from '../shared/types'
import { createMacroEngine, type MacroEngine } from './engine'

export interface FullComparison {
  scenario: ExecutionScenario
  baseline: SimulationResult
  candidates: readonly SimulationResult[]
  byId: Record<SeriesId, SimulationResult>
}

export function computeComparison(
  scenario: ExecutionScenario,
  deps: {
    baselineSeries: SeriesMetadata
    candidates: readonly CandidateProgram[]
    macroContext: MacroContext
    engine?: MacroEngine
  },
): FullComparison {
  const moteur = deps.engine ?? createMacroEngine(deps.macroContext)
  const baselinePoints = moteur.computeBaselineTrajectory()
  const baseline: SimulationResult = {
    id: deps.baselineSeries.id,
    name: deps.baselineSeries.name,
    scenario,
    points: baselinePoints,
  }

  const candidats = deps.candidates.map((candidat) =>
    moteur.simulateProgramFromBaseline(candidat, scenario, baselinePoints),
  )
  const idsAttendus: SeriesId[] = [deps.baselineSeries.id, ...deps.candidates.map((c) => c.id)]
  const parId = indexById([baseline, ...candidats], (resultat) => resultat.id, idsAttendus)

  return { scenario, baseline, candidates: candidats, byId: parId }
}
