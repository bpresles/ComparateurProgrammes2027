import { describe, expect, it, mock } from 'bun:test'
import { splitProposalDictionary } from '../../../domain/ingestion/proposalDictionary'
import { createProposalDictionarySource } from '../http/httpProposalDictionary'
import {
  createSocietyChoicesModule,
  type SocietyChoiceProposal,
} from '../../../domain/myCandidate/societyChoices'
import { PROPOSAL_DICTIONARY } from './data/proposalDictionary'
import { PROGRAM_CATEGORIES } from './data/thematicPrograms/categories'
import {
  createProposalRepositoryFromDictionary,
  createProposalRepositoryFromIndex,
} from './proposalRepositoryFactory'
import { DEFAULT_DRAW_SEED } from './data/societyChoices'

const { index, fragments } = splitProposalDictionary(PROPOSAL_DICTIONARY)
const fragmentsByGroup = new Map(fragments.map((fragment) => [fragment.group, fragment]))
const allDomains = PROGRAM_CATEGORIES.map((category) => category.id)
const entriesOfDomain = (dictionary: typeof PROPOSAL_DICTIONARY, domain: (typeof allDomains)[number]) =>
  Object.values(dictionary.byDomain[domain]).flat()

describe('proposalRepositoryFactory — index + fragments', () => {
  it('ne charge un fragment qu’à la demande et notifie une seule fois par groupe', async () => {
    const loader = mock(async (groupId: string) => fragmentsByGroup.get(groupId)!)
    const repository = createProposalRepositoryFromIndex(index, loader)
    const changes = mock(() => {})
    const unsubscribe = repository.subscribeDetails(changes)

    const firstDomain = allDomains[0]!
    const groupOfFirst = index.groups[firstDomain]
    expect(groupOfFirst).toBe('group-1')

    const before = repository.getDictionary()
    expect(entriesOfDomain(before, firstDomain)[0]!.explanation).toBe('')

    await Promise.all([
      repository.loadDomainDetails(firstDomain),
      repository.loadDomainDetails(firstDomain),
    ])
    expect(loader).toHaveBeenCalledTimes(1)
    expect(loader).toHaveBeenCalledWith(groupOfFirst)
    expect(changes).toHaveBeenCalledTimes(1)
    expect(entriesOfDomain(repository.getDictionary(), firstDomain)[0]!.explanation).not.toBe('')

    await repository.loadDomainDetails(firstDomain)
    expect(loader).toHaveBeenCalledTimes(1)
    expect(changes).toHaveBeenCalledTimes(1)

    unsubscribe()
    await repository.loadDomainDetails(allDomains[3]!)
    expect(loader).toHaveBeenCalledTimes(2)
    expect(changes).toHaveBeenCalledTimes(1)
  })

  it('charge tous les fragments une seule fois et restitue exactement le dictionnaire complet', async () => {
    const loader = mock(async (groupId: string) => fragmentsByGroup.get(groupId)!)
    const repository = createProposalRepositoryFromIndex(index, loader)

    await repository.loadAllDomainDetails()
    expect(loader).toHaveBeenCalledTimes(new Set(Object.values(index.groups)).size)
    expect(repository.getDictionary()).toEqual(PROPOSAL_DICTIONARY)

    await repository.loadAllDomainDetails()
    expect(loader).toHaveBeenCalledTimes(new Set(Object.values(index.groups)).size)
  })

  it('produit des tirages strictement identiques au dictionnaire complet', async () => {
    const repository = createProposalRepositoryFromIndex(index, async (groupId) => {
      return fragmentsByGroup.get(groupId)!
    })
    await repository.loadAllDomainDetails()

    const fromFull = createSocietyChoicesModule({
      config: createProposalRepositoryFromDictionary(PROPOSAL_DICTIONARY).getSocietyChoicesConfig(),
      dictionary: PROPOSAL_DICTIONARY,
      domains: allDomains,
    })
    const fromIndex = createSocietyChoicesModule({
      config: repository.getSocietyChoicesConfig(),
      dictionary: repository.getDictionary(),
      domains: allDomains,
    })

    for (const seed of [DEFAULT_DRAW_SEED, DEFAULT_DRAW_SEED + 7919, 1, 42]) {
      const fullDraw = fromFull.generateSocietyDraw(seed)
      const indexDraw = fromIndex.generateSocietyDraw(seed)
      expect(indexDraw).toEqual(fullDraw)
      const ids = (proposals: readonly SocietyChoiceProposal[]) => proposals.map((p) => p.id)
      expect(ids(indexDraw.proposals)).toEqual(ids(fullDraw.proposals))
    }
  })

  it('rejette un fragment désynchronisé sans corrompre l’état et permet de réessayer', async () => {
    let calls = 0
    const loader = mock(async (groupId: string) => {
      calls += 1
      if (calls === 1) {
        return {
          ...fragmentsByGroup.get(groupId)!,
          domains: {
            ...fragmentsByGroup.get(groupId)!.domains,
            [allDomains[0]!]: {
              glucksmann: [
                {
                  id: 'id-inattendu',
                  explanation: 'x',
                  originalMeasure: 'y',
                },
              ],
            },
          },
        } as (typeof fragments)[number]
      }
      return fragmentsByGroup.get(groupId)!
    })
    const repository = createProposalRepositoryFromIndex(index, loader)

    await expect(repository.loadDomainDetails(allDomains[0]!)).rejects.toThrow('désynchronisé')
    expect(loader).toHaveBeenCalledTimes(1)
    expect(entriesOfDomain(repository.getDictionary(), allDomains[0]!)[0]!.explanation).toBe('')

    await repository.loadDomainDetails(allDomains[0]!)
    expect(loader).toHaveBeenCalledTimes(2)
    expect(entriesOfDomain(repository.getDictionary(), allDomains[0]!)[0]!.explanation).not.toBe('')
  })

  it('charge l’index puis chaque fragment exactement une fois sur le parcours complet des 18 domaines', async () => {
    const fetched: string[] = []
    const groupUrls = Object.fromEntries(
      fragments.map((fragment) => [fragment.group, `/assets/${fragment.group}.json`]),
    )
    const payloads = new Map<string, string>([
      ['/index.json', JSON.stringify(index)],
      ...fragments.map((fragment): [string, string] => [
        `/assets/${fragment.group}.json`,
        JSON.stringify(fragment),
      ]),
    ])
    const source = createProposalDictionarySource(
      '/index.json',
      groupUrls,
      async (url) => {
        fetched.push(url)
        return new Response(payloads.get(url)!, { status: 200 })
      },
    )

    const loadedIndex = await source.loadIndex()
    expect(fetched).toEqual(['/index.json'])
    const repository = createProposalRepositoryFromIndex(loadedIndex, (groupId) =>
      source.loadGroup(groupId),
    )

    for (const domain of [...allDomains].reverse()) {
      await repository.loadDomainDetails(domain)
    }

    expect(fetched).toHaveLength(1 + fragments.length)
    expect(new Set(fetched).size).toBe(fetched.length)
    expect(repository.getDictionary()).toEqual(PROPOSAL_DICTIONARY)
  })

  it('expose un dépôt statique sans chargement de fragment', async () => {
    const repository = createProposalRepositoryFromDictionary(PROPOSAL_DICTIONARY)
    expect(repository.getDictionary()).toBe(PROPOSAL_DICTIONARY)
    await expect(repository.loadDomainDetails('economie')).resolves.toBeUndefined()
    await expect(repository.loadAllDomainDetails()).resolves.toBeUndefined()
    const unsubscribe = repository.subscribeDetails(() => {})
    expect(() => unsubscribe()).not.toThrow()
  })
})
