/**
 * Adaptateur secondaire statique offline (CLI uniquement) pour les lexiques de reformulation.
 * Ne doit JAMAIS être importé dans le bundle navigateur.
 */
import type { LexiconRepositoryPort } from '../../../application/ports/repositories'
import {
  NON_INFINITIVE_EXCEPTIONS,
  NOMINAL_ARTICLE_LEXICON,
  ASPIRATED_H_WORDS,
  PRESERVED_PROPER_NOUNS,
} from './data/reformulationLexicons'
import type { ReformulationLexicons } from '../../../domain/ingestion/contracts'

const LEXIQUES_STATIQUES: ReformulationLexicons = {
  aspiratedHWords: ASPIRATED_H_WORDS,
  preservedProperNouns: PRESERVED_PROPER_NOUNS,
  nonInfinitiveExceptions: NON_INFINITIVE_EXCEPTIONS,
  nominalArticleLexicon: NOMINAL_ARTICLE_LEXICON,
}

export function createStaticLexiconRepository(): LexiconRepositoryPort {
  return {
    getReformulationLexicons: () => LEXIQUES_STATIQUES,
  }
}
