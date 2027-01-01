import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import { SOURCES } from '../../adapters/secondary/static/data/sources'
import { createTestModules } from '../../composition/testHelper'
import { computeMeasureRatios, substanceRealizationCoefficient } from './measureEvaluation'
import type { ThematicMeasure } from './types'
import type { AmountDispute } from '../shared/types'

const _t = createTestModules()
const { computeComparison } = _t
const {
  computeCategoryComparison,
  computeCategoryEvaluation,
  calculerEvaluationFormelleMesures: computeMeasuresFormalEvaluation,
  FORMAL_QUALITY_SCENARIO,
  SUBSTANCE_SCENARIO,
} = _t.programEvaluation
const { evaluerFondSurMesures: evaluateSubstanceOnMeasures } = _t.substanceEvaluation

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

          // 2. Qualité formelle et crédibilité (3 piliers : 35 + 35 + 30 = 100)
          const forme = evalCat.formalEvaluation
          expect(forme.pillars).toHaveLength(3)
          expect(forme.pillars.map((p) => p.max)).toEqual([35, 35, 30])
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

  it('évalue la qualité formelle et crédibilité en scénario Médian et l’Impact sur le fond en Rupture sans décote juridique ni capacitaire', () => {
    expect(FORMAL_QUALITY_SCENARIO).toBe('median')
    expect(SUBSTANCE_SCENARIO).toBe('rupture')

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

  it('applique les plafonds F2 sur les contestations d’audit, le garde-fou F3 et exclut euLegalRisk du Fond', () => {
    const disputeConteste: AmountDispute = {
      verdict: 'conteste',
      low: 1,
      central: 2,
      high: 4,
      confidence: 'basse',
      explanation: 'Fourchette incertaine.',
      refs: ['COUR_COMPTES'],
    }
    const disputeHorsBasse: AmountDispute = {
      ...disputeConteste,
      verdict: 'hors-fourchette',
      confidence: 'moyenne',
    }
    const disputeHorsHaute: AmountDispute = {
      ...disputeConteste,
      verdict: 'hors-fourchette',
      confidence: 'haute',
    }
    const disputes = new Map<string, AmountDispute>([
      ['m-conteste', disputeConteste],
      ['m-hors-moy', disputeHorsBasse],
      ['m-hors-haute', disputeHorsHaute],
    ])

    const makeMesure = (axisId: string, modelMeasures?: string[], euLegalRisk?: true): ThematicMeasure => ({
      axisId,
      title: 'Mesure test',
      summary: 'Résumé test.',
      precisionLevel: 'chiffre-calendrier',
      costingLevel: 'chiffre-finance',
      legalVector: 'loi-ordinaire-decret',
      executionCapacity: 'directe',
      refs: ['COUR_COMPTES'],
      modelMeasures,
      substanceImpacts: euLegalRisk
        ? [
            {
              dimensionId: 'eco-d2',
              amplitude: -1,
              horizon: 'moyen-terme',
              evidenceLevel: 'evaluation-institutionnelle',
              precedentIds: ['P-ECO-1'],
              justification: 'Risque contentieux européen.',
              euLegalRisk: true,
              refs: ['COUR_COMPTES'],
            },
          ]
        : [
            {
              dimensionId: 'eco-d2',
              amplitude: 1,
              horizon: 'moyen-terme',
              evidenceLevel: 'evaluation-institutionnelle',
              justification: 'Effet positif.',
              refs: ['COUR_COMPTES'],
            },
          ],
    })

    const ratios = computeMeasureRatios(
      [
        makeMesure('eco-1', ['m-conteste']),
        makeMesure('eco-2', ['m-hors-moy']),
        makeMesure('eco-3', ['m-hors-haute'], true),
      ],
      'median',
      disputes,
    )
    expect(ratios.costing).toBeCloseTo((0.5 + 0.15 + 0.0) / 3, 10)
    expect(ratios.disputedAxes).toBe(3)
    expect(ratios.outOfRangeAxes).toBe(2)
    // Axe 3 plafonné à j = 0.15 -> 0.6*0.15 + 0.4*1 = 0.49 ; axes 1 & 2 -> 1.0
    expect(ratios.feasibility).toBeCloseTo((1 + 1 + 0.49) / 3, 10)

    // Garde-fou petit échantillon F3 (< 3 axes documentés sur >= 3 axes)
    const nonPrecise = (axisId: string): ThematicMeasure => ({
      axisId,
      title: 'Non précisé à ce stade',
      summary: 'Non précisé.',
      precisionLevel: 'non-precise',
      absenceNature: 'non-publie',
      costingLevel: 'non-chiffre',
      legalVector: 'non-applicable',
      executionCapacity: 'non-applicable',
      refs: ['COUR_COMPTES'],
    })
    const ratiosPetit = computeMeasureRatios(
      [makeMesure('eco-1'), nonPrecise('eco-2'), nonPrecise('eco-3'), nonPrecise('eco-4')],
      'median',
    )
    expect(ratiosPetit.feasibility).toBeCloseTo(1 * (1 / 3), 10)

    // Symétrie stricte +/- sur le fond et exclusion complète de euLegalRisk
    const mUe: ThematicMeasure = {
      ...makeMesure('eco-1', undefined, true),
      legalVector: 'accord-ue-ou-traite',
      executionCapacity: 'contrainte-majeure',
    }
    expect(substanceRealizationCoefficient(mUe, 1, 'median')).toBe(1)
    expect(substanceRealizationCoefficient(mUe, -1, 'median')).toBe(1)
    expect(substanceRealizationCoefficient(mUe, -1, 'median', true)).toBe(0)
    expect(substanceRealizationCoefficient(mUe, -1, 'rupture', true)).toBe(0)

    const catEco = PROGRAM_CATEGORIES.find((c) => c.id === 'economie')!
    const mesuresFond = catEco.axes.map((a, i) =>
      i === 0 ? makeMesure(a.id, undefined, true) : nonPrecise(a.id),
    )
    const fondEu = evaluateSubstanceOnMeasures('economie', mesuresFond, 'rupture')
    const d2 = fondEu.dimensions.find((d) => d.dimensionId === 'eco-d2')!
    expect(d2.appliedImpacts).toHaveLength(0)
    expect(fondEu.usedPrecedents).toEqual([])

    const form = computeMeasuresFormalEvaluation([makeMesure('eco-1', ['m-hors-moy'])], 'median', disputes)
    expect(form.formalEvaluation.pillars[1]!.description).toContain('hors fourchette d’audit')

    // Axe citant à la fois une contestation et un hors-fourchette : le plafond le plus sévère (0.15) s'applique
    // sans double comptage sur disputedAxes / outOfRangeAxes
    const ratiosCombines = computeMeasureRatios(
      [makeMesure('eco-1', ['m-conteste', 'm-hors-moy'])],
      'median',
      disputes,
    )
    expect(ratiosCombines.costing).toBeCloseTo(0.15, 10)
    expect(ratiosCombines.disputedAxes).toBe(1)
    expect(ratiosCombines.outOfRangeAxes).toBe(1)
    const formCombinee = computeMeasuresFormalEvaluation(
      [makeMesure('eco-1', ['m-conteste', 'm-hors-moy'])],
      'median',
      disputes,
    )
    expect(formCombinee.formalEvaluation.pillars[1]!.description).toContain('1 axe hors fourchette d’audit')
    expect(formCombinee.formalEvaluation.pillars[1]!.description).not.toContain('axe contesté')

    // Axe 'sans-objet' citant un modelMeasure ne compte pas dans F2 ni dans disputedAxes / outOfRangeAxes
    const sansObjet: ThematicMeasure = {
      ...makeMesure('eco-1', ['m-hors-haute']),
      costingLevel: 'sans-objet',
    }
    const ratiosSansObjet = computeMeasureRatios([sansObjet], 'median', disputes)
    expect(ratiosSansObjet.costing).toBe(0)
    expect(ratiosSansObjet.costedAxes).toBe(0)
    expect(ratiosSansObjet.disputedAxes).toBe(0)
    expect(ratiosSansObjet.outOfRangeAxes).toBe(0)
  })
})
