import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import { SOURCES } from '../../adapters/secondary/static/data/sources'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison: computeComparison } = _t
const { computeCategoryComparison: computeCategoryComparison, computeCategoryEvaluation: computeCategoryEvaluation } = _t.programEvaluation

describe('Évaluation thématique et intégrité des catégories × axes × candidats', () => {
  it('découpe chaque rubrique en 2 à 4 dimensions (poids 100) qui partitionnent ses axes avec les choix de société', () => {
    for (const cat of PROGRAM_CATEGORIES) {
      expect(cat.axes.length).toBeGreaterThanOrEqual(5)
      expect(cat.axes.length).toBeLessThanOrEqual(20)
      expect(cat.substanceDimensions.length).toBeGreaterThanOrEqual(2)
      expect(cat.substanceDimensions.length).toBeLessThanOrEqual(4)
      expect(cat.substanceDimensions.reduce((s, d) => s + d.weight, 0)).toBe(100)

      const societe = cat.societyChoiceAxes ?? []
      const rattaches = [...cat.substanceDimensions.flatMap((d) => d.axisIds), ...societe]
      expect([...rattaches].sort()).toEqual(cat.axes.map((a) => a.id).sort())

      for (const cand of CANDIDATES) {
        for (const m of THEMATIC_PROGRAMS[cat.id].measuresByCandidate[cand.id]) {
          if (societe.includes(m.axisId)) expect(m.substanceImpacts ?? []).toEqual([])
        }
      }
    }
  })

  it('documente chaque axe de chaque rubrique pour chaque candidat', () => {
    for (const cat of PROGRAM_CATEGORIES) {
      const idsAxes = cat.axes.map((a) => a.id)
      expect(new Set(idsAxes).size).toBe(cat.axes.length)

      const donnees = THEMATIC_PROGRAMS[cat.id]
      expect(donnees.categoryId).toBe(cat.id)

      // Critères institutionnels : 4 pour Retraite (COR), 6 ou aucun pour les autres rubriques sectorielles.
      if (cat.id === 'retraite') expect(cat.frameworkCriteria).toHaveLength(4)
      else if (cat.isMacro) expect(cat.frameworkCriteria).toHaveLength(0)
      else expect([0, 6]).toContain(cat.frameworkCriteria.length)

      for (const cand of CANDIDATES) {
        const mesures = donnees.measuresByCandidate[cand.id]
        expect(mesures.map((m) => m.axisId)).toEqual(idsAxes)

        for (const m of mesures) {
          expect(m.refs.length).toBeGreaterThanOrEqual(1)
          for (const refId of m.refs) {
            expect(SOURCES[refId]).toBeDefined()
          }
          if (m.precisionLevel === 'non-precise') {
            expect(m.title).toBe('Non précisé à ce stade')
            expect(m.absenceNature).toBeDefined()
            expect(['non-publie', 'inaction-assumee']).toContain(m.absenceNature!)
            expect(m.costingLevel).toBe('non-chiffre')
            expect(m.legalVector).toBe('non-applicable')
            expect(m.executionCapacity).toBe('non-applicable')
          } else {
            expect(m.legalVector).not.toBe('non-applicable')
            expect(m.executionCapacity).not.toBe('non-applicable')
          }
        }

        if (cat.frameworkCriteria.length > 0) {
          const evalRef = donnees.frameworkByCandidate?.[cand.id]
          expect(evalRef).toBeDefined()
          expect(evalRef!.criteria.map((c) => c.criterionId)).toEqual(
            cat.frameworkCriteria.map((c) => c.id),
          )
          for (const c of evalRef!.criteria) {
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
      const comparaison = computeComparison(sc)

      for (const cat of PROGRAM_CATEGORIES) {
        for (const cand of CANDIDATES) {
          const evalCat = computeCategoryEvaluation(cat.id, cand.id, comparaison)

          // 1. Impact sur le fond (somme max = 100)
          const fond = evalCat.substanceEvaluation
          expect(fond.dimensions.map((d) => d.dimensionId)).toEqual(cat.substanceDimensions.map((d) => d.id))
          const sommeFond = fond.dimensions.reduce((acc, d) => acc + d.score, 0)
          const sommeMaxFond = fond.dimensions.reduce((acc, d) => acc + d.max, 0)
          expect(sommeMaxFond).toBe(100)
          expect(fond.exactSum).toBeCloseTo(sommeFond, 10)
          expect(fond.finalScore).toBe(Math.round(sommeFond))
          expect(fond.finalScore).toBeGreaterThan(0)
          expect(fond.finalScore).toBeLessThan(100)
          expect(fond.exactSum).toBeGreaterThan(0)
          expect(fond.exactSum).toBeLessThan(100)

          // Les dimensions simulées suivent des échelles non bornées : elles peuvent être négatives.
          for (const d of fond.dimensions) {
            expect(Number.isFinite(d.score)).toBe(true)
            expect(d.score).toBeLessThanOrEqual(d.max)
            if (d.macroDetail === undefined) expect(d.score).toBeGreaterThanOrEqual(0)
          }

          // Rétrocompatibilité des champs principaux : pointent vers evaluationFond
          expect(evalCat.exactSum).toBeCloseTo(fond.exactSum, 10)
          expect(evalCat.finalScore).toBe(fond.finalScore)

          // 2. Qualité formelle (3 piliers : 40 + 30 + 30 = 100)
          const forme = evalCat.formalEvaluation
          expect(forme.pillars).toHaveLength(3)
          const sommeForme = forme.pillars.reduce((acc, p) => acc + p.score, 0)
          const sommeMaxForme = forme.pillars.reduce((acc, p) => acc + p.max, 0)
          expect(sommeMaxForme).toBe(100)
          expect(forme.exactSum).toBeCloseTo(sommeForme, 10)
          expect(forme.finalScore).toBe(Math.round(sommeForme))
          expect(forme.finalScore).toBeGreaterThan(0)
          expect(forme.finalScore).toBeLessThan(100)

          for (const p of forme.pillars) {
            expect(p.score).toBeGreaterThanOrEqual(0)
            expect(p.score).toBeLessThanOrEqual(p.max)
          }
        }
      }
    }
  })

  it('évalue la qualité formelle avec l’hypothèse « programme à 100 % » quel que soit le scénario actif, sans changer l’impact sur le fond', () => {
    const cmpMedian = computeComparison('median')
    const cmpRupture = computeComparison('rupture')
    const cmp100 = computeComparison('100')
    let fondDiffere = false

    for (const cat of PROGRAM_CATEGORIES) {
      for (const cand of CANDIDATES) {
        const evMed = computeCategoryEvaluation(cat.id, cand.id, cmpMedian)
        const evRup = computeCategoryEvaluation(cat.id, cand.id, cmpRupture)
        const ev100 = computeCategoryEvaluation(cat.id, cand.id, cmp100)
        expect(evMed.formalEvaluation.exactSum).toBe(ev100.formalEvaluation.exactSum)
        expect(evRup.formalEvaluation.exactSum).toBe(ev100.formalEvaluation.exactSum)
        expect(evMed.formalEvaluation.pillars.map((p) => p.score)).toEqual(
          ev100.formalEvaluation.pillars.map((p) => p.score),
        )
        if (Math.abs(evMed.substanceEvaluation.exactSum - ev100.substanceEvaluation.exactSum) > 1e-9) {
          fondDiffere = true
        }
      }
    }
    expect(fondDiffere).toBe(true)

    const list = computeCategoryComparison(
      'economie',
      ['glucksmann', 'lisnard', 'melenchon'],
      cmpMedian,
    )
    expect(list.map((e) => e.candidateId)).toEqual(['glucksmann', 'lisnard', 'melenchon'])
  })
})
