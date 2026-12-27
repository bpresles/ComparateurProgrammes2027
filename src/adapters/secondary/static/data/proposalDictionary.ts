import type { ProgramCategoryId } from '../../../../domain/programs/types'
import type { CandidateId } from '../../../../domain/shared/types'
import dictionnaireBrut from './proposalDictionary.json'

/**
 * Dictionnaire statique pré-anonymisé et pré-reformulé à la première personne
 * des propositions du Pilier C « Vos souhaits & choix », généré depuis `public/registre/`
 * par `scripts/sync-propositions-societe.ts`. Zéro logique ici.
 */

export interface ProposalDictionaryEntry {
  readonly id: string
  readonly axisId: string
  readonly statement: string
  readonly explanation: string
  readonly originalMeasure: string
  readonly sourceIdx: number
}

export type ProposalsByCandidate = Readonly<
  Record<CandidateId, readonly ProposalDictionaryEntry[]>
>

export interface ProposalDictionary {
  readonly sources: readonly string[]
  readonly byDomain: Readonly<Record<ProgramCategoryId, ProposalsByCandidate>>
}

export const PROPOSAL_DICTIONARY: ProposalDictionary =
  dictionnaireBrut as unknown as ProposalDictionary
