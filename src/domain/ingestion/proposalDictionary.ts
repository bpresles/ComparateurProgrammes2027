/** Construction pure du dictionnaire pré-reformulé des propositions (offline CLI uniquement). */
import type {
  ProposalDictionary,
  ProposalDictionaryDetailsEntry,
  ProposalDictionaryEntry,
  ProposalDictionaryFragment,
  ProposalDictionaryIndex,
  ProposalDictionaryIndexEntry,
  ProposalIndexByCandidate,
  ProposalDetailsByCandidate,
} from '../myCandidate/contracts'
import type { ProgramCategoryId } from '../programs/types'
import type { MeasuresByAxis } from '../registry/registry'
import type { CandidateId } from '../shared/types'
import { isValidHttpUrl } from '../shared/urlValidation'
import type { ReformulationModule } from './proposalReformulation'

export type RegistryDataByPair = Partial<
  Record<CandidateId, Partial<Record<ProgramCategoryId, MeasuresByAxis>>>
>

export interface BuildDictionaryParams {
  readonly domains: readonly ProgramCategoryId[]
  readonly candidates: readonly CandidateId[]
  readonly data: RegistryDataByPair
  readonly statements?: Readonly<Record<string, string>>
  readonly explanations?: Readonly<Record<string, string>>
  readonly reformulation: Pick<
    ReformulationModule,
    'reformulateProposal' | 'isLeakFreeText' | 'isLeakFreeExplanation'
  >
}

export interface DictionarySyncSummary {
  readonly catalogTotal: number
  readonly eligibleTotal: number
  readonly sourcesTotal: number
  readonly minPair: number
  readonly maxPair: number
}

/** Un fragment de détails regroupe ce nombre de domaines pour limiter les requêtes. */
export const PROPOSAL_DICTIONARY_GROUP_SIZE = 3

export interface ProposalDictionarySplit {
  readonly index: ProposalDictionaryIndex
  readonly fragments: readonly ProposalDictionaryFragment[]
}

/**
 * Découpe déterministe du dictionnaire complet en index de tirage + fragments de détails.
 * L’ordre des domaines et des entrées est préservé pour garantir des tirages identiques.
 */
export function splitProposalDictionary(
  dictionary: ProposalDictionary,
): ProposalDictionarySplit {
  const domains = Object.keys(dictionary.byDomain) as ProgramCategoryId[]
  const groups = {} as Record<ProgramCategoryId, string>
  const indexByDomain = {} as Record<ProgramCategoryId, ProposalIndexByCandidate>
  const fragmentsByGroup = new Map<
    string,
    Record<ProgramCategoryId, ProposalDetailsByCandidate>
  >()

  domains.forEach((domain, domainIndex) => {
    const group = `group-${Math.floor(domainIndex / PROPOSAL_DICTIONARY_GROUP_SIZE) + 1}`
    groups[domain] = group
    const byCandidate = dictionary.byDomain[domain]
    const indexCandidates = {} as Record<CandidateId, ProposalDictionaryIndexEntry[]>
    const detailsCandidates = {} as Record<CandidateId, ProposalDictionaryDetailsEntry[]>

    for (const [candidateId, entries] of Object.entries(byCandidate)) {
      const candidate = candidateId as CandidateId
      indexCandidates[candidate] = entries.map(
        ({ id, axisId, statement, sourceIdx }) => ({ id, axisId, statement, sourceIdx }),
      )
      detailsCandidates[candidate] = entries.map(
        ({ id, explanation, originalMeasure }) => ({ id, explanation, originalMeasure }),
      )
    }

    indexByDomain[domain] = indexCandidates
    const groupDomains =
      fragmentsByGroup.get(group) ??
      ({} as Record<ProgramCategoryId, ProposalDetailsByCandidate>)
    groupDomains[domain] = detailsCandidates
    fragmentsByGroup.set(group, groupDomains)
  })

  return {
    index: { sources: [...dictionary.sources], groups, byDomain: indexByDomain },
    fragments: [...fragmentsByGroup.entries()].map(([group, domainsMap]) => ({
      group,
      domains: domainsMap,
    })),
  }
}

