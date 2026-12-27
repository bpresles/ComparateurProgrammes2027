/**
 * Synchronise le dictionnaire pré-reformulé des propositions du Pilier C
 * depuis `public/registre/` vers `src/adapters/secondary/statique/data/dictionnairePropositions.json`.
 * Usage : bun scripts/sync-propositions-societe.ts (ou `bun run propositions:sync`).
 */
import { join } from 'node:path'
import { createStaticLexiconRepository } from '../src/adapters/secondary/static/staticLexiconRepository'
import { createRegistryExportContainer } from '../src/composition/cli'
import {
  buildProposalDictionary as construireDictionnairePur,
  type DictionarySyncSummary,
  type RegistryDataByPair,
} from '../src/domain/ingestion/proposalDictionary'
import { createReformulationModule } from '../src/domain/ingestion/proposalReformulation'
import type {
  ProposalDictionary,
  ProposalDictionaryEntry,
} from '../src/domain/myCandidate/contracts'
import type { ProgramCategoryId } from '../src/domain/programs/types'
import type { CandidateId } from '../src/domain/shared/types'

export const REGISTRY_CANDIDATE_IDS: readonly CandidateId[] = [
  'glucksmann',
  'lepen',
  'lisnard',
  'melenchon',
  'philippe',
  'polony',
  'retailleau',
]

export type ProposalDictionaryJsonEntry = ProposalDictionaryEntry
export type ProposalDictionaryJson = ProposalDictionary
export type { DictionarySyncSummary, RegistryDataByPair }

export interface BuildDictionaryParams {
  readonly domains: readonly ProgramCategoryId[]
  readonly candidates: readonly CandidateId[]
  readonly data: RegistryDataByPair
  readonly statements?: Readonly<Record<string, string>>
  readonly explanations?: Readonly<Record<string, string>>
}

export function buildProposalDictionary(
  params: BuildDictionaryParams,
): ProposalDictionaryJson {
  const reformulation = createReformulationModule(
    createStaticLexiconRepository().getReformulationLexicons(),
  )
  return construireDictionnairePur({ ...params, reformulation })
}

export async function syncProposalDictionary({
  registryDir: registreDir = join(import.meta.dirname, '..', 'public', 'registre'),
  statementsPath: affirmationsPath = join(
    import.meta.dirname,
    '..',
    'src',
    'adapters',
    'secondary',
    'static',
    'data',
    'proposalStatements.json',
  ),
  explanationsPath: explicationsPath = join(
    import.meta.dirname,
    '..',
    'src',
    'adapters',
    'secondary',
    'static',
    'data',
    'proposalExplanations.json',
  ),
  outputPath: sortiePath = join(
    import.meta.dirname,
    '..',
    'src',
    'adapters',
    'secondary',
    'static',
    'data',
    'proposalDictionary.json',
  ),
}: {
  registryDir?: string
  statementsPath?: string
  explanationsPath?: string
  outputPath?: string
} = {}): Promise<DictionarySyncSummary> {
  const { synchroniserDictionnaire, candidateIds: candidatsIds } = createRegistryExportContainer()
  return synchroniserDictionnaire.execute({
    candidateIds: candidatsIds,
    registryDir: registreDir,
    statementsPath: affirmationsPath,
    explanationsPath: explicationsPath,
    outputPath: sortiePath,
  })
}

if (import.meta.main) {
  const bilan = await syncProposalDictionary()
  console.log(
    `Dictionnaire Pilier C synchronisé : ${bilan.eligibleTotal} / ${bilan.catalogTotal} propositions éligibles (${bilan.sourcesTotal} sources uniques, couple min=${bilan.minPair}, max=${bilan.maxPair}).`,
  )
}
