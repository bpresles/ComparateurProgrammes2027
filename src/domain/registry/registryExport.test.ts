import { describe, expect, it } from 'bun:test'
import { cleanLocation, prepareExport, publishMeasure, type RawMeasure } from './registryExport'

const raw: RawMeasure = {
  id: 'x-1',
  mesure: 'Mesure',
  citation: 'Citation',
  source: 'https://exemple.fr/a',
  date: '01/12/2026',
  page_ou_section: 'p.2 (ligne 14)',
}
const domains = [
  { id: 'sante', axes: [{ id: 'san-1' }, { id: 'san-2' }] },
  { id: 'culture', axes: [{ id: 'cul-1' }] },
]

describe('cleanLocation', () => {
  it.each([
    ['Chapitre Écologie (ligne 148)', 'Chapitre Écologie'],
    ['Mer (lignes 10-12)', 'Mer'],
    ['Mer (l. 7)', 'Mer'],
    ['Actualités — outre-mer-edouard-philippe-reunit', 'Actualités'],
    ['Programme — santé', 'Programme — santé'],
    ['p.8, Sécurité, mesure 1', 'p.8, Sécurité, mesure 1'],
    ['', ''],
  ])('« %s » devient « %s »', (input, expected) => {
    expect(cleanLocation(input)).toBe(expected)
  })
})

describe('publishMeasure', () => {
  it('ne publie que les champs affichables, sans identifiant ni fichier', () => {
    expect(publishMeasure({ ...raw, fichier: 'corpus/x.txt' } as RawMeasure)).toEqual({
      mesure: 'Mesure',
      citation: 'Citation',
      source: 'https://exemple.fr/a',
      date: '01/12/2026',
      emplacement: 'p.2',
      autresSources: [],
    })
  })

  it('réunit les sources secondaires publiques, sans doublon ni source principale', () => {
    const published = publishMeasure({
      ...raw,
      date: null,
      page_ou_section: null,
      autresSources: [{ source: 'https://exemple.fr/b' }, { source: raw.source }],
      aussiDans: [{ source: 'https://exemple.fr/b' }, { source: 'corpus/local.txt' }],
    })
    expect(published).toMatchObject({ date: '', emplacement: '', autresSources: ['https://exemple.fr/b'] })
  })

  it.each(['', 'corpus/x.txt', 'javascript:alert(1)'])('refuse la source « %s »', (source) => {
    expect(() => publishMeasure({ ...raw, source })).toThrow('Mesure sans source publique : x-1')
  })
})

describe('prepareExport', () => {
  it('groupe par candidat, domaine et axe, compte et écarte', () => {
    const result = prepareExport({
      registries: { lepen: [raw, { ...raw, id: 'x-2' }, { ...raw, id: 'x-3' }] },
      assignment: { 'x-1': 'san-2', 'x-2': 'san-2', 'x-3': 'hors:trop vague' },
      domains,
    })
    expect(result.excluded).toBe(1)
    expect(result.index).toEqual({ lepen: { 'san-2': 2 } })
    expect(Object.keys(result.files)).toEqual(['lepen/sante', 'lepen/culture'])
    expect(result.files['lepen/sante']!['san-2']).toEqual([publishMeasure(raw), publishMeasure(raw)])
    expect(result.files['lepen/culture']).toEqual({})
  })

  it.each([
    ['non affectée', {}, 'Mesure sans axe connu : x-1 (non affectée)'],
    ['affectée à un axe inexistant', { 'x-1': 'san-9' }, 'Mesure sans axe connu : x-1 (san-9)'],
  ] as const)('refuse une mesure %s', (_, assignment, message) => {
    expect(() => prepareExport({ registries: { lepen: [raw] }, assignment, domains })).toThrow(message)
  })
})
