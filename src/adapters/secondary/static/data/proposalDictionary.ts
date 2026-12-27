import type { ProposalDictionary } from '../../../../domain/myCandidate/contracts'
import rawDictionary from './proposalDictionary.json'

/**
 * Dictionnaire statique pré-anonymisé et pré-reformulé à la première personne
 * des propositions du Pilier C « Vos souhaits & choix », généré depuis `public/registre/`
 * par `scripts/sync-society-proposals.ts`. Zéro logique ici.
 */

export type {
  ProposalDictionary,
  ProposalDictionaryEntry,
  ProposalsByCandidate,
} from '../../../../domain/myCandidate/contracts'

export const PROPOSAL_DICTIONARY: ProposalDictionary =
  rawDictionary as unknown as ProposalDictionary
