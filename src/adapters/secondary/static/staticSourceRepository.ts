/** Adaptateur secondaire statique pour le registre bibliographique complet des sources. */
import type { SourceRepositoryPort } from '../../../application/ports/repositories'
import { SOURCE_CATEGORY_LABELS, SOURCE_COUNT, VERIFICATION_DATE } from './data/sourceMetadata'
import { SOURCES } from './data/sources'

export function createStaticSourceRepository(): SourceRepositoryPort {
  return {
    getSources: () => SOURCES,
    getSource: (id) => {
      const source = SOURCES[id]
      if (!source) throw new Error(`Source inconnue : ${id}`)
      return source
    },
    getCategoryLabels: () => SOURCE_CATEGORY_LABELS,
    getVerificationDate: () => VERIFICATION_DATE,
    getSourceCount: () => SOURCE_COUNT,
  }
}
