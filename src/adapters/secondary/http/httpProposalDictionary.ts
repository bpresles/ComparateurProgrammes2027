/**
 * Adaptateur secondaire HTTP chargeant paresseusement l’index compact du dictionnaire
 * des propositions Pilier C puis ses fragments de détails (explications et mesures
 * d’origine) à la demande, hors de tout chunk JavaScript.
 *
 * Retour au JSON unique : charger `proposalDictionary.json?url` via `isProposalDictionary`
 * et construire le dépôt avec `createProposalRepositoryFromDictionary`.
 */
import {
  isProposalDictionaryFragment,
  isProposalDictionaryIndex,
  type ProposalDictionaryFragment,
  type ProposalDictionaryIndex,
} from '../../../domain/myCandidate/contracts'
import proposalDictionaryIndexUrl from '../static/data/proposalDictionaryIndex.json?url'
import proposalDictionaryGroup1Url from '../static/data/proposalDictionaryDetails/group-1.json?url'
import proposalDictionaryGroup2Url from '../static/data/proposalDictionaryDetails/group-2.json?url'
import proposalDictionaryGroup3Url from '../static/data/proposalDictionaryDetails/group-3.json?url'
import proposalDictionaryGroup4Url from '../static/data/proposalDictionaryDetails/group-4.json?url'
import proposalDictionaryGroup5Url from '../static/data/proposalDictionaryDetails/group-5.json?url'
import proposalDictionaryGroup6Url from '../static/data/proposalDictionaryDetails/group-6.json?url'

export type ProposalDictionaryFetchFn = (url: string) => Promise<Response>

export const PROPOSAL_DICTIONARY_GROUP_URLS: Readonly<Record<string, string>> = {
  'group-1': proposalDictionaryGroup1Url,
  'group-2': proposalDictionaryGroup2Url,
  'group-3': proposalDictionaryGroup3Url,
  'group-4': proposalDictionaryGroup4Url,
  'group-5': proposalDictionaryGroup5Url,
  'group-6': proposalDictionaryGroup6Url,
}

export interface ProposalDictionarySource {
  loadIndex(): Promise<ProposalDictionaryIndex>
  loadGroup(groupId: string): Promise<ProposalDictionaryFragment>
}

export function createProposalDictionarySource(
  indexUrl: string = proposalDictionaryIndexUrl,
  groupUrls: Readonly<Record<string, string>> = PROPOSAL_DICTIONARY_GROUP_URLS,
  fetchFn: ProposalDictionaryFetchFn = (target) => fetch(target),
): ProposalDictionarySource {
  let indexPromise: Promise<ProposalDictionaryIndex> | null = null
  const groupPromises = new Map<string, Promise<ProposalDictionaryFragment>>()

  async function fetchJson(url: string, label: string): Promise<unknown> {
    const response = await fetchFn(url)
    if (!response.ok) {
      throw new Error(`Échec du chargement ${label} (HTTP ${response.status}).`)
    }
    return response.json()
  }

  return {
    loadIndex(): Promise<ProposalDictionaryIndex> {
      if (!indexPromise) {
        indexPromise = Promise.resolve()
          .then(() => fetchJson(indexUrl, 'de l’index des propositions'))
          .then((payload: unknown) => {
            if (!isProposalDictionaryIndex(payload)) {
              throw new Error('Format invalide pour l’index des propositions.')
            }
            return payload
          })
          .catch((error: unknown) => {
            indexPromise = null
            throw error
          })
      }
      return indexPromise
    },

    loadGroup(groupId: string): Promise<ProposalDictionaryFragment> {
      const existing = groupPromises.get(groupId)
      if (existing) return existing

      const url = groupUrls[groupId]
      if (!url) {
        return Promise.reject(
          new Error(`Fragment de propositions inconnu : ${groupId}.`),
        )
      }

      const promise = Promise.resolve()
        .then(() => fetchJson(url, `du fragment ${groupId}`))
        .then((payload: unknown) => {
          if (!isProposalDictionaryFragment(payload, groupId)) {
            throw new Error(`Format invalide pour le fragment ${groupId}.`)
          }
          return payload
        })
        .catch((error: unknown) => {
          groupPromises.delete(groupId)
          throw error
        })
      groupPromises.set(groupId, promise)
      return promise
    },
  }
}

export const proposalDictionarySource = createProposalDictionarySource()
