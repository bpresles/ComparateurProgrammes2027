import { describe, expect, it, mock } from 'bun:test'
import { createProposalDictionaryLoader } from './httpProposalDictionary'

describe('httpProposalDictionary', () => {
  const sampleDictionary = {
    generatedAt: '2026-12-27T00:00:00.000Z',
    sources: { S1: { title: 'Source 1', url: 'https://exemple.fr' } },
    byDomain: { economie: [] },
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

  it('rejette un payload JSON invalide et invalide le cache', async () => {
    const fetchMock = mock(async () => new Response(JSON.stringify({ invalid: true }), { status: 200 }))
    const load = createProposalDictionaryLoader('/assets/proposalDictionary.json', fetchMock)

    await expect(load()).rejects.toThrow('Format invalide')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
