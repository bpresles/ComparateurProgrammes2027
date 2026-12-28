/** Adaptateur secondaire statique léger pour les références citées par les candidats et les barèmes. */
import type { SourceSummaryRepositoryPort } from '../../../application/ports/repositories'
import { SOURCE_CATEGORY_LABELS, SOURCE_COUNT, VERIFICATION_DATE } from './data/sourceMetadata'
import { SOURCE_SUMMARIES } from './data/sourceSummaries'

export function createStaticSourceSummaryRepository(): SourceSummaryRepositoryPort {
  return {
    getSource: (id) => {
      const source = SOURCE_SUMMARIES[id]
      if (!source) throw new Error(`Source inconnue : ${id}`)
      return source
    },
    getCategoryLabels: () => SOURCE_CATEGORY_LABELS,
    getVerificationDate: () => VERIFICATION_DATE,
    getSourceCount: () => SOURCE_COUNT,
  }
}
