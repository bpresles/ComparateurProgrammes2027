import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'bun:test'
import {
  buildProposalDictionary,
  type RegistryDataByPair,
} from '../scripts/sync-society-proposals'
import { splitProposalDictionary } from './domain/ingestion/proposalDictionary'
import {
  isProposalDictionaryFragment,
  isProposalDictionaryIndex,
} from './domain/myCandidate/contracts'
import { PROPOSAL_DICTIONARY } from './adapters/secondary/static/data/proposalDictionary'
import { PROGRAM_CATEGORIES } from './adapters/secondary/static/data/thematicPrograms/categories'
import { createRegistryExportContainer } from './composition/cli'
import type { ProgramCategoryId } from './domain/programs/types'
import {
  parseWireMeasuresByAxis,
  type MeasuresByAxis,
  type WireMeasuresByAxis,
} from './domain/registry/registry'

const REGISTRE_DIR = join(import.meta.dir, '..', 'public', 'registre')

describe('Intégration multi-couches (registre, dictionnaire Pilier C et socle documentaire)', () => {
  it('maintient src/adapters/secondary/static/data/proposalDictionary.json strictement synchronisé avec public/registre/', () => {
    const { candidateIds } = createRegistryExportContainer()
    const domaines = PROGRAM_CATEGORIES.map((c) => c.id)
    const donnees: RegistryDataByPair = {}
    for (const candidatId of candidateIds) {
      const parDomaine: Partial<Record<ProgramCategoryId, MeasuresByAxis>> = {}
      for (const domaine of domaines) {
        const brut = readFileSync(join(REGISTRE_DIR, candidatId, `${domaine}.json`), 'utf8')
        parDomaine[domaine] = parseWireMeasuresByAxis(JSON.parse(brut) as WireMeasuresByAxis)
      }
      donnees[candidatId] = parDomaine
    }

    const affirmations = JSON.parse(
      readFileSync(
        join(import.meta.dir, '..', 'data', 'ingestion', 'proposalStatements.json'),
        'utf8',
      ),
    ) as Record<string, string>

    const explications = JSON.parse(
      readFileSync(
        join(import.meta.dir, '..', 'data', 'ingestion', 'proposalExplanations.json'),
        'utf8',
      ),
    ) as Record<string, string>

    const attendu = buildProposalDictionary({
      domains: domaines,
      candidates: candidateIds,
      data: donnees,
      statements: affirmations,
      explanations: explications,
    })

    expect(PROPOSAL_DICTIONARY).toEqual(attendu)
  })

  it('maintient l’index compact et les fragments de détails strictement synchronisés avec le dictionnaire complet', () => {
    const dataDir = join(import.meta.dir, 'adapters', 'secondary', 'static', 'data')
    const expected = splitProposalDictionary(PROPOSAL_DICTIONARY)

    const rawIndex: unknown = JSON.parse(
      readFileSync(join(dataDir, 'proposalDictionaryIndex.json'), 'utf8'),
    )
    expect(isProposalDictionaryIndex(rawIndex)).toBe(true)
    expect(rawIndex).toEqual(expected.index)

    const fragmentFiles = expected.fragments.map((fragment) => {
      const rawFragment: unknown = JSON.parse(
        readFileSync(
          join(dataDir, 'proposalDictionaryDetails', `${fragment.group}.json`),
          'utf8',
        ),
      )
      expect(isProposalDictionaryFragment(rawFragment, fragment.group)).toBe(true)
      return rawFragment
    })
    expect(fragmentFiles).toEqual(Array.from(expected.fragments))
  })

  it('garantit zéro reformulation dynamique dans src/domain/myCandidate/societyChoices.ts (aucun import de proposalReformulation ni reformulationLexicons)', () => {
    const code = readFileSync(
      join(import.meta.dir, 'domain', 'myCandidate', 'societyChoices.ts'),
      'utf8',
    )
    expect(code).not.toContain('proposalReformulation')
    expect(code).not.toContain('reformulationLexicons')
  })

  it('aligne la page Méthode et le README sur le socle baseline sans anciens chiffres obsolètes', () => {
    const methode = readFileSync(
      resolve(import.meta.dir, 'adapters/primary/web/components/methodology/MethodologyPage.tsx'),
      'utf8',
    )
    const readme = readFileSync(resolve(import.meta.dir, '../README.md'), 'utf8')
    // MethodologyPage derives its headline numbers dynamically from the baseline and trend trajectory
    expect(methode).toContain('useMethodologyContainer')
    expect(methode).toContain('getMethodology')

    const chiffresObsoletes =
      /119[,.]8|133[,.]3|139[,.]7|140[,.]3|5[,.]7\s*%\s*dès\s*2028|0[,.]4\s*%\s*en\s*2027|0[,.]45\s*%|0[,.]7\s*%\s*en\s*2028|0[,.]75\s*%|dépenses\s*57[,.]6/i
    expect(chiffresObsoletes.test(methode)).toBe(false)
    expect(chiffresObsoletes.test(readme)).toBe(false)
  })
})
