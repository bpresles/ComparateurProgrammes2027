/**
 * Fabrique de dépôt des propositions du Pilier C à partir d’un dictionnaire déjà chargé.
 * Module léger sans import statique de `proposalDictionary.json` (utilisé côté navigateur après fetch).
 */
import type { ProposalRepositoryPort } from '../../../application/ports/repositories'
import type {
  ProposalDictionary,
  SocietyChoicesConfig,
} from '../../../domain/myCandidate/contracts'
import {
  DEFAULT_DRAW_SEED,
  JACCARD_STOP_WORDS,
  SOCIETY_CHOICE_DOMAINS_COUNT,
  PROPOSALS_PER_DOMAIN_COUNT,
  TOTAL_SOCIETY_PROPOSALS_COUNT,
  LIKERT_OPTIONS,
} from './data/societyChoices'

const STATIC_SOCIETY_CHOICES_CONFIG: SocietyChoicesConfig = {
  likertOptions: LIKERT_OPTIONS,
  proposalsPerDomainCount: PROPOSALS_PER_DOMAIN_COUNT,
  societyChoiceDomainsCount: SOCIETY_CHOICE_DOMAINS_COUNT,
  totalSocietyProposalsCount: TOTAL_SOCIETY_PROPOSALS_COUNT,
  defaultDrawSeed: DEFAULT_DRAW_SEED,
  jaccardStopWords: JACCARD_STOP_WORDS,
}

export function createProposalRepositoryFromDictionary(
  dictionary: ProposalDictionary,
): ProposalRepositoryPort {
  return {
    getDictionary: () => dictionary,
    getSocietyChoicesConfig: () => STATIC_SOCIETY_CHOICES_CONFIG,
  }
}
