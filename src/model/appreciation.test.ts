import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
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
        expect(d.positifs.length).toBeLessThanOrEqual(6)
        expect(d.negatifs.length).toBeLessThanOrEqual(6)
        expect(d.appreciation.length).toBeGreaterThan(0)
        expect(d.appreciation).not.toContain(`${d.label} —`)
      }
    }
  })

  it('moyenne des notes de domaine = note globale', () => {
    const b = construireBulletin(cmp, 'philippe', 'fond')
    const moyenne = b.domaines.reduce((a, d) => a + d.noteSur100, 0) / b.domaines.length
    expect(moyenne).toBeCloseTo(b.noteSur100, 9)
  })

  it('Mélenchon : l’exit tax atténue l’érosion d’assiette (point négatif) et apparaît en point positif', () => {
    const eco = construireBulletin(cmp, 'melenchon', 'fond').domaines.find((d) => d.id === 'economie')!
    const isf = eco.negatifs.find((p) => p.titre.startsWith('ISF climatique'))
    expect(isf?.detail).toContain('Atténué par')
    expect(isf?.detail).toContain('exit tax')
    expect(eco.positifs.some((p) => p.titre.includes('Exit tax'))).toBe(true)
  })

  it('« attenuePar » n’est renseigné que sur des impacts négatifs, avec un texte non vide', () => {
    let nb = 0
    for (const donnees of Object.values(PROGRAMMES_THEMATIQUES)) {
      for (const mesures of Object.values(donnees.mesuresParCandidat)) {
        for (const m of mesures) {
          for (const imp of m.impactsFond ?? []) {
            if (imp.attenuePar === undefined) continue
            nb += 1
            expect(imp.amplitude).toBeLessThan(0)
            expect(imp.attenuePar.trim().length).toBeGreaterThan(15)
          }
        }
      }
    }
    expect(nb).toBeGreaterThan(0)
  })

  it('n’affiche aucune référence d’axe dans les textes du bulletin', () => {
    const RE = /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san)-\d{1,2}\b/
    for (const cand of CANDIDATS) {
      for (const mode of ['fond', 'forme'] as const) {
        const b = construireBulletin(cmp, cand.id, mode)
        expect(b.appreciation).not.toMatch(RE)
        for (const d of b.domaines) {
          expect(d.appreciation).not.toMatch(RE)
          for (const pt of [...d.positifs, ...d.negatifs]) {
            expect(pt.titre).not.toMatch(RE)
            expect(pt.detail ?? '').not.toMatch(RE)
          }
        }
      }
    }
  })
})
