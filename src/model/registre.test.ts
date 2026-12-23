import { describe, expect, it } from 'bun:test'
import type { DonneesCategorieProgramme, NiveauPrecision } from './programmesTypes'
import { AxeInconnuError, calculerCouverture, fichesDuCandidat } from './registre'

const fiche = (axeId: string, niveauPrecision: NiveauPrecision) => ({ axeId, niveauPrecision })

describe('calculerCouverture', () => {
  it.each([
    ['aucune fiche', [], {}, 0, 0, 0],
    ['fiche non précisée exclue même avec une mesure', [fiche('a', 'non-precise')], { a: 2 }, 0, 0, 0],
    ['fiche documentée sans mesure', [fiche('a', 'orientation')], {}, 1, 0, 0],
    ['compte nul', [fiche('a', 'orientation')], { a: 0 }, 1, 0, 0],
    ['toutes adossées', [fiche('a', 'mesure-concrete')], { a: 9 }, 1, 1, 100],
    [
      'arrondi à l’entier',
      [fiche('a', 'orientation'), fiche('b', 'chiffre-calendrier'), fiche('c', 'orientation')],
      { a: 1, b: 40 },
      3,
      2,
      67,
    ],
  ])('%s', (_, fiches, comptes, fichesDocumentees, fichesAdossees, taux) => {
    expect(calculerCouverture(fiches, comptes)).toEqual({ fichesDocumentees, fichesAdossees, taux })
  })
})

describe('fichesDuCandidat', () => {
  it('réunit les fiches du seul candidat demandé, tous domaines confondus', () => {
    const domaine = (axeId: string) =>
      ({ mesuresParCandidat: { lepen: [{ axeId }], polony: [{ axeId: 'autre' }] } }) as unknown as DonneesCategorieProgramme
    expect(fichesDuCandidat({ x: domaine('a'), y: domaine('b') }, 'lepen').map((f) => f.axeId)).toEqual(['a', 'b'])
  })
})

describe('AxeInconnuError', () => {
  it('nomme l’erreur et précise le domaine', () => {
    const erreur = new AxeInconnuError('z', 'sante')
    expect([erreur.name, erreur.message]).toEqual(['AxeInconnuError', 'Axe inconnu dans le domaine sante : z'])
  })
})
