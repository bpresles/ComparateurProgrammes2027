import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { SOURCES } from '../data/sources'
import { calculerComparaison } from './comparateur'
import { calculerComparatifCategorie, calculerEvaluationCategorie } from './evaluationProgrammes'

describe('Évaluation thématique et intégrité des 10 catégories × 15 axes × 6 candidats', () => {
  it('contient exactement 10 catégories, 15 axes par catégorie et 6 candidats (900 entrées valides)', () => {
    expect(CATEGORIES_PROGRAMMES).toHaveLength(10)

    let totalMesures = 0
    for (const cat of CATEGORIES_PROGRAMMES) {
      expect(cat.axes).toHaveLength(15)
      const idsAxes = cat.axes.map((a) => a.id)
      expect(new Set(idsAxes).size).toBe(15)

      const donnees = PROGRAMMES_THEMATIQUES[cat.id]
      expect(donnees.categorieId).toBe(cat.id)

      if (cat.estMacro) {
        if (cat.id === 'retraite') {
          expect(cat.criteresReferentiel).toHaveLength(4)
        } else {
          expect(cat.criteresReferentiel).toHaveLength(0)
        }
      } else {
        expect(cat.criteresReferentiel).toHaveLength(6)
      }

      for (const cand of CANDIDATS) {
        const mesures = donnees.mesuresParCandidat[cand.id]
        expect(mesures).toHaveLength(15)
        expect(mesures.map((m) => m.axeId)).toEqual(idsAxes)

        for (const m of mesures) {
          totalMesures += 1
          expect(m.refs.length).toBeGreaterThanOrEqual(1)
          for (const refId of m.refs) {
            expect(SOURCES[refId]).toBeDefined()
          }
          if (m.niveauPrecision === 'non-precise') {
            expect(m.titre).toBe('Non précisé à ce stade')
            expect(m.niveauChiffrage).toBe('non-chiffre')
            expect(m.vecteurJuridique).toBe('non-applicable')
            expect(m.capaciteExecution).toBe('non-applicable')
          } else {
            expect(m.vecteurJuridique).not.toBe('non-applicable')
            expect(m.capaciteExecution).not.toBe('non-applicable')
          }
        }

        if (!cat.estMacro || cat.id === 'retraite') {
          const evalRef = donnees.referentielParCandidat?.[cand.id]
          expect(evalRef).toBeDefined()
          expect(evalRef!.criteres.map((c) => c.critereId)).toEqual(
            cat.criteresReferentiel.map((c) => c.id),
          )
          for (const c of evalRef!.criteres) {
            expect([0, 0.25, 0.5, 0.75, 1]).toContain(c.score)
            expect(c.justification.length).toBeGreaterThan(10)
            if (c.refs) {
              for (const r of c.refs) {
                expect(SOURCES[r]).toBeDefined()
              }
            }
          }
        }
      }
    }

    expect(totalMesures).toBe(900)
  })

  it('calcule une note finale exactement égale à la somme arithmétique des 4 piliers, sans plafond artificiel, et comprise strictement entre 0 et 100', () => {
    for (const sc of ['median', '100'] as const) {
      const comparaison = calculerComparaison(sc)

      for (const cat of CATEGORIES_PROGRAMMES) {
        for (const cand of CANDIDATS) {
          const evalCat = calculerEvaluationCategorie(cat.id, cand.id, comparaison)
          expect(evalCat.piliers).toHaveLength(4)

          const somme = evalCat.piliers.reduce((acc, p) => acc + p.score, 0)
          const sommeMax = evalCat.piliers.reduce((acc, p) => acc + p.max, 0)
          expect(sommeMax).toBe(100)
          expect(evalCat.sommeExacte).toBeCloseTo(somme, 10)
          expect(evalCat.noteFinale).toBe(Math.round(somme))

          // Vérification empirique naturelle : aucun programme n'atteint 0/100 ni 100/100
          expect(evalCat.noteFinale).toBeGreaterThan(0)
          expect(evalCat.noteFinale).toBeLessThan(100)
          expect(evalCat.sommeExacte).toBeGreaterThan(0)
          expect(evalCat.sommeExacte).toBeLessThan(100)

          for (const p of evalCat.piliers) {
            expect(p.score).toBeGreaterThanOrEqual(0)
            expect(p.score).toBeLessThanOrEqual(p.max)
            if (p.criteres) {
              const sCrit = p.criteres.reduce((acc, c) => acc + c.score, 0)
              expect(sCrit).toBeCloseTo(p.score, 8)
            }
          }
        }
      }
    }
  })

  it('répercute le basculement de scénario médian / 100 % sur la faisabilité et les catégories macroéconomiques', () => {
    const cmpMedian = calculerComparaison('median')
    const cmp100 = calculerComparaison('100')

    // En scénario 100 %, la faisabilité (Pilier D) est >= au scénario médian dès qu'il existe des contraintes UE/constitutionnelles/RH
    for (const cat of CATEGORIES_PROGRAMMES) {
      for (const cand of CANDIDATS) {
        const evMed = calculerEvaluationCategorie(cat.id, cand.id, cmpMedian)
        const ev100 = calculerEvaluationCategorie(cat.id, cand.id, cmp100)
        expect(ev100.piliers[3].score).toBeGreaterThanOrEqual(evMed.piliers[3].score - 1e-9)
      }
    }

    // Cohérence macro : calculerComparatifCategorie retourne les évaluations dans l'ordre demandé
    const liste = calculerComparatifCategorie(
      'economie',
      ['glucksmann', 'lisnard', 'melenchon'],
      cmpMedian,
    )
    expect(liste.map((e) => e.candidatId)).toEqual(['glucksmann', 'lisnard', 'melenchon'])
  })
})
