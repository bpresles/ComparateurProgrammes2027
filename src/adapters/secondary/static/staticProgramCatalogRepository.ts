/** Adaptateur secondaire statique léger pour le catalogue des catégories et axes. */
import type { ProgramCatalogRepositoryPort } from '../../../application/ports/repositories'
import {
  PROGRAM_CATEGORIES,
  PROGRAM_CATEGORIES_BY_ID,
  AXES_PER_CATEGORY_LABEL,
  DIMENSIONS_PER_CATEGORY_LABEL,
  DOMAIN_WEIGHT_LABEL,
  TOTAL_AXES_COUNT,
  CATEGORIES_COUNT,
} from './data/thematicPrograms/categories'

export function createStaticProgramCatalogRepository(): ProgramCatalogRepositoryPort {
  return {
    listCategories: () => PROGRAM_CATEGORIES,
    getCategoriesById: () => PROGRAM_CATEGORIES_BY_ID,
    getCategoryMetadata: () => ({
      axesPerCategoryLabel: AXES_PER_CATEGORY_LABEL,
      dimensionsPerCategoryLabel: DIMENSIONS_PER_CATEGORY_LABEL,
      domainWeightLabel: DOMAIN_WEIGHT_LABEL,
      totalAxesCount: TOTAL_AXES_COUNT,
      categoriesCount: CATEGORIES_COUNT,
    }),
  }
}
