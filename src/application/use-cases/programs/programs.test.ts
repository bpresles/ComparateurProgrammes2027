import { describe, expect, it } from 'bun:test'
import type { SourceReference, SourceId, SourceCategory } from '../../../domain/shared/types'
import type { CandidateRepositoryPort, SourceRepositoryPort } from '../../ports/repositories'
import { GetSourceRegistry, UnknownSourceCategoryError } from './programs'

const sourceWithCategory = (category: string): SourceReference =>
  ({
    id: 'S1' as SourceId,
    category: category as SourceCategory,
    author: 'Auteur',
    title: 'Titre',
    date: '2026',
    url: 'https://exemple.fr',
  }) satisfies SourceReference

function fakeSources(categories: string[]): SourceRepositoryPort {
  const sources = Object.fromEntries(
    categories.map((category, index) => [`S${index}`, sourceWithCategory(category)]),
  ) as Record<SourceId, SourceReference>
  return {
    getSources: () => sources,
    getSource: (id) => sources[id],
    getCategoryLabels: () => ({}) as never,
    getVerificationDate: () => '27/12/2026',
    getSourceCount: () => categories.length,
  }
}

const fakeCandidates = {
  listCandidates: () => [{ id: 'lepen' }],
} as unknown as CandidateRepositoryPort

describe('GetSourceRegistry', () => {
  it('regroupe les sources par catégorie connue dans l’ordre déclaré', () => {
    const registry = new GetSourceRegistry({
      sources: fakeSources(['programme', 'institution']),
      candidates: fakeCandidates,
    })
    const result = registry.execute()
    expect(result.total).toBe(2)
    expect(result.byCategory.get('programme')).toHaveLength(1)
    expect(result.byCategory.get('institution')).toHaveLength(1)
    expect(result.byCategory.get('academique-retraites')).toEqual([])
  })

  it('échoue explicitement sur une source dont la catégorie est inconnue', () => {
    const registry = new GetSourceRegistry({
      sources: fakeSources(['programme', 'categorie-inexistante']),
      candidates: fakeCandidates,
    })
    expect(() => registry.execute()).toThrow(UnknownSourceCategoryError)
    expect(() => registry.execute()).toThrow(/categorie-inexistante/)
  })
})
