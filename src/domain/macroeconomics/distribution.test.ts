import { describe, expect, it } from 'bun:test'
import {
  LIVING_STANDARD_P95_2024,
  LIVING_STANDARD_GINI_2024,
  DECILE_AVERAGES_2024,
  DISTRIBUTION_CLASSES_COUNT,
  ERFS_2021_CU_SCOPE_M,
  MEDIAN_LIVING_STANDARD_2024,
  CENTRAL_DISTRIBUTION_PARAMS,
  ERFS_2024_POPULATION_SCOPE_M,
  DECILE_THRESHOLDS_2024,
  POVERTY_RATE_2024,
} from '../../adapters/secondary/static/data/distribution'
import type { DistributionFlow, ProgramMeasure } from '../shared/types'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison: computeComparison } = _t
const { computeBaselineTrajectory: computeBaselineTrajectory, simulateProgram: simulateProgram } = _t.engine
const {
  normalCdf,
  normalQuantile,
  quantileDistribution2024: distribution2024Quantile,
  distributionAEchelle: scaleDistribution,
  computeDistributionIndicators: computeDistributionIndicators,
  elasticiteSmic: minWageElasticity,
  facteursEnergieNormalises: normalizedEnergyFactors,
  regleDistributionMesure: measureDistributionRule,
  classesDistributionAuPoint: distributionClassesAtPoint,
  medianReelNowcast2026: realMedianNowcast2026,
  distributionErfs2024: erfs2024Distribution,
} = _t.distribution

const BASE = computeBaselineTrajectory()
const POINT_2026 = BASE[0]
const CONTEXTE_2026 = {
  point: POINT_2026,
  base: POINT_2026,
  base2026: POINT_2026,
}
const REFERENCE_2026 = realMedianNowcast2026()

const moyenne = (valeurs: readonly number[]): number =>
  valeurs.reduce((s, v) => s + v, 0) / valeurs.length

const indicateurs = (classes: readonly number[]) =>
  computeDistributionIndicators(classes, REFERENCE_2026)

const flux = (
  montantRevenuMdConst: number,
  composante: DistributionFlow['component'] = 'prestations_sociales',
  centileMin = 0,
  centileMax = 1,
): DistributionFlow => ({
  component: composante,
  minPercentile: centileMin,
  maxPercentile: centileMax,
  incomeAmountBnConst: montantRevenuMdConst,
})

const attendreClassesTriees = (classes: readonly number[]): void => {
  expect(classes).toHaveLength(DISTRIBUTION_CLASSES_COUNT)
  for (let i = 0; i < classes.length; i++) {
    expect(Number.isFinite(classes[i])).toBe(true)
    expect(classes[i]).toBeGreaterThanOrEqual(0)
    if (i > 0) expect(classes[i]).toBeGreaterThanOrEqual(classes[i - 1])
  }
}

