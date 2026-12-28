import { describe, expect, it, mock } from 'bun:test'
import { UnknownAxisError, type RecordedMeasure } from '../../../domain/registry/registry'
import type { ProgramCategoryId } from '../../../domain/programs/types'
import {
  CountAxisMeasures,
  MeasureCoverage,
  QueryAxisMeasures,
  UnknownCategoryError,
} from './queryRegistry'

const mesure: RecordedMeasure = {
  measure: 'M',
  quote: 'C',
  source: 'https://exemple.fr',
  date: '',
  location: '',
  otherSources: [],
}

const registre = () => ({
  readIndex: mock(async () => ({ lepen: { 'san-1': 3 } })),
  readMeasures: mock(async () => ({ 'san-1': [mesure] })),
})

const axesParCategorie = {
  sante: { axes: [{ id: 'san-1' }, { id: 'san-2' }] },
} as unknown as Record<ProgramCategoryId, { axes: { id: string }[] }>

describe('ConsulterMesuresAxe', () => {
  it.each([
    ['san-1', [mesure]],
    ['san-2', []],
  ])('rend les mesures de l’axe %s', async (axeId, attendu) => {
    const port = registre()
    const cas = new QueryAxisMeasures({ registry: port, axesByCategory: axesParCategorie })
    expect(await cas.execute({ candidateId: 'lepen', categoryId: 'sante', axisId: axeId })).toEqual(attendu)
    expect(port.readMeasures).toHaveBeenCalledTimes(1)
    expect(port.readMeasures).toHaveBeenCalledWith('lepen', 'sante')
  })

  it('refuse un axe hors du domaine avant toute lecture', async () => {
    const port = registre()
    const cas = new QueryAxisMeasures({ registry: port, axesByCategory: axesParCategorie })
    await expect(cas.execute({ candidateId: 'lepen', categoryId: 'sante', axisId: 'eco-1' })).rejects.toThrow(UnknownAxisError)
    expect(port.readMeasures).not.toHaveBeenCalled()
  })

  it('refuse explicitement une catégorie absente du catalogue avant toute lecture', async () => {
    const port = registre()
    const cas = new QueryAxisMeasures({ registry: port, axesByCategory: axesParCategorie })
    await expect(
      cas.execute({
        candidateId: 'lepen',
        categoryId: 'culture' as ProgramCategoryId,
        axisId: 'san-1',
      }),
    ).rejects.toThrow(UnknownCategoryError)
    expect(port.readMeasures).not.toHaveBeenCalled()
  })
})

describe('CompterMesuresAxe', () => {
  it.each([
    ['lepen', 'san-1', 3],
    ['lepen', 'san-2', 0],
    ['polony', 'san-1', 0],
  ] as const)('%s / %s : %i', async (candidatId, axeId, attendu) => {
    const port = registre()
    expect(await new CountAxisMeasures({ registry: port }).execute({ candidateId: candidatId, axisId: axeId })).toBe(attendu)
    expect(port.readIndex).toHaveBeenCalledTimes(1)
  })
})

describe('MesurerCouverture', () => {
  it.each([
    ['lepen', 1, 100],
    ['polony', 0, 0],
  ] as const)('calcule la couverture de %s', async (candidatId, fichesAdossees, taux) => {
    const port = registre()
    const fiches = mock(() => [{ axisId: 'san-1', precisionLevel: 'orientation' as const }])
    const cas = new MeasureCoverage({ registry: port, entries: fiches })
    expect(await cas.execute(candidatId)).toEqual({ documentedEntries: 1, backedEntries: fichesAdossees, rate: taux })
    expect(port.readIndex).toHaveBeenCalledTimes(1)
    expect(fiches).toHaveBeenCalledTimes(1)
    expect(fiches).toHaveBeenCalledWith(candidatId)
  })
})
