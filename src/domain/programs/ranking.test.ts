import { describe, expect, it } from 'bun:test'
import { PROGRAM_CATEGORIES } from '../../adapters/secondary/static/data/thematicPrograms'
import {
  computeSubScores,
  RANKING_CRITERIA,
  RANKING_HORIZONS,
  type RankingSeriesMetrics,
} from './ranking'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison: computeComparison } = _t
const { computeRanking: computeRanking } = _t.ranking
const { computeDomainRanking: computeDomainRanking, computeGlobalDomainRanking: computeGlobalDomainRanking } = _t.domainRanking
const { computeCategoryEvaluation: computeCategoryEvaluation } = _t.programEvaluation

describe('Classement des programmes économiques', () => {
  it('classe les 7 candidats (rangs 1 à 7) et positionne la référence Sans réforme sans rang', () => {
    const cmp = computeComparison('median')
    for (const critere of RANKING_CRITERIA) {
      const res = computeRanking(cmp, critere.id, '2027-2035')
      expect(res.rows).toHaveLength(8)

      const candidats = res.rows.filter((l) => !l.isBaseline)
      const refs = res.rows.filter((l) => l.isBaseline)
      expect(candidats).toHaveLength(7)
      expect(refs).toHaveLength(1)
      expect(refs[0].rank).toBeNull()
      expect(refs[0].id).toBe('baseline')

      // Rangs candidats compris entre 1 et 7 et non décroissants
      for (let i = 0; i < candidats.length; i++) {
        expect(candidats[i].rank).toBeGreaterThanOrEqual(1)
        expect(candidats[i].rank).toBeLessThanOrEqual(7)
        if (i > 0) {
          expect(candidats[i].rank!).toBeGreaterThanOrEqual(candidats[i - 1].rank!)
        }
      }
    }
  })

  it('respecte le sens de tri exact de chaque critère (plus haut pour global/croissance/pouvoir d’achat, plus bas pour chômage/déficit/dette/Gini/pauvreté)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = computeComparison(sc)
      for (const horizon of RANKING_HORIZONS) {
        for (const crit of RANKING_CRITERIA) {
          const res = computeRanking(cmp, crit.id, horizon.id)
          for (let i = 1; i < res.rows.length; i++) {
            const prec = res.rows[i - 1].primaryValue
            const cour = res.rows[i].primaryValue
            if (crit.higherIsBetter) {
              expect(prec).toBeGreaterThanOrEqual(cour - 1e-6)
            } else {
              expect(prec).toBeLessThanOrEqual(cour + 1e-6)
            }
          }
        }
      }
    }
  })

  it('calcule un indice Global objectif (moyenne à parts égales des 7 sous-scores sur repères fixes, non bornés)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = computeComparison(sc)
      for (const horizon of RANKING_HORIZONS) {
        const res = computeRanking(cmp, 'global', horizon.id)
        for (const ligne of res.rows) {
          const {
            growth: croissance,
            unemployment: chomage,
            deficit,
            debt: dette,
            gini,
            poverty: pauvrete,
            purchasingPower: pouvoirAchat,
            global,
          } = ligne.subScores
          for (const s of [
            croissance,
            chomage,
            deficit,
            dette,
            gini,
            pauvrete,
            pouvoirAchat,
            global,
          ]) {
            expect(Number.isFinite(s)).toBe(true)
          }
          expect(global).toBeCloseTo(
            (croissance + chomage + deficit + dette + gini + pauvrete + pouvoirAchat) / 7,
            8,
          )
          expect(ligne.primaryValue).toBeCloseTo(global, 8)
          // Aucun programme ni la référence n'obtient artificiellement 100/100 ou 0/100
          expect(global).toBeGreaterThan(5)
          expect(global).toBeLessThan(95)
        }
      }
    }
  })

  it('calcule correctement les écarts à la trajectoire Sans réforme', () => {
    const cmp = computeComparison('100')
    const res = computeRanking(cmp, 'debt', 2035)
    expect(res.reference.baselineGap).toBeCloseTo(0, 8)
    expect(res.reference.betterThanBaseline).toBeNull()

    for (const l of res.rows) {
      if (l.isBaseline) continue
      expect(l.baselineGap).toBeCloseTo(l.metrics.debt - res.reference.metrics.debt, 8)
      if (l.metrics.debt < res.reference.metrics.debt - 1e-4) {
        expect(l.betterThanBaseline).toBe(true)
      }
    }
  })

  it('classe les 7 candidats par domaine thématique et sur la moyenne globale des 10 domaines (modes fond et forme)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = computeComparison(sc)

      for (const mode of ['fond', 'forme'] as const) {
        for (const cat of PROGRAM_CATEGORIES) {
          const resDom = computeDomainRanking(cmp, cat.id, mode)
          expect(resDom.mode).toBe(mode)
          expect(resDom.rows).toHaveLength(7)
          for (let i = 0; i < resDom.rows.length; i++) {
            const l = resDom.rows[i]
            expect(l.exactScore).toBeGreaterThan(0)
            expect(l.exactScore).toBeLessThan(100)
            expect(l.exactSubstanceScore).toBeGreaterThan(0)
            expect(l.exactFormalScore).toBeGreaterThan(0)
            expect(l.rank).toBeGreaterThanOrEqual(1)
            expect(l.rank).toBeLessThanOrEqual(7)
            if (i > 0) {
              expect(resDom.rows[i - 1].exactScore).toBeGreaterThanOrEqual(l.exactScore - 1e-6)
            }
          }
        }

        const resGlob = computeGlobalDomainRanking(cmp, mode)
        expect(resGlob.mode).toBe(mode)
        expect(resGlob.rows).toHaveLength(7)
        for (let i = 0; i < resGlob.rows.length; i++) {
          const l = resGlob.rows[i]
          const moyenneAttendue =
            PROGRAM_CATEGORIES.reduce(
              (s, c) =>
                s +
                (mode === 'fond'
                  ? l.byCategory[c.id].substanceEvaluation.exactSum
                  : l.byCategory[c.id].formalEvaluation.exactSum),
              0,
            ) / PROGRAM_CATEGORIES.length
          expect(l.exactScore).toBeCloseTo(moyenneAttendue, 8)
          expect(l.exactScore).toBeGreaterThan(0)
          expect(l.exactScore).toBeLessThan(100)
          if (i > 0) {
            expect(resGlob.rows[i - 1].exactScore).toBeGreaterThanOrEqual(l.exactScore - 1e-6)
          }
        }
      }
    }
  })

  it('intègre Gini, pauvreté et pouvoir d’achat au global et au détail Économie', () => {
    const cmp = computeComparison('median')
    for (const critere of ['gini', 'poverty', 'purchasingPower'] as const) {
      const res = computeRanking(cmp, critere, '2027-2035')
      expect(res.rows).toHaveLength(8)
      expect(Number.isFinite(res.reference.metrics[critere])).toBe(true)
      expect(res.criterionMeta.higherIsBetter).toBe(critere === 'purchasingPower')
    }

    const evaluation = computeCategoryEvaluation('economie', 'melenchon', cmp)
    const dimension = evaluation.substanceEvaluation.dimensions.find((d) => d.dimensionId === 'eco-d1')!
    const details = dimension.macroDetail ?? []
    expect(details.map((d) => d.id)).toEqual([
      'eco-f-m1',
      'eco-f-m2',
      'eco-f-m3',
      'eco-f-m4',
      'eco-f-m5',
      'eco-f-m6',
      'eco-f-m7',
    ])
    expect(details.reduce((s, d) => s + d.score, 0)).toBeCloseTo(dimension.score, 8)
    expect(details.reduce((s, d) => s + d.max, 0)).toBeCloseTo(dimension.max, 8)
    expect(details.slice(-2).map((d) => d.label).join(' ')).toContain('Gini')
    expect(details.slice(-2).map((d) => d.label).join(' ')).toContain('Pauvreté')
  })

  it('note le pouvoir d’achat simulé dans eco-d3 (10 points) et plus dans eco-d1, poids inchangés', () => {
    const cmp = computeComparison('median')
    const dims = (comparaison: typeof cmp) =>
      computeCategoryEvaluation('economie', 'melenchon', comparaison).substanceEvaluation.dimensions
    const [d1, , d3] = dims(cmp)

    expect(dims(cmp).map((d) => d.max)).toEqual([35, 25, 20, 20])
    expect((d1.macroDetail ?? []).some((c) => c.label.includes('Pouvoir d’achat'))).toBe(false)
    expect(d3.macroDetail).toHaveLength(1)
    expect(d3.macroDetail![0].max).toBe(10)
    expect(d3.macroDetail![0].label).toContain('Pouvoir d’achat')
    expect(d3.appliedImpacts.length).toBeGreaterThan(0)

    // Monotonie : seul l’indice final de pouvoir d’achat du candidat est relevé.
    const points = cmp.candidates.find((c) => c.id === 'melenchon')!.points
    const dernier = points[points.length - 1]
    const avec = (indice: number) =>
      dims({
        ...cmp,
        candidates: cmp.candidates.map((c) =>
          c.id === 'melenchon'
            ? { ...c, points: [...points.slice(0, -1), { ...dernier, medianPurchasingPower: indice }] }
            : c,
        ),
      })[2].score
    expect(avec(105)).toBeGreaterThan(avec(95))
    expect(avec(105) - avec(95)).toBeCloseTo(5, 8)
  })
})

