import { describe, expect, it } from 'bun:test'
import {
  CENTILE_95_NIVEAU_VIE_2024,
  GINI_NIVEAU_VIE_2024,
  MOYENNES_DECILES_2024,
  NB_CLASSES_DISTRIBUTION,
  NB_UC_CHAMP_ERFS_2021_M,
  NIVEAU_VIE_MEDIAN_2024,
  PARAMETRES_DISTRIBUTION_CENTRAUX,
  POPULATION_CHAMP_ERFS_2024_M,
  SEUILS_DECILES_2024,
  TAUX_PAUVRETE_2024,
} from '../data/distribution'
import { calculerComparaison } from './comparateur'
import {
  calculerIndicateursDistribution,
  classesDistributionAuPoint,
  distributionAEchelle,
  distributionErfs2024,
  elasticiteSmic,
  facteursEnergieNormalises,
  medianReelNowcast2026,
  normalCdf,
  normalQuantile,
  quantileDistribution2024,
  regleDistributionMesure,
} from './distribution'
import { calculerTrajectoireBase, simulerProgramme } from './moteur'
import type { FluxDistribution, MesureProgramme } from './types'

const BASE = calculerTrajectoireBase()
const POINT_2026 = BASE[0]
const CONTEXTE_2026 = {
  point: POINT_2026,
  base: POINT_2026,
  base2026: POINT_2026,
}
const REFERENCE_2026 = medianReelNowcast2026()

const moyenne = (valeurs: readonly number[]): number =>
  valeurs.reduce((s, v) => s + v, 0) / valeurs.length

const indicateurs = (classes: readonly number[]) =>
  calculerIndicateursDistribution(classes, REFERENCE_2026)

const flux = (
  montantRevenuMdConst: number,
  composante: FluxDistribution['composante'] = 'prestations_sociales',
  centileMin = 0,
  centileMax = 1,
): FluxDistribution => ({
  composante,
  centileMin,
  centileMax,
  montantRevenuMdConst,
})

const attendreClassesTriees = (classes: readonly number[]): void => {
  expect(classes).toHaveLength(NB_CLASSES_DISTRIBUTION)
  for (let i = 0; i < classes.length; i++) {
    expect(Number.isFinite(classes[i])).toBe(true)
    expect(classes[i]).toBeGreaterThanOrEqual(0)
    if (i > 0) expect(classes[i]).toBeGreaterThanOrEqual(classes[i - 1])
  }
}

