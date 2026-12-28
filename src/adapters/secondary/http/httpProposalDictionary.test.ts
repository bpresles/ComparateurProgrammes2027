import { describe, expect, it, mock } from 'bun:test'
import { createProposalDictionarySource } from './httpProposalDictionary'

describe('httpProposalDictionary', () => {
  const sampleIndex = {
    sources: ['https://exemple.fr/source-1'],
    groups: { economie: 'group-1' },
    byDomain: {
      economie: {
        glucksmann: [
          {
            id: 'prop-economie-glucksmann-eco-1-0',
            axisId: 'eco-1',
            statement: 'Je soutiens cette mesure économique.',
            sourceIdx: 0,
          },
        ],
      },
    },
  }

  const sampleFragment = {
    group: 'group-1',
    domains: {
      economie: {
        glucksmann: [
          {
            id: 'prop-economie-glucksmann-eco-1-0',
            explanation: 'Explication détaillée de la mesure.',
            originalMeasure: 'Mesure économique originale.',
          },
        ],
      },
    },
  }

  const indexUrl = '/assets/proposalDictionaryIndex.json'
  const groupUrls = { 'group-1': '/assets/proposalDictionaryDetails/group-1.json' }

  it('charge, valide et met en cache l’index en une seule requête', async () => {
    const fetchMock = mock(
      async () => new Response(JSON.stringify(sampleIndex), { status: 200 }),
    )
    const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)

    const [first, second] = await Promise.all([source.loadIndex(), source.loadIndex()])
    expect(first).toEqual(sampleIndex as never)
    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(indexUrl)
  })

  it('charge chaque fragment une seule fois et ne refetch pas un groupe déjà en cache', async () => {
    const fetchMock = mock(async (url: string) => {
      if (url === indexUrl) return new Response(JSON.stringify(sampleIndex), { status: 200 })
      return new Response(JSON.stringify(sampleFragment), { status: 200 })
    })
    const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)

    const [first, second] = await Promise.all([
      source.loadGroup('group-1'),
      source.loadGroup('group-1'),
    ])
    expect(first).toEqual(sampleFragment as never)
    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(groupUrls['group-1'])

    await source.loadIndex()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('rejette un groupe inconnu sans requête réseau', async () => {
    const fetchMock = mock(async () => new Response('{}', { status: 200 }))
    const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)

    await expect(source.loadGroup('group-9')).rejects.toThrow('Fragment de propositions inconnu')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('invalide le cache après un échec HTTP et autorise une nouvelle tentative', async () => {
    let indexAttempts = 0
    let groupAttempts = 0
    const fetchMock = mock(async (url: string) => {
      if (url === indexUrl) {
        indexAttempts += 1
        if (indexAttempts === 1) return new Response('Erreur', { status: 503 })
        return new Response(JSON.stringify(sampleIndex), { status: 200 })
      }
      groupAttempts += 1
      if (groupAttempts === 1) return new Response('Erreur', { status: 502 })
      return new Response(JSON.stringify(sampleFragment), { status: 200 })
    })
    const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)

    await expect(source.loadIndex()).rejects.toThrow('HTTP 503')
    const recoveredIndex = await source.loadIndex()
    expect(recoveredIndex).toEqual(sampleIndex as never)
    expect(fetchMock).toHaveBeenCalledTimes(2)

    await expect(source.loadGroup('group-1')).rejects.toThrow('HTTP 502')
    const recoveredGroup = await source.loadGroup('group-1')
    expect(recoveredGroup).toEqual(sampleFragment as never)
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })

  it('rejette un index ou un fragment invalide et invalide le cache', async () => {
    const invalidIndexes = [
      { invalid: true },
      { sources: {}, groups: {}, byDomain: {} },
      { sources: [1], groups: {}, byDomain: {} },
      {
        sources: sampleIndex.sources,
        groups: { economie: 'group-1' },
        byDomain: { economie: { glucksmann: [{ id: 'x', sourceIdx: 99 }] } },
      },
      { ...sampleIndex, groups: { economie: '' } },
    ]

    for (const payload of invalidIndexes) {
      const fetchMock = mock(async () => new Response(JSON.stringify(payload), { status: 200 }))
      const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)
      await expect(source.loadIndex()).rejects.toThrow('Format invalide')
      expect(fetchMock).toHaveBeenCalledTimes(1)
    }

    const invalidFragments = [
      { invalid: true },
      { ...sampleFragment, group: 'group-2' },
      { group: 'group-1', domains: { economie: { glucksmann: [{ id: 'x' }] } } },
      { group: 'group-1', domains: {} },
    ]

    for (const payload of invalidFragments) {
      const fetchMock = mock(async () => new Response(JSON.stringify(payload), { status: 200 }))
      const source = createProposalDictionarySource(indexUrl, groupUrls, fetchMock)
      await expect(source.loadGroup('group-1')).rejects.toThrow('Format invalide')
      expect(fetchMock).toHaveBeenCalledTimes(1)

      // Le cache d’échec est vidé : un appel suivant refait une requête.
      await expect(source.loadGroup('group-1')).rejects.toThrow('Format invalide')
      expect(fetchMock).toHaveBeenCalledTimes(2)
    }
  })
})
