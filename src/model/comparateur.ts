import { BASELINE_SERIE, CANDIDATS } from '../data/candidats'
import { calculerTrajectoireBase, simulerProgramme } from './moteur'
import { indexerParId } from './indexation'
import type { ResultatSimulation, ScenarioExecution, SerieId } from './types'

export interface ComparaisonComplete {
  scenario: ScenarioExecution
  baseline: ResultatSimulation
  candidats: readonly ResultatSimulation[]
  parId: Record<SerieId, ResultatSimulation>
}

/** Calcule dynamiquement la trajectoire « Sans réforme » et les 7 programmes dans l'ordre alphabétique. */
export function calculerComparaison(scenario: ScenarioExecution): ComparaisonComplete {
  const baseline: ResultatSimulation = {
    id: BASELINE_SERIE.id,
    nom: BASELINE_SERIE.nom,
    scenario,
    points: calculerTrajectoireBase(),
  }

  const candidats = CANDIDATS.map((candidat) => simulerProgramme(candidat, scenario))
  // Indexation par identifiant stable et contrôle de tous les ids : aucune série ne peut être décalée.
  const idsAttendus: SerieId[] = [BASELINE_SERIE.id, ...CANDIDATS.map((candidat) => candidat.id)]
  const parId = indexerParId([baseline, ...candidats], (resultat) => resultat.id, idsAttendus)

  return { scenario, baseline, candidats, parId }
}
