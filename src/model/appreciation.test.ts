import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques'
import { construireBulletin } from './appreciation'
import { calculerClassementGlobalDomaines } from './classementDomaines'
import { calculerComparaison } from './comparateur'

describe('Bulletin de notes par candidat', () => {
  const cmp = calculerComparaison('median')

  it('reprend la note globale et le rang du classement, avec un paragraphe d’appréciation', () => {
    const classement = calculerClassementGlobalDomaines(cmp, 'fond')
    for (const cand of CANDIDATS) {
      const b = construireBulletin(cmp, cand.id, 'fond')
      const ligne = classement.lignes.find((l) => l.id === cand.id)!
      expect(b.noteSur100).toBeCloseTo(ligne.scoreExact, 9)
      expect(b.noteSur20).toBeCloseTo(ligne.scoreExact / 5, 9)
      expect(b.rang).toBe(ligne.rang)
      expect(b.appreciation.length).toBeGreaterThan(40)
    }
  })

  it('fournit les 10 domaines avec note sur 20, appréciation et listes bornées', () => {
    for (const mode of ['fond', 'forme'] as const) {
      const b = construireBulletin(cmp, 'melenchon', mode)
      expect(b.domaines.map((d) => d.id)).toEqual(CATEGORIES_PROGRAMMES.map((c) => c.id))
      for (const d of b.domaines) {
        expect(d.noteSur20).toBeGreaterThanOrEqual(0)
        expect(d.noteSur20).toBeLessThanOrEqual(20)
        expect(d.positifs.length).toBeLessThanOrEqual(4)
        expect(d.negatifs.length).toBeLessThanOrEqual(4)
        expect(d.appreciation).toContain(d.label)
      }
    }
  })

  it('moyenne des notes de domaine = note globale', () => {
    const b = construireBulletin(cmp, 'philippe', 'fond')
    const moyenne = b.domaines.reduce((a, d) => a + d.noteSur100, 0) / b.domaines.length
    expect(moyenne).toBeCloseTo(b.noteSur100, 9)
  })
})
