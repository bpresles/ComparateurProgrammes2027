/**
 * Adaptateur secondaire statique pour le dictionnaire du Pilier C « Vos souhaits & choix ».
 * IMPORTANT : seul adaptateur client autorisé à importer `dictionnairePropositions.ts`
 * (chargé uniquement dans la sous-composition lazy `composition/monCandidat.ts`).
 */
import type { ProposalRepositoryPort } from '../../../application/ports/repositories'
import {
  DEFAULT_DRAW_SEED,
  JACCARD_STOP_WORDS,
  SOCIETY_CHOICE_DOMAINS_COUNT,
  PROPOSALS_PER_DOMAIN_COUNT,
  TOTAL_SOCIETY_PROPOSALS_COUNT,
  LIKERT_OPTIONS,
} from './data/societyChoices'
import { PROPOSAL_DICTIONARY } from './data/proposalDictionary'
import type { SocietyChoicesConfig } from '../../../domain/myCandidate/contracts'

const CONFIG_CHOIX_SOCIETE_STATIQUE: SocietyChoicesConfig = {
  likertOptions: LIKERT_OPTIONS,
  proposalsPerDomainCount: PROPOSALS_PER_DOMAIN_COUNT,
  societyChoiceDomainsCount: SOCIETY_CHOICE_DOMAINS_COUNT,
  totalSocietyProposalsCount: TOTAL_SOCIETY_PROPOSALS_COUNT,
  defaultDrawSeed: DEFAULT_DRAW_SEED,
  jaccardStopWords: JACCARD_STOP_WORDS,
}

export function createStaticProposalRepository(): ProposalRepositoryPort {
  return {
    getDictionary: () => PROPOSAL_DICTIONARY,
    getSocietyChoicesConfig: () => CONFIG_CHOIX_SOCIETE_STATIQUE,
  }
}
