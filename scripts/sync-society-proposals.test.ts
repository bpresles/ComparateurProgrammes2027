import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'bun:test'
import { splitProposalDictionary } from '../src/domain/ingestion/proposalDictionary'
import {
  isProposalDictionaryFragment,
  isProposalDictionaryIndex,
  type ProposalDictionary,
} from '../src/domain/myCandidate/contracts'
import { syncProposalDictionary } from './sync-society-proposals'

describe('syncProposalDictionary — génération index + fragments', () => {
  it('écrit le dictionnaire complet, l’index et les fragments cohérents dans le dossier de sortie', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'proposal-sync-'))
    try {
      const outputPath = join(directory, 'proposalDictionary.json')
      const summary = await syncProposalDictionary({ outputPath })
      expect(summary.eligibleTotal).toBeGreaterThan(0)

      const dictionary = JSON.parse(
        await readFile(outputPath, 'utf8'),
      ) as ProposalDictionary
      const expected = splitProposalDictionary(dictionary)

      const index: unknown = JSON.parse(
        await readFile(join(directory, 'proposalDictionaryIndex.json'), 'utf8'),
      )
      expect(isProposalDictionaryIndex(index)).toBe(true)
      expect(index).toEqual(expected.index)

      for (const fragment of expected.fragments) {
        const raw: unknown = JSON.parse(
          await readFile(
            join(directory, 'proposalDictionaryDetails', `${fragment.group}.json`),
            'utf8',
          ),
        )
        expect(isProposalDictionaryFragment(raw, fragment.group)).toBe(true)
        expect(raw).toEqual(fragment)
      }
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })
})
