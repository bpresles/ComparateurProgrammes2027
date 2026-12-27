/**
 * Adaptateur secondaire HTTP chargeant paresseusement `proposalDictionary.json`
 * comme asset statique versionné (`?url`), hors de tout chunk JavaScript.
 */
import type { ProposalDictionary } from '../../../domain/myCandidate/contracts'
import proposalDictionaryUrl from '../static/data/proposalDictionary.json?url'

export type ProposalDictionaryFetchFn = (url: string) => Promise<Response>

function isProposalDictionary(value: unknown): value is ProposalDictionary {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.byDomain === 'object' &&
    record.byDomain !== null &&
    typeof record.sources === 'object' &&
    record.sources !== null
  )
}

export function createProposalDictionaryLoader(
  url = proposalDictionaryUrl,
  fetchFn: ProposalDictionaryFetchFn = (target) => fetch(target),
) {
  let cachedPromise: Promise<ProposalDictionary> | null = null

  return async function loadProposalDictionary(): Promise<ProposalDictionary> {
    if (!cachedPromise) {
      cachedPromise = fetchFn(url)
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(
              `Échec du chargement du dictionnaire des propositions (HTTP ${response.status}).`,
            )
          }
          const payload: unknown = await response.json()
          if (!isProposalDictionary(payload)) {
            throw new Error('Format invalide pour le dictionnaire des propositions.')
          }
          return payload
        })
        .catch((error: unknown) => {
          cachedPromise = null
          throw error
        })
    }
    return cachedPromise
  }
}

export const loadProposalDictionary = createProposalDictionaryLoader()