describe('Module distributionnel — calibration et invariants', () => {
  it('reproduit les arrondis INSEE 2024, les déciles, le C95 et les parts de masse', () => {
    const distribution = erfs2024Distribution()
    const resultat = computeDistributionIndicators(
      distribution.averages,
      MEDIAN_LIVING_STANDARD_2024,
    )
    expect(resultat.livingStandardGini).toBeCloseTo(LIVING_STANDARD_GINI_2024, 3)
    expect(resultat.povertyRate).toBeCloseTo(POVERTY_RATE_2024, 1)
    expect(resultat.realMedianLivingStandard).toBeCloseTo(MEDIAN_LIVING_STANDARD_2024, 0)
    expect(distribution2024Quantile(0.95)).toBeCloseTo(LIVING_STANDARD_P95_2024, 6)

    for (let d = 0; d < 10; d++) {
      const classes = distribution.averages.slice(d * 100, (d + 1) * 100)
      expect(moyenne(classes)).toBeCloseTo(DECILE_AVERAGES_2024[d], 6)
      if (d < 9) {
        expect(distribution2024Quantile((d + 1) / 10)).toBeCloseTo(DECILE_THRESHOLDS_2024[d], 6)
      }
    }

    const total = distribution.averages.reduce((s, v) => s + v, 0)
    const parts = [0.2, 0.4, 0.5, 0.8, 0.9].map(
      (p) =>
        (distribution.averages.slice(0, Math.round(p * DISTRIBUTION_CLASSES_COUNT)).reduce((s, v) => s + v, 0) /
          total) *
        100,
    )
    const cibles = [8.4, 21.9, 30.1, 61.2, 75.1]
    parts.forEach((part, i) => expect(part).toBeCloseTo(cibles[i], 1))
  })

  it('valide les allers-retours de la normale et le dénominateur UC déduit de ERFS', () => {
    for (const p of [0.001, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999]) {
      expect(normalCdf(normalQuantile(p))).toBeCloseTo(p, 6)
    }
    expect(ERFS_2021_CU_SCOPE_M).toBeCloseTo(44.1147781137, 6)
    expect(ERFS_2021_CU_SCOPE_M).toBeLessThan(ERFS_2024_POPULATION_SCOPE_M)
  })

  it('est invariant à une mise à l’échelle et conserve un seuil de pauvreté mobile', () => {
    const distribution = erfs2024Distribution()
    const facteur = 1.37
    const miseAEchelle = scaleDistribution(distribution, facteur)
    const initial = computeDistributionIndicators(
      distribution.averages,
      MEDIAN_LIVING_STANDARD_2024,
    )
    const change = computeDistributionIndicators(
      miseAEchelle.averages,
      MEDIAN_LIVING_STANDARD_2024 * facteur,
    )
    expect(change.livingStandardGini).toBeCloseTo(initial.livingStandardGini, 10)
    expect(change.povertyRate).toBeCloseTo(initial.povertyRate, 10)
    expect(change.medianPurchasingPower).toBeCloseTo(initial.medianPurchasingPower, 10)
    expect(change.realMedianLivingStandard).toBeCloseTo(
      initial.realMedianLivingStandard * facteur,
      8,
    )

    // Si seule la référence de PA change, Gini et pauvreté relative restent strictement invariants.
    const autreReference = computeDistributionIndicators(
      miseAEchelle.averages,
      MEDIAN_LIVING_STANDARD_2024,
    )
    expect(autreReference.livingStandardGini).toBeCloseTo(initial.livingStandardGini, 10)
    expect(autreReference.povertyRate).toBeCloseTo(initial.povertyRate, 10)
  })

  it('utilise une seule distribution reclassée, quel que soit l’ordre d’entrée et après les chocs', () => {
    const distribution = erfs2024Distribution()
    const initial = computeDistributionIndicators(distribution.averages, REFERENCE_2026)
    const inverse = computeDistributionIndicators([...distribution.averages].reverse(), REFERENCE_2026)
    expect(inverse.livingStandardGini).toBeCloseTo(initial.livingStandardGini, 12)
    expect(inverse.povertyRate).toBeCloseTo(initial.povertyRate, 12)
    expect(inverse.realMedianLivingStandard).toBeCloseTo(initial.realMedianLivingStandard, 8)

    const variantes = [
      { distributionFlows: [flux(-22.1, 'pensions', 0.5)] },
      { distributionFlows: [flux(-34.5, 'ir_patrimoine', 0.9)] },
      { cumulativeEnergyShockIndex: 0.985 },
      { point: { ...POINT_2026, iloUnemployment: POINT_2026.iloUnemployment + 5 } },
      { targetMinWagePct: 16 },
    ]
    for (const variante of variantes) {
      attendreClassesTriees(distributionClassesAtPoint({ ...CONTEXTE_2026, ...variante }))
    }
  })

  it('conserve le montant d’un flux en Md€ et ne cumule pas les appels identiques', () => {
    const initial = distributionClassesAtPoint(CONTEXTE_2026)
    const transfert = flux(10)
    const avecTransfert = distributionClassesAtPoint({
      ...CONTEXTE_2026,
      distributionFlows: [transfert],
    })
    const nombreUcM =
      ERFS_2021_CU_SCOPE_M *
      Math.pow(1 + CENTRAL_DISTRIBUTION_PARAMS.cuGrowth, 2026 - 2021)
    const deltaMoyen = moyenne(avecTransfert) - moyenne(initial)
    expect((deltaMoyen * nombreUcM) / 1000).toBeCloseTo(10, 8)

    const secondeExecution = distributionClassesAtPoint({
      ...CONTEXTE_2026,
      distributionFlows: [transfert],
    })
    expect(secondeExecution).toEqual(avecTransfert)
  })

  it('respecte les signes des transferts, du chômage et du SMIC', () => {
    const initial = distributionClassesAtPoint(CONTEXTE_2026)
    const indicInitial = indicateurs(initial)
    const positif = indicateurs(
      distributionClassesAtPoint({ ...CONTEXTE_2026, distributionFlows: [flux(10)] }),
    )
    const negatif = indicateurs(
      distributionClassesAtPoint({ ...CONTEXTE_2026, distributionFlows: [flux(-10)] }),
    )
    expect(positif.livingStandardGini).toBeLessThan(indicInitial.livingStandardGini)
    expect(positif.povertyRate).toBeLessThan(indicInitial.povertyRate)
    expect(negatif.livingStandardGini).toBeGreaterThan(indicInitial.livingStandardGini)
    expect(negatif.povertyRate).toBeGreaterThan(indicInitial.povertyRate)

    const chomageHaut = distributionClassesAtPoint({
      ...CONTEXTE_2026,
      point: { ...POINT_2026, iloUnemployment: POINT_2026.iloUnemployment + 1 },
    })
    const chomageBas = distributionClassesAtPoint({
      ...CONTEXTE_2026,
      point: { ...POINT_2026, iloUnemployment: POINT_2026.iloUnemployment - 1 },
    })
    expect(moyenne(chomageHaut)).toBeLessThan(moyenne(initial))
    expect(moyenne(chomageBas)).toBeGreaterThan(moyenne(initial))

    expect(minWageElasticity(0.1)).toBeCloseTo(0.359, 8)
    expect(minWageElasticity(0.15)).toBeCloseTo(0.332, 8)
    expect(minWageElasticity(0.4)).toBe(0)
    const smic = indicateurs(
      distributionClassesAtPoint({ ...CONTEXTE_2026, targetMinWagePct: 10 }),
    )
    expect(smic.livingStandardGini).toBeLessThan(indicInitial.livingStandardGini)
    expect(smic.povertyRate).toBeLessThan(indicInitial.povertyRate)
  })

  it('répartit le choc énergie sans modifier le revenu moyen pondéré', () => {
    const distribution = erfs2024Distribution()
    const poidsTotal = distribution.averages.reduce((s, v) => s + v, 0)
    for (const choc of [0.9, 1, 1.1]) {
      const facteurs = normalizedEnergyFactors(choc, 2.5)
      const moyennePonderee =
        facteurs.reduce((s, v, i) => s + v * distribution.averages[i], 0) / poidsTotal
      expect(moyennePonderee).toBeCloseTo(1, 10)
      if (choc < 1) expect(facteurs[0]).toBeGreaterThan(facteurs[facteurs.length - 1])
      if (choc > 1) expect(facteurs[0]).toBeLessThan(facteurs[facteurs.length - 1])

      const classes = distributionClassesAtPoint({
        ...CONTEXTE_2026,
        cumulativeEnergyShockIndex: choc,
      })
      const initial = distributionClassesAtPoint(CONTEXTE_2026)
      expect(moyenne(classes)).toBeCloseTo(moyenne(initial), 8)
      attendreClassesTriees(classes)
    }
  })

  it('refuse un double compte revenu/prix non ventilé', () => {
    const mesure: ProgramMeasure = {
      id: 'test-double-compte',
      label: 'Mesure de test',
      category: 'recettes_conso_ecolo_fraude',
      fullYearAmount: 1,
      profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: [],
      distributionTargeting: { component: 'uniforme' },
      cpiPricePassthrough: 1,
    }
    expect(() => measureDistributionRule(mesure)).toThrow(/Double compte/)
  })

  it('garantit programme vide = baseline sur les quatre champs et des valeurs finies dans les 3 scénarios', () => {
    const vide = { id: 'vide', name: 'Programme vide', measures: [], levers: {} }
    for (const scenario of ['median', 'rupture', '100'] as const) {
      const simulation = simulateProgram(vide, scenario)
      const reference = computeBaselineTrajectory()
      for (let i = 0; i < reference.length; i++) {
        for (const cle of [
          'livingStandardGini',
          'povertyRate',
          'realMedianLivingStandard',
          'medianPurchasingPower',
        ] as const) {
          expect(simulation.points[i][cle]).toBeCloseTo(reference[i][cle], 8)
        }
      }

      const comparaison = computeComparison(scenario)
      for (const serie of Object.values(comparaison.byId)) {
        for (const point of serie.points) {
          expect(Number.isFinite(point.livingStandardGini)).toBe(true)
          expect(Number.isFinite(point.povertyRate)).toBe(true)
          expect(Number.isFinite(point.realMedianLivingStandard)).toBe(true)
          expect(Number.isFinite(point.medianPurchasingPower)).toBe(true)
          expect(point.livingStandardGini).toBeGreaterThanOrEqual(0)
          expect(point.livingStandardGini).toBeLessThanOrEqual(1)
          expect(point.povertyRate).toBeGreaterThanOrEqual(0)
          expect(point.povertyRate).toBeLessThanOrEqual(100)
          expect(point.medianPurchasingPower).toBeGreaterThan(0)
        }
      }
    }
  })

  it('retrouve les directions attendues pour redistribution et consolidation en scénario médian', () => {
    const comparaison = computeComparison('median')
    const base = comparaison.baseline.points[9]
    const melenchon = comparaison.byId.melenchon.points[9]
    const lisnard = comparaison.byId.lisnard.points[9]
    const retailleau = comparaison.byId.retailleau.points[9]
    expect(melenchon.livingStandardGini).toBeLessThan(base.livingStandardGini)
    expect(melenchon.povertyRate).toBeLessThan(base.povertyRate)
    expect(lisnard.livingStandardGini).toBeGreaterThan(base.livingStandardGini)
    expect(retailleau.povertyRate).toBeGreaterThan(base.povertyRate)
  })
})

