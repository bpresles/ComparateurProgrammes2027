/** Adaptateur secondaire statique pour le registre bibliographique des sources. */
import type { SourceRepositoryPort } from '../../../application/ports/repositories'
import { SOURCE_CATEGORY_LABELS, VERIFICATION_DATE, SOURCES } from './data/sources'

export function createStaticSourceRepository(): SourceRepositoryPort {
  return {
    getSources: () => SOURCES,
    getCategoryLabels: () => SOURCE_CATEGORY_LABELS,
    getVerificationDate: () => VERIFICATION_DATE,
  }
}
