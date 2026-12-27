/** Helper applicatif pur assemblant le contexte des programmes sans coupler deux ports entre eux. */
import type { ProgramsContext } from '../../../domain/shared/dataContracts'
import type { CandidateRepositoryPort, ProgramRepositoryPort } from '../../ports/repositories'

export function buildProgramsContext(deps: {
  candidates: CandidateRepositoryPort
  programs: ProgramRepositoryPort
}): ProgramsContext {
  return {
    candidates: deps.candidates.listCandidates(),
    allSeries: deps.candidates.listAllSeries(),
    categories: deps.programs.listCategories(),
    categoriesById: deps.programs.getCategoriesById(),
    thematicPrograms: deps.programs.getThematicPrograms(),
  }
}
