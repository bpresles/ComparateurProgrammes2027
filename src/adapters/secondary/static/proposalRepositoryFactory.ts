/**
 * Fabrique de dépôt des propositions du Pilier C.
 * - `createProposalRepositoryFromDictionary` : dictionnaire complet déjà chargé (SSR / tests / CLI).
 * - `createProposalRepositoryFromIndex` : index compact + fragments de détails chargés à la demande
 *   (navigateur), sans import statique de `proposalDictionary.json`.
 */
import type { ProposalRepositoryPort } from '../../../application/ports/repositories'
import type {
  ProposalDictionary,
  ProposalDictionaryDetailsEntry,
  ProposalDictionaryEntry,
  ProposalDictionaryFragment,
  ProposalDictionaryIndex,
  SocietyChoicesConfig,
} from '../../../domain/myCandidate/contracts'
import { isProposalDictionaryFragment } from '../../../domain/myCandidate/contracts'
import type { ProgramCategoryId } from '../../../domain/programs/types'
import type { CandidateId } from '../../../domain/shared/types'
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

interface WorkingDictionary {
  sources: string[]
  byDomain: Record<ProgramCategoryId, Record<CandidateId, ProposalDictionaryEntry[]>>
}

interface PendingDetailsUpdate {
  readonly workingEntries: ProposalDictionaryEntry[]
  readonly details: readonly ProposalDictionaryDetailsEntry[]
}

function sameKeys(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false
  const set = new Set(left)
  return right.every((key) => set.has(key))
}

function buildWorkingDictionary(index: ProposalDictionaryIndex): WorkingDictionary {
  const working: WorkingDictionary = {
    sources: [...index.sources],
    byDomain: {} as Record<ProgramCategoryId, Record<CandidateId, ProposalDictionaryEntry[]>>,
  }
  for (const [domainKey, byCandidate] of Object.entries(index.byDomain)) {
    const domain = domainKey as ProgramCategoryId
    const candidateEntries = {} as Record<CandidateId, ProposalDictionaryEntry[]>
    for (const [candidateKey, entries] of Object.entries(byCandidate)) {
      const candidate = candidateKey as CandidateId
      candidateEntries[candidate] = entries.map((entry) => ({
        id: entry.id,
        axisId: entry.axisId,
        statement: entry.statement,
        explanation: '',
        originalMeasure: '',
        sourceIdx: entry.sourceIdx,
      }))
    }
    working.byDomain[domain] = candidateEntries
  }
  return working
}

function assertProposalFragment(
  value: unknown,
  groupId: string,
): ProposalDictionaryFragment {
  if (!isProposalDictionaryFragment(value, groupId)) {
    throw new Error(`Format invalide pour le fragment ${groupId}.`)
  }
  return value
}

function collectCandidateUpdate(
  group: string,
  domain: ProgramCategoryId,
  candidate: CandidateId,
  indexEntries: readonly { readonly id: string }[] | undefined,
  workingEntries: ProposalDictionaryEntry[] | undefined,
  details: readonly ProposalDictionaryDetailsEntry[],
): PendingDetailsUpdate {
  if (!indexEntries || !workingEntries || indexEntries.length !== details.length) {
    throw new Error(
      `Fragment ${group} désynchronisé : nombre d’entrées incohérent pour ${domain}/${candidate}.`,
    )
  }
  for (let i = 0; i < details.length; i++) {
    if (details[i]!.id !== indexEntries[i]!.id) {
      throw new Error(
        `Fragment ${group} désynchronisé : identifiant inattendu pour ${domain}/${candidate}.`,
      )
    }
  }
  return { workingEntries, details }
}

function collectDomainUpdates(
  index: ProposalDictionaryIndex,
  working: WorkingDictionary,
  fragment: ProposalDictionaryFragment,
  domain: ProgramCategoryId,
  byCandidate: ProposalDictionaryFragment['domains'][ProgramCategoryId],
): PendingDetailsUpdate[] {
  const indexByCandidate = index.byDomain[domain]
  const workingByCandidate = working.byDomain[domain]
  if (!indexByCandidate || !workingByCandidate) {
    throw new Error(`Fragment ${fragment.group} désynchronisé : domaine inconnu ${domain}.`)
  }
  if (!sameKeys(Object.keys(indexByCandidate), Object.keys(byCandidate))) {
    throw new Error(`Fragment ${fragment.group} désynchronisé : candidats incohérents pour ${domain}.`)
  }
  return Object.entries(byCandidate).flatMap(([candidateKey, details]) => {
    const candidate = candidateKey as CandidateId
    return collectCandidateUpdate(
      fragment.group,
      domain,
      candidate,
      indexByCandidate[candidate],
      workingByCandidate[candidate],
      details,
    )
  })
}

