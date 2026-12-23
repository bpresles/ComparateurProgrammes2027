import { describe, expect, it, mock } from 'bun:test'
import { AxeInconnuError, type MesureRecensee } from '../model/registre'
import type { CategorieProgrammeId } from '../model/programmesTypes'
import { CompterMesuresAxe, ConsulterMesuresAxe, MesurerCouverture } from './consulterRegistre'

const mesure: MesureRecensee = {
  mesure: 'M',
  citation: 'C',
  source: 'https://exemple.fr',
  date: '',
  emplacement: '',
  autresSources: [],
}

const registre = () => ({
  lireIndex: mock(async () => ({ lepen: { 'san-1': 3 } })),
  lireMesures: mock(async () => ({ 'san-1': [mesure] })),
})

const axesParCategorie = {
  sante: { axes: [{ id: 'san-1' }, { id: 'san-2' }] },
} as unknown as Record<CategorieProgrammeId, { axes: { id: string }[] }>

describe('ConsulterMesuresAxe', () => {
  it.each([
    ['san-1', [mesure]],
    ['san-2', []],
  ])('rend les mesures de l’axe %s', async (axeId, attendu) => {
    const port = registre()
    const cas = new ConsulterMesuresAxe({ registre: port, axesParCategorie })
    expect(await cas.execute({ candidatId: 'lepen', categorieId: 'sante', axeId })).toEqual(attendu)
    expect(port.lireMesures).toHaveBeenCalledTimes(1)
    expect(port.lireMesures).toHaveBeenCalledWith('lepen', 'sante')
  })

  it('refuse un axe hors du domaine avant toute lecture', async () => {
    const port = registre()
    const cas = new ConsulterMesuresAxe({ registre: port, axesParCategorie })
    await expect(cas.execute({ candidatId: 'lepen', categorieId: 'sante', axeId: 'eco-1' })).rejects.toThrow(AxeInconnuError)
    expect(port.lireMesures).not.toHaveBeenCalled()
  })
})

describe('CompterMesuresAxe', () => {
  it.each([
    ['lepen', 'san-1', 3],
    ['lepen', 'san-2', 0],
    ['polony', 'san-1', 0],
  ] as const)('%s / %s : %i', async (candidatId, axeId, attendu) => {
    const port = registre()
    expect(await new CompterMesuresAxe({ registre: port }).execute({ candidatId, axeId })).toBe(attendu)
    expect(port.lireIndex).toHaveBeenCalledTimes(1)
  })
})

describe('MesurerCouverture', () => {
  it.each([
    ['lepen', 1, 100],
    ['polony', 0, 0],
  ] as const)('calcule la couverture de %s', async (candidatId, fichesAdossees, taux) => {
    const port = registre()
    const fiches = mock(() => [{ axeId: 'san-1', niveauPrecision: 'orientation' as const }])
    const cas = new MesurerCouverture({ registre: port, fiches })
    expect(await cas.execute(candidatId)).toEqual({ fichesDocumentees: 1, fichesAdossees, taux })
    expect(port.lireIndex).toHaveBeenCalledTimes(1)
    expect(fiches).toHaveBeenCalledTimes(1)
    expect(fiches).toHaveBeenCalledWith(candidatId)
  })
})