/** Hash FNV-1a 32 bits déterministe pour répartir les variantes d’amorce à la 1re personne. */
function stableVariantIndexHash(cle: string): number {
  let h = 2166136261
  for (let i = 0; i < cle.length; i++) {
    h ^= cle.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 6
}

export function buildProposalDictionary({
  domains,
  candidates,
  data,
  statements,
  explanations,
  reformulation,
}: BuildDictionaryParams): ProposalDictionary {
  const candidatsTries = [...candidates].sort((a, b) => a.localeCompare(b, 'en'))
  const indexSources = new Map<string, number>()
  const sources: string[] = []

  const obtenirIndexSource = (url: string): number => {
    if (!isValidHttpUrl(url)) {
      throw new Error(`URL de source invalide dans le registre : "${url}"`)
    }
    const existant = indexSources.get(url)
    if (existant !== undefined) return existant
    const idx = sources.length
    sources.push(url)
    indexSources.set(url, idx)
    return idx
  }

  const parDomaine = {} as Record<
    ProgramCategoryId,
    Record<CandidateId, ProposalDictionaryEntry[]>
  >

  for (const domaine of domains) {
    const parCandidat = {} as Record<CandidateId, ProposalDictionaryEntry[]>

    for (const candidatId of candidatsTries) {
      const mesuresParAxe = data[candidatId]?.[domaine] ?? {}
      const axesTries = Object.keys(mesuresParAxe).sort((a, b) => a.localeCompare(b, 'en'))
      const entreesCouple: ProposalDictionaryEntry[] = []

      for (const axeId of axesTries) {
        const mesures = mesuresParAxe[axeId] ?? []
        mesures.forEach((entree, idx) => {
          const id = `prop-${domaine}-${candidatId}-${axeId}-${idx}`
          const indexVariante = stableVariantIndexHash(id)
          const baseAffirmation = reformulation.reformulateProposal(
            { measure: entree.measure, domain: domaine },
            indexVariante,
          )
          if (baseAffirmation === null) return

          const polie = statements?.[id]
          if (statements !== undefined) {
            if (!polie || !reformulation.isLeakFreeText(polie, domaine)) {
              throw new Error(
                `Affirmation polie manquante ou invalide pour ${id} : "${polie ?? ''}"`,
              )
            }
          }
          const affirmation = polie ?? baseAffirmation

          const explication = explanations?.[id] ?? ''
          if (explanations !== undefined) {
            if (!explication || !reformulation.isLeakFreeExplanation(explication, domaine)) {
              throw new Error(
                `Explication manquante ou invalide pour ${id} : "${explication}"`,
              )
            }
          }

          entreesCouple.push({
            id,
            axisId: axeId,
            statement: affirmation,
            explanation: explication,
            originalMeasure: entree.measure,
            sourceIdx: obtenirIndexSource(entree.source),
          })
        })
      }

      if (entreesCouple.length === 0) {
        throw new Error(
          `Aucune proposition éligible pour le couple (${domaine}, ${candidatId}).`,
        )
      }
      parCandidat[candidatId] = entreesCouple
    }

    parDomaine[domaine] = parCandidat
  }

  return { sources, byDomain: parDomaine }
}

export function computeDictionarySummary(
  dictionnaire: ProposalDictionary,
  domaines: readonly ProgramCategoryId[],
  candidats: readonly CandidateId[],
  totalCatalogue: number,
): DictionarySyncSummary {
  let totalEligibles = 0
  let minCouple = Infinity
  let maxCouple = 0
  for (const domaine of domaines) {
    for (const candidatId of candidats) {
      const count = dictionnaire.byDomain[domaine][candidatId].length
      totalEligibles += count
      if (count < minCouple) minCouple = count
      if (count > maxCouple) maxCouple = count
    }
  }
  return {
    catalogTotal: totalCatalogue,
    eligibleTotal: totalEligibles,
    sourcesTotal: dictionnaire.sources.length,
    minPair: minCouple,
    maxPair: maxCouple,
  }
}