describe('Module distributionnel — calibration et invariants', () => {
  it('reproduit les arrondis INSEE 2024, les déciles, le C95 et les parts de masse', () => {
    const distribution = distributionErfs2024()
    const resultat = calculerIndicateursDistribution(
      distribution.moyennes,
      NIVEAU_VIE_MEDIAN_2024,
    )
    expect(resultat.giniNiveauVie).toBeCloseTo(GINI_NIVEAU_VIE_2024, 3)
    expect(resultat.tauxPauvrete).toBeCloseTo(TAUX_PAUVRETE_2024, 1)
    expect(resultat.niveauVieMedianReel).toBeCloseTo(NIVEAU_VIE_MEDIAN_2024, 0)
    expect(quantileDistribution2024(0.95)).toBeCloseTo(CENTILE_95_NIVEAU_VIE_2024, 6)

    for (let d = 0; d < 10; d++) {
      const classes = distribution.moyennes.slice(d * 100, (d + 1) * 100)
      expect(moyenne(classes)).toBeCloseTo(MOYENNES_DECILES_2024[d], 6)
      if (d < 9) {
        expect(quantileDistribution2024((d + 1) / 10)).toBeCloseTo(SEUILS_DECILES_2024[d], 6)
      }
    }

    const total = distribution.moyennes.reduce((s, v) => s + v, 0)
    const parts = [0.2, 0.4, 0.5, 0.8, 0.9].map(
      (p) =>
        (distribution.moyennes.slice(0, Math.round(p * NB_CLASSES_DISTRIBUTION)).reduce((s, v) => s + v, 0) /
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
    expect(NB_UC_CHAMP_ERFS_2021_M).toBeCloseTo(44.1147781137, 6)
    expect(NB_UC_CHAMP_ERFS_2021_M).toBeLessThan(POPULATION_CHAMP_ERFS_2024_M)
  })

  it('est invariant à une mise à l’échelle et conserve un seuil de pauvreté mobile', () => {
    const distribution = distributionErfs2024()
    const facteur = 1.37
    const miseAEchelle = distributionAEchelle(distribution, facteur)
    const initial = calculerIndicateursDistribution(
      distribution.moyennes,
      NIVEAU_VIE_MEDIAN_2024,
    )
    const change = calculerIndicateursDistribution(
      miseAEchelle.moyennes,
      NIVEAU_VIE_MEDIAN_2024 * facteur,
    )
    expect(change.giniNiveauVie).toBeCloseTo(initial.giniNiveauVie, 10)
    expect(change.tauxPauvrete).toBeCloseTo(initial.tauxPauvrete, 10)
    expect(change.pouvoirAchatMedian).toBeCloseTo(initial.pouvoirAchatMedian, 10)
    expect(change.niveauVieMedianReel).toBeCloseTo(
      initial.niveauVieMedianReel * facteur,
      8,
    )

    // Si seule la référence de PA change, Gini et pauvreté relative restent strictement invariants.
    const autreReference = calculerIndicateursDistribution(
      miseAEchelle.moyennes,
      NIVEAU_VIE_MEDIAN_2024,
    )
    expect(autreReference.giniNiveauVie).toBeCloseTo(initial.giniNiveauVie, 10)
    expect(autreReference.tauxPauvrete).toBeCloseTo(initial.tauxPauvrete, 10)
  })

  it('utilise une seule distribution reclassée, quel que soit l’ordre d’entrée et après les chocs', () => {
    const distribution = distributionErfs2024()
    const initial = calculerIndicateursDistribution(distribution.moyennes, REFERENCE_2026)
    const inverse = calculerIndicateursDistribution([...distribution.moyennes].reverse(), REFERENCE_2026)
    expect(inverse.giniNiveauVie).toBeCloseTo(initial.giniNiveauVie, 12)
    expect(inverse.tauxPauvrete).toBeCloseTo(initial.tauxPauvrete, 12)
    expect(inverse.niveauVieMedianReel).toBeCloseTo(initial.niveauVieMedianReel, 8)

    const variantes = [
      { fluxDistribution: [flux(-22.1, 'pensions', 0.5)] },
      { fluxDistribution: [flux(-34.5, 'ir_patrimoine', 0.9)] },
      { indiceChocEnergieCumul: 0.985 },
      { point: { ...POINT_2026, chomageBit: POINT_2026.chomageBit + 5 } },
      { smicCiblePct: 16 },
    ]
    for (const variante of variantes) {
      attendreClassesTriees(classesDistributionAuPoint({ ...CONTEXTE_2026, ...variante }))
    }
  })

  it('conserve le montant d’un flux en Md€ et ne cumule pas les appels identiques', () => {
    const initial = classesDistributionAuPoint(CONTEXTE_2026)
    const transfert = flux(10)
    const avecTransfert = classesDistributionAuPoint({
      ...CONTEXTE_2026,
      fluxDistribution: [transfert],
    })
    const nombreUcM =
      NB_UC_CHAMP_ERFS_2021_M *
      Math.pow(1 + PARAMETRES_DISTRIBUTION_CENTRAUX.croissanceUc, 2026 - 2021)
    const deltaMoyen = moyenne(avecTransfert) - moyenne(initial)
    expect((deltaMoyen * nombreUcM) / 1000).toBeCloseTo(10, 8)

    const secondeExecution = classesDistributionAuPoint({
      ...CONTEXTE_2026,
      fluxDistribution: [transfert],
    })
    expect(secondeExecution).toEqual(avecTransfert)
  })

  it('respecte les signes des transferts, du chômage et du SMIC', () => {
    const initial = classesDistributionAuPoint(CONTEXTE_2026)
    const indicInitial = indicateurs(initial)
    const positif = indicateurs(
      classesDistributionAuPoint({ ...CONTEXTE_2026, fluxDistribution: [flux(10)] }),
    )
    const negatif = indicateurs(
      classesDistributionAuPoint({ ...CONTEXTE_2026, fluxDistribution: [flux(-10)] }),
    )
    expect(positif.giniNiveauVie).toBeLessThan(indicInitial.giniNiveauVie)
    expect(positif.tauxPauvrete).toBeLessThan(indicInitial.tauxPauvrete)
    expect(negatif.giniNiveauVie).toBeGreaterThan(indicInitial.giniNiveauVie)
    expect(negatif.tauxPauvrete).toBeGreaterThan(indicInitial.tauxPauvrete)

    const chomageHaut = classesDistributionAuPoint({
      ...CONTEXTE_2026,
      point: { ...POINT_2026, chomageBit: POINT_2026.chomageBit + 1 },
    })
    const chomageBas = classesDistributionAuPoint({
      ...CONTEXTE_2026,
      point: { ...POINT_2026, chomageBit: POINT_2026.chomageBit - 1 },
    })
    expect(moyenne(chomageHaut)).toBeLessThan(moyenne(initial))
    expect(moyenne(chomageBas)).toBeGreaterThan(moyenne(initial))

    expect(elasticiteSmic(0.1)).toBeCloseTo(0.359, 8)
    expect(elasticiteSmic(0.15)).toBeCloseTo(0.332, 8)
    expect(elasticiteSmic(0.4)).toBe(0)
    const smic = indicateurs(
      classesDistributionAuPoint({ ...CONTEXTE_2026, smicCiblePct: 10 }),
    )
    expect(smic.giniNiveauVie).toBeLessThan(indicInitial.giniNiveauVie)
    expect(smic.tauxPauvrete).toBeLessThan(indicInitial.tauxPauvrete)
  })

  it('répartit le choc énergie sans modifier le revenu moyen pondéré', () => {
    const distribution = distributionErfs2024()
    const poidsTotal = distribution.moyennes.reduce((s, v) => s + v, 0)
    for (const choc of [0.9, 1, 1.1]) {
      const facteurs = facteursEnergieNormalises(choc, 2.5)
      const moyennePonderee =
        facteurs.reduce((s, v, i) => s + v * distribution.moyennes[i], 0) / poidsTotal
      expect(moyennePonderee).toBeCloseTo(1, 10)
      if (choc < 1) expect(facteurs[0]).toBeGreaterThan(facteurs[facteurs.length - 1])
      if (choc > 1) expect(facteurs[0]).toBeLessThan(facteurs[facteurs.length - 1])

      const classes = classesDistributionAuPoint({
        ...CONTEXTE_2026,
        indiceChocEnergieCumul: choc,
      })
      const initial = classesDistributionAuPoint(CONTEXTE_2026)
      expect(moyenne(classes)).toBeCloseTo(moyenne(initial), 8)
      attendreClassesTriees(classes)
    }
  })

  it('refuse un double compte revenu/prix non ventilé', () => {
    const mesure: MesureProgramme = {
      id: 'test-double-compte',
      libelle: 'Mesure de test',
      categorie: 'recettes_conso_ecolo_fraude',
      montantAnneePleine: 1,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'hypothese-modelisation',
      refs: [],
      ciblageDistribution: { composante: 'uniforme' },
      transmissionPrixConso: 1,
    }
    expect(() => regleDistributionMesure(mesure)).toThrow(/Double compte/)
  })

  it('garantit programme vide = baseline sur les quatre champs et des valeurs finies dans les 3 scénarios', () => {
    const vide = { id: 'vide', nom: 'Programme vide', mesures: [], leviers: {} }
    for (const scenario of ['median', 'rupture', '100'] as const) {
      const simulation = simulerProgramme(vide, scenario)
      const reference = calculerTrajectoireBase()
      for (let i = 0; i < reference.length; i++) {
        for (const cle of [
          'giniNiveauVie',
          'tauxPauvrete',
          'niveauVieMedianReel',
          'pouvoirAchatMedian',
        ] as const) {
          expect(simulation.points[i][cle]).toBeCloseTo(reference[i][cle], 8)
        }
      }

      const comparaison = calculerComparaison(scenario)
      for (const serie of Object.values(comparaison.parId)) {
        for (const point of serie.points) {
          expect(Number.isFinite(point.giniNiveauVie)).toBe(true)
          expect(Number.isFinite(point.tauxPauvrete)).toBe(true)
          expect(Number.isFinite(point.niveauVieMedianReel)).toBe(true)
          expect(Number.isFinite(point.pouvoirAchatMedian)).toBe(true)
          expect(point.giniNiveauVie).toBeGreaterThanOrEqual(0)
          expect(point.giniNiveauVie).toBeLessThanOrEqual(1)
          expect(point.tauxPauvrete).toBeGreaterThanOrEqual(0)
          expect(point.tauxPauvrete).toBeLessThanOrEqual(100)
          expect(point.pouvoirAchatMedian).toBeGreaterThan(0)
        }
      }
    }
  })

  it('retrouve les directions attendues pour redistribution et consolidation en scénario médian', () => {
    const comparaison = calculerComparaison('median')
    const base = comparaison.baseline.points[9]
    const melenchon = comparaison.parId.melenchon.points[9]
    const lisnard = comparaison.parId.lisnard.points[9]
    const retailleau = comparaison.parId.retailleau.points[9]
    expect(melenchon.giniNiveauVie).toBeLessThan(base.giniNiveauVie)
    expect(melenchon.tauxPauvrete).toBeLessThan(base.tauxPauvrete)
    expect(lisnard.giniNiveauVie).toBeGreaterThan(base.giniNiveauVie)
    expect(retailleau.tauxPauvrete).toBeGreaterThan(base.tauxPauvrete)
  })
})

describe('Répercussion d’une taxe à la consommation sur les prix', () => {
  const taxe = (ajout: Partial<MesureProgramme>): MesureProgramme => ({
    id: 'test-taxe',
    libelle: 'Taxe de test',
    categorie: 'recettes_conso_ecolo_fraude',
    montantAnneePleine: 10,
    profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    statut: 'hypothese-modelisation',
    refs: [],
    ...ajout,
  })

  it.each([
    ['énergie en hausse', { taxeEnergie: true }, 0.9, true],
    ['énergie en baisse', { taxeEnergie: true, montantAnneePleine: -10 }, 0.9, true],
    ['énergie sans incidence par décile', { taxeEnergie: true, chocPrixEnergie: false }, 0.9, false],
    ['autre taxe en hausse', {}, 0.8, false],
    ['autre taxe en baisse', { montantAnneePleine: -10 }, 0.4, false],
    ['hausse étiquetée baisse de TVA', { sousType: 'tva_baisse' as const }, 0.8, false],
    ['taux imposé par la mesure', { transmissionPrixConso: 0 }, 0, false],
    ['hors prix (fraude)', { sousType: 'fraude' as const }, 0, false],
  ])('%s : taux et incidence %#', (_, ajout, taux, energie) => {
    expect(regleDistributionMesure(taxe(ajout))).toEqual({
      fluxRevenu: null,
      transmissionPrixConso: taux,
      chocPrixEnergie: energie,
    })
  })
})
