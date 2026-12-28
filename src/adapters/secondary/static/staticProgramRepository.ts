/** Adaptateur secondaire statique pour les programmes thématiques complets et précédents sectoriels. */
import type { ProgramRepositoryPort } from '../../../application/ports/repositories'
import { createStaticProgramCatalogRepository } from './staticProgramCatalogRepository'
import { createStaticSectoralPrecedentsRepository } from './staticSectoralPrecedentsRepository'
import { THEMATIC_PROGRAMS } from './data/thematicPrograms'

export function createStaticProgramRepository(): ProgramRepositoryPort {
  return {
    ...createStaticProgramCatalogRepository(),
    ...createStaticSectoralPrecedentsRepository(),
    getThematicPrograms: () => THEMATIC_PROGRAMS,
  }
}
