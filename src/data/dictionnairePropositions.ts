import type { CategorieProgrammeId } from '../model/programmesTypes'
import type { CandidatId } from '../model/types'
import dictionnaireBrut from './dictionnairePropositions.json'

/**
 * Dictionnaire statique pré-anonymisé et pré-reformulé à la première personne
 * des propositions du Pilier C « Vos souhaits & choix », généré depuis `public/registre/`
 * par `scripts/sync-propositions-societe.ts`. Zéro logique ici.
 */

export interface EntreeDictionnaireProposition {
  readonly id: string
  readonly axeId: string
  readonly affirmation: string
  readonly explication: string
  readonly mesureOriginale: string
  readonly sourceIdx: number
}

export type PropositionsParCandidat = Readonly<
  Record<CandidatId, readonly EntreeDictionnaireProposition[]>
>

export interface DictionnairePropositions {
  readonly sources: readonly string[]
  readonly parDomaine: Readonly<Record<CategorieProgrammeId, PropositionsParCandidat>>
}

export const DICTIONNAIRE_PROPOSITIONS: DictionnairePropositions =
  dictionnaireBrut as unknown as DictionnairePropositions