describe('Sous-notes sur échelles non bornées', () => {
  const METRIQUES: RankingSeriesMetrics = {
    growth: 0.75,
    unemployment: 8,
    deficit: 4,
    debt: 110,
    gini: 0.325,
    poverty: 15,
    purchasingPower: 100,
  }

  it('note 50 au milieu de chaque échelle', () => {
    expect(computeSubScores(METRIQUES)).toEqual({
      growth: 50,
      unemployment: 50,
      deficit: 50,
      debt: 50,
      gini: 50,
      poverty: 50,
      purchasingPower: 50,
      global: 50,
    })
  })

  it('donne des notes négatives au-delà du repère 0, reprises dans la moyenne', () => {
    const notes = computeSubScores({ ...METRIQUES, deficit: 12, debt: 200 })
    expect(notes.deficit).toBe(-50)
    expect(notes.debt).toBe(-40)
    expect(notes.global).toBeCloseTo((5 * 50 - 50 - 40) / 7, 10)
  })

  it.each([
    ['deficit', 4, 1, -12.5],
    ['deficit', 7.5, 1, -12.5],
    ['deficit', 12, 1, -12.5],
    ['debt', 110, 10, -10],
    ['debt', 155, 10, -10],
    ['debt', 200, 10, -10],
  ] as const)(
    'à tout autre chose égale, creuser %s depuis %p de %p baisse la sous-note de %p',
    (critere, depart, hausse, effet) => {
      const avant = computeSubScores({ ...METRIQUES, [critere]: depart })
      const apres = computeSubScores({ ...METRIQUES, [critere]: depart + hausse })
      expect(apres[critere] - avant[critere]).toBeCloseTo(effet, 10)
      expect(apres.global - avant.global).toBeCloseTo(effet / 7, 10)
    },
  )
})
