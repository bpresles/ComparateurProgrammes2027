import { BASELINE_SERIE, CANDIDATS } from '../data/candidats'
import { calculerTrajectoireBase, simulerProgramme } from './moteur'
import type { ResultatSimulation, ScenarioExecution, SerieId } from './types'

export interface ComparaisonComplete {
  scenario: ScenarioExecution
  baseline: ResultatSimulation
  candidats: readonly ResultatSimulation[]
  parId: Record<SerieId, ResultatSimulation>
}

/** Calcule dynamiquement la trajectoire « Sans réforme » et les 6 programmes dans l'ordre alphabétique. */
export function calculerComparaison(scenario: ScenarioExecution): ComparaisonComplete {
  const baseline: ResultatSimulation = {
    id: BASELINE_SERIE.id,
    nom: BASELINE_SERIE.nom,
    scenario,
    points: calculerTrajectoireBase(),
  }

  const candidats = CANDIDATS.map((candidat) => simulerProgramme(candidat, scenario))
  const parId = {
    baseline,
    glucksmann: candidats[0],
    lepen: candidats[1],
    lisnard: candidats[2],
    melenchon: candidats[3],
    philippe: candidats[4],
    retailleau: candidats[5],
  } as Record<SerieId, ResultatSimulation>

  return { scenario, baseline, candidats, parId }
}
