import { describe, expect, it, mock } from 'bun:test'
import { createProposalDictionaryLoader } from './httpProposalDictionary'

describe('httpProposalDictionary', () => {
  const sampleDictionary = {
    sources: ['https://exemple.fr/source-1'],
    byDomain: {
      economie: {
        glucksmann: [
          {
            id: 'prop-economie-glucksmann-eco-1-0',
            axisId: 'eco-1',
            statement: 'Je soutiens cette mesure économique.',
            explanation: 'Explication détaillée de la mesure.',
            originalMeasure: 'Mesure économique originale.',
            sourceIdx: 0,
          },
        ],
      },
    },
  }

  it('charge, valide et met en cache le dictionnaire en une seule requête', async () => {
    const fetchMock = mock(async () => new Response(JSON.stringify(sampleDictionary), { status: 200 }))
    const load = createProposalDictionaryLoader('/assets/proposalDictionary.json', fetchMock)

    const [first, second] = await Promise.all([load(), load()])
    expect(first).toEqual(sampleDictionary as never)
    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith('/assets/proposalDictionary.json')
  })

  it('invalide le cache après un échec HTTP et autorise une nouvelle tentative', async () => {
    let attempt = 0
    const fetchMock = mock(async () => {
      attempt += 1
      if (attempt === 1) return new Response('Erreur', { status: 503 })
      return new Response(JSON.stringify(sampleDictionary), { status: 200 })
    })
    const load = createProposalDictionaryLoader('/assets/proposalDictionary.json', fetchMock)

    await expect(load()).rejects.toThrow('HTTP 503')
    const recovered = await load()
    expect(recovered).toEqual(sampleDictionary as never)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('rejette un payload JSON invalide (structure, sources ou entrées) et invalide le cache', async () => {
    const invalidPayloads = [
      { invalid: true },
      { sources: { S1: { title: 'Source 1' } }, byDomain: sampleDictionary.byDomain },
      { sources: sampleDictionary.sources, byDomain: { economie: [] } },
      {
        sources: sampleDictionary.sources,
        byDomain: {
          economie: {
            glucksmann: [{ id: 'x', sourceIdx: 99 }],
          },
        },
      },
    ]

    for (const payload of invalidPayloads) {
      const fetchMock = mock(async () => new Response(JSON.stringify(payload), { status: 200 }))
      const load = createProposalDictionaryLoader('/assets/proposalDictionary.json', fetchMock)
      await expect(load()).rejects.toThrow('Format invalide')
      expect(fetchMock).toHaveBeenCalledTimes(1)
    }
  })
})
