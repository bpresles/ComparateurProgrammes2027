/**
 * Adaptateur secondaire statique (SSR / tests / CLI) pour le dictionnaire du Pilier C.
 * Côté navigateur, `httpProposalDictionary.ts` + `proposalRepositoryFactory.ts` chargent le JSON à la demande.
 */
import type { ProposalRepositoryPort } from '../../../application/ports/repositories'
import { PROPOSAL_DICTIONARY } from './data/proposalDictionary'
import { createProposalRepositoryFromDictionary } from './proposalRepositoryFactory'

export function createStaticProposalRepository(): ProposalRepositoryPort {
  return createProposalRepositoryFromDictionary(PROPOSAL_DICTIONARY)
}
