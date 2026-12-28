/**
 * Synchronise le dictionnaire pré-reformulé des propositions du Pilier C
 * depuis `public/registre/` vers `src/adapters/secondary/static/data/proposalDictionary.json`,
 * ainsi que l’index compact (`proposalDictionaryIndex.json`) et les fragments de détails
 * (`proposalDictionaryDetails/group-*.json`) utilisés par le navigateur.
 * Usage : bun scripts/sync-society-proposals.ts (ou `bun run proposals:sync`).
 */
import { join } from 'node:path'
import {
  buildProposalDictionary as buildDictionaryViaCli,
  createRegistryExportContainer,
  type BuildDictionaryParams,
  type DictionarySyncSummary,
  type ProposalDictionary,
  type ProposalDictionaryEntry,
  type RegistryDataByPair,
} from '../src/composition/cli'

export type ProposalDictionaryJsonEntry = ProposalDictionaryEntry
export type ProposalDictionaryJson = ProposalDictionary
export type { BuildDictionaryParams, DictionarySyncSummary, RegistryDataByPair }

export function buildProposalDictionary(
  params: BuildDictionaryParams,
): ProposalDictionaryJson {
  return buildDictionaryViaCli(params)
}

export async function syncProposalDictionary({
  registryDir = join(import.meta.dirname, '..', 'public', 'registre'),
  statementsPath = join(
    import.meta.dirname,
    '..',
    'data',
    'ingestion',
    'proposalStatements.json',
  ),
  explanationsPath = join(
    import.meta.dirname,
    '..',
    'data',
    'ingestion',
    'proposalExplanations.json',
  ),
  outputPath = join(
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
  const { synchroniserDictionnaire, candidateIds } = createRegistryExportContainer()
  return synchroniserDictionnaire.execute({
    candidateIds,
    registryDir,
    statementsPath,
    explanationsPath,
    outputPath,
  })
}

if (import.meta.main) {
  const bilan = await syncProposalDictionary()
  console.log(
    `Dictionnaire Pilier C synchronisé : ${bilan.eligibleTotal} / ${bilan.catalogTotal} propositions éligibles (${bilan.sourcesTotal} sources uniques, couple min=${bilan.minPair}, max=${bilan.maxPair}).`,
  )
}
