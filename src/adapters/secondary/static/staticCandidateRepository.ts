/** Adaptateur secondaire statique pour les candidats, la série de référence et les barèmes. */
import type { CandidateRepositoryPort } from '../../../application/ports/repositories'
import { TAX_SCHEDULES } from './data/taxBrackets'
import {
  BASELINE_SERIES,
  CANDIDATES,
  CANDIDATES_SPECTRUM,
  LEFT_TO_RIGHT_SPECTRUM_ORDER,
  ALL_SERIES,
  sortCandidatesLeftToRight,
} from './data/candidates'
import type { CandidateId, CandidateProgram } from '../../../domain/shared/types'

export function createStaticCandidateRepository(): CandidateRepositoryPort {
  const parId = new Map<CandidateId, CandidateProgram>(CANDIDATES.map((c) => [c.id, c]))
  return {
    listCandidates: () => CANDIDATES,
    getCandidate: (id) => {
      const cand = parId.get(id)
      if (!cand) throw new Error(`Candidat inconnu : ${id}`)
      return cand
    },
    getBaseline: () => BASELINE_SERIES,
    listAllSeries: () => ALL_SERIES,
    getSpectrumOrder: () => LEFT_TO_RIGHT_SPECTRUM_ORDER,
    listCandidatesSpectrum: () => CANDIDATES_SPECTRUM,
    sortLeftToRight: (ids) => sortCandidatesLeftToRight(ids),
    getTaxSchedules: () => TAX_SCHEDULES,
  }
}