function collectFragmentUpdates(
  index: ProposalDictionaryIndex,
  working: WorkingDictionary,
  fragment: ProposalDictionaryFragment,
): PendingDetailsUpdate[] {
  const expectedDomains = (Object.keys(index.groups) as ProgramCategoryId[])
    .filter((domain) => index.groups[domain] === fragment.group)
    .sort()
  if (!sameKeys(expectedDomains, Object.keys(fragment.domains).sort())) {
    throw new Error(`Fragment ${fragment.group} désynchronisé : domaines incohérents.`)
  }
  return Object.entries(fragment.domains).flatMap(([domainKey, byCandidate]) =>
    collectDomainUpdates(
      index,
      working,
      fragment,
      domainKey as ProgramCategoryId,
      byCandidate,
    ),
  )
}

function applyDetailsUpdates(updates: readonly PendingDetailsUpdate[]): void {
  for (const { workingEntries, details } of updates) {
    for (let i = 0; i < details.length; i++) {
      const entree = workingEntries[i]
      const detail = details[i]
      if (entree === undefined || detail === undefined) continue
      workingEntries[i] = {
        ...entree,
        explanation: detail.explanation,
        originalMeasure: detail.originalMeasure,
      }
    }
  }
}

/** Dépôt adossé à un dictionnaire complet : aucun chargement de fragment nécessaire. */
export function createProposalRepositoryFromDictionary(
  dictionary: ProposalDictionary,
): ProposalRepositoryPort {
  return {
    getDictionary: () => dictionary,
    getSocietyChoicesConfig: () => STATIC_SOCIETY_CHOICES_CONFIG,
    loadDomainDetails: async () => {},
    loadAllDomainDetails: async () => {},
    subscribeDetails: () => () => {},
  }
}

/**
 * Dépôt navigateur : le tirage déterministe dispose immédiatement de l’index,
 * les explications et mesures d’origine sont fusionnées par fragment à la demande.
 */
export function createProposalRepositoryFromIndex(
  index: ProposalDictionaryIndex,
  loadFragment: (groupId: string) => Promise<ProposalDictionaryFragment>,
): ProposalRepositoryPort {
  const working = buildWorkingDictionary(index)
  const loadedGroups = new Set<string>()
  const pendingGroups = new Map<string, Promise<void>>()
  const listeners = new Set<() => void>()

  function emit(): void {
    for (const listener of [...listeners]) listener()
  }

  function loadGroup(groupId: string): Promise<void> {
    if (loadedGroups.has(groupId)) return Promise.resolve()
    const pending = pendingGroups.get(groupId)
    if (pending) return pending

    const promise = loadFragment(groupId)
      .then((fragment) => {
        if (fragment.group !== groupId) {
          throw new Error(
            `Fragment ${groupId} désynchronisé : identifiant ${fragment.group} reçu.`,
          )
        }
        const validated = assertProposalFragment(fragment, groupId)
        applyDetailsUpdates(collectFragmentUpdates(index, working, validated))
        loadedGroups.add(groupId)
        emit()
      })
      .finally(() => {
        pendingGroups.delete(groupId)
      })
    pendingGroups.set(groupId, promise)
    return promise
  }

  return {
    getDictionary: () => working as ProposalDictionary,
    getSocietyChoicesConfig: () => STATIC_SOCIETY_CHOICES_CONFIG,
    loadDomainDetails: (domain) => {
      const groupId = index.groups[domain]
      if (!groupId) {
        return Promise.reject(
          new Error(`Domaine sans fragment de propositions : ${domain}.`),
        )
      }
      return loadGroup(groupId)
    },
    loadAllDomainDetails: () => {
      const groups = [...new Set(Object.values(index.groups))]
      return Promise.all(groups.map((groupId) => loadGroup(groupId))).then(() => undefined)
    },
    subscribeDetails: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
