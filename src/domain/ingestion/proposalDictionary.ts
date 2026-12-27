/** Construction pure du dictionnaire pré-reformulé des propositions (offline CLI uniquement). */
import type {
  ProposalDictionary,
  ProposalDictionaryEntry,
} from '../myCandidate/contracts'
import type { ProgramCategoryId } from '../programs/types'
import type { MeasuresByAxis } from '../registry/registry'
import type { CandidateId } from '../shared/types'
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

/** Hash FNV-1a 32 bits déterministe pour répartir les variantes d’amorce à la 1re personne. */
function stableVariantIndexHash(cle: string): number {
  let h = 2166136261
  for (let i = 0; i < cle.length; i++) {
    h ^= cle.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 6
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function buildProposalDictionary({
  domains: domaines,
  candidates: candidats,
  data: donnees,
  statements: affirmations,
  explanations: explications,
  reformulation,
}: BuildDictionaryParams): ProposalDictionary {
  const candidatsTries = [...candidats].sort((a, b) => a.localeCompare(b, 'en'))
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

  for (const domaine of domaines) {
    const parCandidat = {} as Record<CandidateId, ProposalDictionaryEntry[]>

    for (const candidatId of candidatsTries) {
      const mesuresParAxe = donnees[candidatId]?.[domaine] ?? {}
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

          const polie = affirmations?.[id]
          if (affirmations !== undefined) {
            if (!polie || !reformulation.isLeakFreeText(polie, domaine)) {
              throw new Error(
                `Affirmation polie manquante ou invalide pour ${id} : "${polie ?? ''}"`,
              )
            }
          }
          const affirmation = polie ?? baseAffirmation

          const explication = explications?.[id] ?? ''
          if (explications !== undefined) {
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
