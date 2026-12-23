import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { SOURCES } from '../data/sources'
import { calculerComparaison } from './comparateur'
import { calculerComparatifCategorie, calculerEvaluationCategorie } from './evaluationProgrammes'

describe('Évaluation thématique et intégrité des catégories × axes × candidats', () => {
  it('découpe chaque rubrique en 2 à 4 dimensions (poids 100) qui partitionnent ses axes avec les choix de société', () => {
    for (const cat of CATEGORIES_PROGRAMMES) {
      expect(cat.axes.length).toBeGreaterThanOrEqual(5)
      expect(cat.axes.length).toBeLessThanOrEqual(20)
      expect(cat.dimensionsFond.length).toBeGreaterThanOrEqual(2)
      expect(cat.dimensionsFond.length).toBeLessThanOrEqual(4)
      expect(cat.dimensionsFond.reduce((s, d) => s + d.poids, 0)).toBe(100)

      const societe = cat.axesChoixDeSociete ?? []
      const rattaches = [...cat.dimensionsFond.flatMap((d) => d.axeIds), ...societe]
      expect([...rattaches].sort()).toEqual(cat.axes.map((a) => a.id).sort())

      for (const cand of CANDIDATS) {
        for (const m of PROGRAMMES_THEMATIQUES[cat.id].mesuresParCandidat[cand.id]) {
          if (societe.includes(m.axeId)) expect(m.impactsFond ?? []).toEqual([])
        }
      }
    }
  })

  it('documente chaque axe de chaque rubrique pour chaque candidat', () => {
    for (const cat of CATEGORIES_PROGRAMMES) {
      const idsAxes = cat.axes.map((a) => a.id)
      expect(new Set(idsAxes).size).toBe(cat.axes.length)

      const donnees = PROGRAMMES_THEMATIQUES[cat.id]
      expect(donnees.categorieId).toBe(cat.id)

      // Critères institutionnels : 4 pour Retraite (COR), 6 ou aucun pour les autres rubriques sectorielles.
      if (cat.id === 'retraite') expect(cat.criteresReferentiel).toHaveLength(4)
      else if (cat.estMacro) expect(cat.criteresReferentiel).toHaveLength(0)
      else expect([0, 6]).toContain(cat.criteresReferentiel.length)

      for (const cand of CANDIDATS) {
        const mesures = donnees.mesuresParCandidat[cand.id]
        expect(mesures.map((m) => m.axeId)).toEqual(idsAxes)

        for (const m of mesures) {
          expect(m.refs.length).toBeGreaterThanOrEqual(1)
          for (const refId of m.refs) {
            expect(SOURCES[refId]).toBeDefined()
          }
          if (m.niveauPrecision === 'non-precise') {
            expect(m.titre).toBe('Non précisé à ce stade')
            expect(m.natureAbsence).toBeDefined()
            expect(['non-publie', 'inaction-assumee']).toContain(m.natureAbsence!)
            expect(m.niveauChiffrage).toBe('non-chiffre')
            expect(m.vecteurJuridique).toBe('non-applicable')
            expect(m.capaciteExecution).toBe('non-applicable')
          } else {
            expect(m.vecteurJuridique).not.toBe('non-applicable')
            expect(m.capaciteExecution).not.toBe('non-applicable')
          }
        }

        if (cat.criteresReferentiel.length > 0) {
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
  })

  it('calcule deux évaluations complètes sur 100 (Impact sur le fond et Qualité formelle), notes de domaine des programmes réels entre 0 et 100', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const comparaison = calculerComparaison(sc)

      for (const cat of CATEGORIES_PROGRAMMES) {
        for (const cand of CANDIDATS) {
          const evalCat = calculerEvaluationCategorie(cat.id, cand.id, comparaison)

          // 1. Impact sur le fond (somme max = 100)
          const fond = evalCat.evaluationFond
          expect(fond.dimensions.map((d) => d.dimensionId)).toEqual(cat.dimensionsFond.map((d) => d.id))
          const sommeFond = fond.dimensions.reduce((acc, d) => acc + d.score, 0)
          const sommeMaxFond = fond.dimensions.reduce((acc, d) => acc + d.max, 0)
          expect(sommeMaxFond).toBe(100)
          expect(fond.sommeExacte).toBeCloseTo(sommeFond, 10)
          expect(fond.noteFinale).toBe(Math.round(sommeFond))
          expect(fond.noteFinale).toBeGreaterThan(0)
          expect(fond.noteFinale).toBeLessThan(100)
          expect(fond.sommeExacte).toBeGreaterThan(0)
          expect(fond.sommeExacte).toBeLessThan(100)

          // Les dimensions simulées suivent des échelles non bornées : elles peuvent être négatives.
          for (const d of fond.dimensions) {
            expect(Number.isFinite(d.score)).toBe(true)
            expect(d.score).toBeLessThanOrEqual(d.max)
            if (d.detailMacro === undefined) expect(d.score).toBeGreaterThanOrEqual(0)
          }

          // Rétrocompatibilité des champs principaux : pointent vers evaluationFond
          expect(evalCat.sommeExacte).toBeCloseTo(fond.sommeExacte, 10)
          expect(evalCat.noteFinale).toBe(fond.noteFinale)

          // 2. Qualité formelle (3 piliers : 40 + 30 + 30 = 100)
          const forme = evalCat.evaluationFormelle
          expect(forme.piliers).toHaveLength(3)
          const sommeForme = forme.piliers.reduce((acc, p) => acc + p.score, 0)
          const sommeMaxForme = forme.piliers.reduce((acc, p) => acc + p.max, 0)
          expect(sommeMaxForme).toBe(100)
          expect(forme.sommeExacte).toBeCloseTo(sommeForme, 10)
          expect(forme.noteFinale).toBe(Math.round(sommeForme))
          expect(forme.noteFinale).toBeGreaterThan(0)
          expect(forme.noteFinale).toBeLessThan(100)

          for (const p of forme.piliers) {
            expect(p.score).toBeGreaterThanOrEqual(0)
            expect(p.score).toBeLessThanOrEqual(p.max)
          }
        }
      }
    }
  })

  it('évalue la qualité formelle avec l’hypothèse « programme à 100 % » quel que soit le scénario actif, sans changer l’impact sur le fond', () => {
    const cmpMedian = calculerComparaison('median')
    const cmpRupture = calculerComparaison('rupture')
    const cmp100 = calculerComparaison('100')
    let fondDiffere = false

    for (const cat of CATEGORIES_PROGRAMMES) {
      for (const cand of CANDIDATS) {
        const evMed = calculerEvaluationCategorie(cat.id, cand.id, cmpMedian)
        const evRup = calculerEvaluationCategorie(cat.id, cand.id, cmpRupture)
        const ev100 = calculerEvaluationCategorie(cat.id, cand.id, cmp100)
        expect(evMed.evaluationFormelle.sommeExacte).toBe(ev100.evaluationFormelle.sommeExacte)
        expect(evRup.evaluationFormelle.sommeExacte).toBe(ev100.evaluationFormelle.sommeExacte)
        expect(evMed.evaluationFormelle.piliers.map((p) => p.score)).toEqual(
          ev100.evaluationFormelle.piliers.map((p) => p.score),
        )
        if (Math.abs(evMed.evaluationFond.sommeExacte - ev100.evaluationFond.sommeExacte) > 1e-9) {
          fondDiffere = true
        }
      }
    }
    expect(fondDiffere).toBe(true)

    const liste = calculerComparatifCategorie(
      'economie',
      ['glucksmann', 'lisnard', 'melenchon'],
      cmpMedian,
    )
    expect(liste.map((e) => e.candidatId)).toEqual(['glucksmann', 'lisnard', 'melenchon'])
  })
})
