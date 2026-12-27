/** Adaptateur secondaire statique pour les programmes thématiques et précédents sectoriels. */
import type {
  CandidateRepositoryPort,
  ProgramRepositoryPort,
} from '../../../application/ports/repositories'
import { SECTORAL_PRECEDENTS } from './data/sectoralPrecedents'
import {
  PROGRAM_CATEGORIES,
  PROGRAM_CATEGORIES_BY_ID,
  AXES_PER_CATEGORY_LABEL,
  DIMENSIONS_PER_CATEGORY_LABEL,
  DOMAIN_WEIGHT_LABEL,
  TOTAL_AXES_COUNT,
  CATEGORIES_COUNT,
  THEMATIC_PROGRAMS,
} from './data/thematicPrograms'

export function createStaticProgramRepository(): ProgramRepositoryPort {
  return {
    listCategories: () => PROGRAM_CATEGORIES,
    getCategoriesById: () => PROGRAM_CATEGORIES_BY_ID,
    getThematicPrograms: () => THEMATIC_PROGRAMS,
    getCategoryMetadata: () => ({
      axesPerCategoryLabel: AXES_PER_CATEGORY_LABEL,
      dimensionsPerCategoryLabel: DIMENSIONS_PER_CATEGORY_LABEL,
      domainWeightLabel: DOMAIN_WEIGHT_LABEL,
      totalAxesCount: TOTAL_AXES_COUNT,
      categoriesCount: CATEGORIES_COUNT,
    }),
    getProgramsContext: (candidats: CandidateRepositoryPort) => ({
      candidates: candidats.listCandidates(),
      allSeries: candidats.listAllSeries(),
      categories: PROGRAM_CATEGORIES,
      categoriesById: PROGRAM_CATEGORIES_BY_ID,
      thematicPrograms: THEMATIC_PROGRAMS,
    }),
    listSectoralPrecedents: () => SECTORAL_PRECEDENTS,
  }
}