describe('Répercussion d’une taxe à la consommation sur les prix', () => {
  const taxe = (ajout: Partial<ProgramMeasure>): ProgramMeasure => ({
    id: 'test-taxe',
    label: 'Taxe de test',
    category: 'recettes_conso_ecolo_fraude',
    fullYearAmount: 10,
    profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    status: 'hypothese-modelisation',
    refs: [],
    ...ajout,
  })

  it.each([
    ['énergie en hausse', { energyTax: true }, 0.9, true],
    ['énergie en baisse', { energyTax: true, fullYearAmount: -10 }, 0.9, true],
    ['énergie sans incidence par décile', { energyTax: true, energyPriceShock: false }, 0.9, false],
    ['autre taxe en hausse', {}, 0.8, false],
    ['autre taxe en baisse', { fullYearAmount: -10 }, 0.4, false],
    ['hausse étiquetée baisse de TVA', { subType: 'tva_baisse' as const }, 0.8, false],
    ['taux imposé par la mesure', { cpiPricePassthrough: 0 }, 0, false],
    ['hors prix (fraude)', { subType: 'fraude' as const }, 0, false],
  ])('%s : taux et incidence %#', (_, ajout, taux, energie) => {
    expect(measureDistributionRule(taxe(ajout))).toEqual({
      incomeFlows: null,
      cpiPricePassthrough: taux,
      energyPriceShock: energie,
    })
  })
})
