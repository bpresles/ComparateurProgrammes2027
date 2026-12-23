import { describe, expect, it } from 'bun:test'
import { nettoyerEmplacement, preparerExport, publierMesure, type MesureBrute } from './registreExport'

const brute: MesureBrute = {
  id: 'x-1',
  mesure: 'Mesure',
  citation: 'Citation',
  source: 'https://exemple.fr/a',
  date: '01/12/2026',
  page_ou_section: 'p.2 (ligne 14)',
}
const domaines = [
  { id: 'sante', axes: [{ id: 'san-1' }, { id: 'san-2' }] },
  { id: 'culture', axes: [{ id: 'cul-1' }] },
]

describe('nettoyerEmplacement', () => {
  it.each([
    ['Chapitre Écologie (ligne 148)', 'Chapitre Écologie'],
    ['Mer (lignes 10-12)', 'Mer'],
    ['Mer (l. 7)', 'Mer'],
    ['Actualités — outre-mer-edouard-philippe-reunit', 'Actualités'],
    ['Programme — santé', 'Programme — santé'],
    ['p.8, Sécurité, mesure 1', 'p.8, Sécurité, mesure 1'],
    ['', ''],
  ])('« %s » devient « %s »', (entree, attendu) => {
    expect(nettoyerEmplacement(entree)).toBe(attendu)
  })
})

describe('publierMesure', () => {
  it('ne publie que les champs affichables, sans identifiant ni fichier', () => {
    expect(publierMesure({ ...brute, fichier: 'corpus/x.txt' } as MesureBrute)).toEqual({
      mesure: 'Mesure',
      citation: 'Citation',
      source: 'https://exemple.fr/a',
      date: '01/12/2026',
      emplacement: 'p.2',
      autresSources: [],
    })
  })

  it('réunit les sources secondaires publiques, sans doublon ni source principale', () => {
    const publiee = publierMesure({
      ...brute,
      date: null,
      page_ou_section: null,
      autresSources: [{ source: 'https://exemple.fr/b' }, { source: brute.source }],
      aussiDans: [{ source: 'https://exemple.fr/b' }, { source: 'corpus/local.txt' }],
    })
    expect(publiee).toMatchObject({ date: '', emplacement: '', autresSources: ['https://exemple.fr/b'] })
  })

  it.each(['', 'corpus/x.txt', 'javascript:alert(1)'])('refuse la source « %s »', (source) => {
    expect(() => publierMesure({ ...brute, source })).toThrow('Mesure sans source publique : x-1')
  })
})

describe('preparerExport', () => {
  it('groupe par candidat, domaine et axe, compte et écarte', () => {
    const resultat = preparerExport({
      registres: { lepen: [brute, { ...brute, id: 'x-2' }, { ...brute, id: 'x-3' }] },
      affectation: { 'x-1': 'san-2', 'x-2': 'san-2', 'x-3': 'hors:trop vague' },
      domaines,
    })
    expect(resultat.ecartees).toBe(1)
    expect(resultat.index).toEqual({ lepen: { 'san-2': 2 } })
    expect(Object.keys(resultat.fichiers)).toEqual(['lepen/sante', 'lepen/culture'])
    expect(resultat.fichiers['lepen/sante']['san-2']).toEqual([publierMesure(brute), publierMesure(brute)])
    expect(resultat.fichiers['lepen/culture']).toEqual({})
  })

  it.each([
    ['non affectée', {}, 'Mesure sans axe connu : x-1 (non affectée)'],
    ['affectée à un axe inexistant', { 'x-1': 'san-9' }, 'Mesure sans axe connu : x-1 (san-9)'],
  ] as const)('refuse une mesure %s', (_, affectation, message) => {
    expect(() => preparerExport({ registres: { lepen: [brute] }, affectation, domaines })).toThrow(message)
  })
})
