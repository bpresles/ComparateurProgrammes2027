/** Module pur de simulation distributionnelle (ERFS / quantiles / Gini / FGT0). */
import type { DistributionCalibration } from '../shared/dataContracts'
import type {
  DistributionTargeting,
  DistributionComponent,
  DistributionFlow,
  ProgramMeasure,
  EngineOptions,
  DistributionParameters,
  AnnualPoint,
} from '../shared/types'

export interface QuantileDistribution {
  /** Revenu moyen de chacune des 1 000 classes. */
  averages: number[]
  /** Revenu aux 1 001 bornes de quantiles ; la dernière vaut +∞. */
  bounds: number[]
}

export interface DistributionIndicators {
  livingStandardGini: number
  povertyRate: number
  realMedianLivingStandard: number
  medianPurchasingPower: number
}

interface IncomeFlowRule extends DistributionTargeting {
  minPercentile: number
  maxPercentile: number
  disposableIncomeShare: number
}

export interface MeasureDistributionRule {
  incomeFlows: IncomeFlowRule | null
  cpiPricePassthrough: number
  energyPriceShock: boolean
}

export interface PointDistributionContext {
  point: AnnualPoint
  base: AnnualPoint
  base2026: AnnualPoint
  distributionFlows?: readonly DistributionFlow[]
  targetMinWagePct?: number
  cumulativeEnergyShockIndex?: number
  options?: EngineOptions
}

export interface PointDistributionBreakdown {
  baselineIncomeIndex: number
  potentialRatio: number
  priceRatio: number
  commonFactor: number
  energyFactors: readonly number[]
  unemploymentShockPerCu: readonly number[]
  minWageFactors: readonly number[]
  addedFlows: readonly (readonly number[])[]
  finalAverages: readonly number[]
}

export function createDistributionModule(cal: DistributionCalibration) {
  const {
    distributionClassesCount: DISTRIBUTION_CLASSES_COUNT,
    erfs2021CuScopeM: ERFS_2021_CU_SCOPE_M,
    medianLivingStandard2024: MEDIAN_LIVING_STANDARD_2024,
    decileThresholds2024: DECILE_THRESHOLDS_2024,
    livingStandardP95_2024: LIVING_STANDARD_P95_2024,
    decileAverages2024: DECILE_AVERAGES_2024,
    priceFactor2026Over2024: PRICE_FACTOR_2026_OVER_2024,
    energyTaxPassthrough: ENERGY_TAX_PASSTHROUGH,
    taxHikePassthrough: TAX_HIKE_PASSTHROUGH,
    taxCutPassthrough: TAX_CUT_PASSTHROUGH,
    immigrationSavingsCashShare: IMMIGRATION_SAVINGS_CASH_SHARE,
    centralDistributionParams: CENTRAL_DISTRIBUTION_PARAMS,
    livingStandardComposition2021: LIVING_STANDARD_COMPOSITION_2021,
    dubeMinWageIncidenceCurve: DUBE_MIN_WAGE_INCIDENCE_CURVE,
  } = cal

  const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

  /** Fonction de répartition normale standard (approximation erfc de Numerical Recipes). */
  function normalCdf(z: number): number {
    if (z === Number.POSITIVE_INFINITY) return 1
    if (z === Number.NEGATIVE_INFINITY) return 0
    const x = z / Math.SQRT2
    const t = 1 / (1 + 0.5 * Math.abs(x))
    const tau =
      t *
      Math.exp(
        -x * x -
          1.26551223 +
          t *
            (1.00002368 +
              t *
                (0.37409196 +
                  t *
                    (0.09678418 +
                      t *
                        (-0.18628806 +
                          t *
                            (0.27886807 +
                              t *
                                (-1.13520398 +
                                  t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
      )
    return z >= 0 ? 1 - 0.5 * tau : 0.5 * tau
  }

  /** Quantile de la normale standard, algorithme rationnel d'Acklam (erreur < 1,2e-9). */
  function normalQuantile(p: number): number {
    if (p <= 0) return Number.NEGATIVE_INFINITY
    if (p >= 1) return Number.POSITIVE_INFINITY

    const a = [
      -3.969683002770376e1, 2.209460984245205e2, -2.759285104469687e2,
      1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
    ] as const
    const b = [
      -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
      6.680131188771972e1, -1.328068155288572e1,
    ] as const
    const c = [
      -7.784894002430293e-3, -0.3223964580411365, -2.400758277161838,
      -2.549732539343734, 4.374664141464968, 2.938163982698783,
    ] as const
    const d = [7.784695709041462e-3, 0.3224671290700398, 2.445134137142996, 3.754408661907416] as const
    const pLow = 0.02425
    const pHigh = 1 - pLow

    if (p < pLow) {
      const q = Math.sqrt(-2 * Math.log(p))
      return (
        (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
      )
    }
    if (p > pHigh) {
      const q = Math.sqrt(-2 * Math.log(1 - p))
      return -(
        (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
      )
    }

    const q = p - 0.5
    const r = q * q
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    )
  }

  interface ParametresPuissance {
    a: number
    b: number
    gamma: number
  }

  function powerParameters(decile: number): ParametresPuissance {
    const a = decile === 0 ? 0 : DECILE_THRESHOLDS_2024[decile - 1]
    const b = DECILE_THRESHOLDS_2024[decile]
    const moyenne = DECILE_AVERAGES_2024[decile]
    if (a === undefined || b === undefined || moyenne === undefined) {
      throw new Error(`Calibration incomplète pour le décile ${decile + 1}`)
    }
    const r = (moyenne - a) / (b - a)
    if (r <= 0 || r >= 1) {
      throw new Error(`Calibration impossible pour le décile ${decile + 1} : ratio ${r}`)
    }
    return { a, b, gamma: r / (1 - r) }
  }

  const PARAMETRES_QUEUE_SUPERIEURE = (() => {
    const d9 = DECILE_THRESHOLDS_2024[8]
    const moyenneD9 = DECILE_AVERAGES_2024[9]
    if (d9 === undefined || moyenneD9 === undefined) {
      throw new Error('Calibration incomplète des déciles 9 et 10')
    }
    const alpha = LIVING_STANDARD_P95_2024 - d9
    const ratioMoyenne = (moyenneD9 - d9) / alpha
    return {
      d9,
      mu: Math.log(alpha),
      sigma: Math.sqrt(2 * Math.log(ratioMoyenne)),
    }
  })()

  /** Quantile de la distribution ERFS 2024 calibrée, pour 0 < p < 1. */
  function distribution2024Quantile(p: number): number {
    if (p <= 0) return 0
    if (p >= 1) return Number.POSITIVE_INFINITY
    const decile = Math.min(9, Math.floor(p * 10))
    const u = p * 10 - decile

    if (decile < 9) {
      const { a, b, gamma } = powerParameters(decile)
      return a + (b - a) * Math.pow(u, 1 / gamma)
    }

    const { d9, mu, sigma } = PARAMETRES_QUEUE_SUPERIEURE
    return d9 + Math.exp(mu + sigma * normalQuantile(u))
  }

  /** Moyenne exacte d'une classe de quantiles ne chevauchant pas deux déciles. */
  function classAverage2024(p0: number, p1: number): number {
    const decile = Math.min(9, Math.floor(((p0 + p1) / 2) * 10))
    const u0 = p0 * 10 - decile
    const u1 = p1 * 10 - decile
    if (u1 <= u0) throw new Error('Classe de quantiles invalide')

    if (decile < 9) {
      const { a, b, gamma } = powerParameters(decile)
      const exposant = 1 + 1 / gamma
      return (
        a +
        (b - a) *
          (gamma / (gamma + 1)) *
          (Math.pow(u1, exposant) - Math.pow(u0, exposant)) /
          (u1 - u0)
      )
    }

    const { d9, mu, sigma } = PARAMETRES_QUEUE_SUPERIEURE
    const z0 = normalQuantile(u0)
    const z1 = normalQuantile(u1)
    const c0 = u0 <= 0 ? 0 : normalCdf(z0 - sigma)
    const c1 = u1 >= 1 ? 1 : normalCdf(z1 - sigma)
    return d9 + Math.exp(mu + (sigma * sigma) / 2) * ((c1 - c0) / (u1 - u0))
  }



  /** Construit les 1 000 classes de 0,1 % de population en euros 2024 constants. */
  function buildInitialDistribution(): QuantileDistribution {
    const n = DISTRIBUTION_CLASSES_COUNT
    const moyennes = Array.from({ length: n }, (_, i) => classAverage2024(i / n, (i + 1) / n))
    const computeBounds = Array.from({ length: n + 1 }, (_, i) => distribution2024Quantile(i / n))
    return { averages: moyennes, bounds: computeBounds }
  }

  function scaleDistribution(
    distribution: QuantileDistribution,
    facteur: number,
  ): QuantileDistribution {
    return {
      averages: distribution.averages.map((v) => v * facteur),
      bounds: distribution.bounds.map((v) => v * facteur),
    }
  }

  /** Quantile interpolé entre les moyennes de classes, toutes de même poids de population. */
  function classQuantiles(revenusTries: readonly number[], p: number): number {
    const n = revenusTries.length
    const first = revenusTries[0]
    const last = revenusTries[n - 1]
    if (first === undefined || last === undefined) throw new Error('Distribution vide')
    if (p <= 0) return first
    if (p >= 1) return last
    const x = p * n - 0.5
    if (x <= 0) return first
    if (x >= n - 1) return last
    const i = Math.floor(x)
    const f = x - i
    const v0 = revenusTries[i]
    const v1 = revenusTries[i + 1]
    if (v0 === undefined || v1 === undefined) throw new Error('Distribution invalide')
    return v0 + (v1 - v0) * f
  }

  /** Médiane de la représentation discrète utilisée par tous les indicateurs simulés. */
  function classDistributionMedian(moyennes: readonly number[]): number {
    return classQuantiles([...moyennes].sort((a, b) => a - b), 0.5)
  }

  /** Intégrales de Q(p) et pQ(p), exactes pour l'interpolation linéaire par morceaux. */
  function quantileIntegrals(revenusTries: readonly number[]): {
    average: number
    momentP: number
  } {
    const n = revenusTries.length
    const first = revenusTries[0]
    const last = revenusTries[n - 1]
    if (first === undefined || last === undefined) throw new Error('Distribution vide')
    const pFirst = 0.5 / n
    const pLast = (n - 0.5) / n

    // Segment initial [0, 0.5/n] : v0 = v1 = first
    let moyenne = pFirst * first
    let momentP = (pFirst * pFirst * first) / 2

    // Segments intérieurs [(i + 0.5)/n, (i + 1.5)/n]
    let p0 = pFirst
    for (let i = 0; i < n - 1; i++) {
      const p1 = (i + 1.5) / n
      const h = p1 - p0
      const v0 = revenusTries[i]
      const v1 = revenusTries[i + 1]
      if (v0 === undefined || v1 === undefined) throw new Error('Distribution invalide')
      moyenne += (h * (v0 + v1)) / 2
      momentP += (h * (p0 * (2 * v0 + v1) + p1 * (v0 + 2 * v1))) / 6
      p0 = p1
    }

    // Segment terminal [(n - 0.5)/n, 1] : v0 = v1 = last
    const hLast = 1 - pLast
    moyenne += hLast * last
    momentP += (hLast * (pLast * (3 * last) + 3 * last)) / 6

    return { average: moyenne, momentP }
  }

  /** FGT0 : aire sous Q(p) inférieure au seuil, avec interpolation linéaire. */
  function rateBelowThreshold(revenusTries: readonly number[], seuil: number): number {
    const n = revenusTries.length
    const first = revenusTries[0]
    const last = revenusTries[n - 1]
    if (first === undefined || last === undefined) throw new Error('Distribution vide')
    const pFirst = 0.5 / n
    const pLast = (n - 0.5) / n
    let aire = first < seuil ? pFirst : 0

    let p0 = pFirst
    for (let i = 0; i < n - 1; i++) {
      const p1 = (i + 1.5) / n
      const h = p1 - p0
      const v0 = revenusTries[i]
      const v1 = revenusTries[i + 1]
      if (v0 === undefined || v1 === undefined) throw new Error('Distribution invalide')
      const bas0 = v0 < seuil
      const bas1 = v1 < seuil
      if (bas0 && bas1) {
        aire += h
      } else if (bas0 !== bas1 && v1 !== v0) {
        const fractionCroisement = clamp((seuil - v0) / (v1 - v0), 0, 1)
        aire += h * (bas0 ? fractionCroisement : 1 - fractionCroisement)
      }
      p0 = p1
    }

    if (last < seuil) {
      aire += 1 - pLast
    }
    return clamp(100 * aire, 0, 100)
  }

  function computeDistributionIndicatorsFromSorted(
    revenus: readonly number[],
    medianReference: number,
  ): DistributionIndicators {
    const { average, momentP } = quantileIntegrals(revenus)
    const gini = average > 0 ? clamp((2 * momentP) / average - 1, 0, 1) : 0
    const median = classQuantiles(revenus, 0.5)
    const povertyRate = rateBelowThreshold(revenus, 0.6 * median)

    return {
      livingStandardGini: gini,
      povertyRate,
      realMedianLivingStandard: median,
      medianPurchasingPower: median > 0 ? (100 * median) / medianReference : 0,
    }
  }

  /**
   * Calcule Gini, médian et pauvreté FGT0 sur la MÊME distribution reclassée.
   * Les moyennes de classes sont les représentants de 0,1 % de population ; Q(p) est interpolé
   * linéairement entre elles. Cette unification évite les tris indépendants de moyennes et de bornes.
   */
  function computeDistributionIndicators(
    moyennes: readonly number[],
    medianReference: number,
  ): DistributionIndicators {
    const n = moyennes.length
    if (!Number.isFinite(medianReference) || medianReference <= 0) {
      throw new Error('Référence médiane invalide pour le calcul du pouvoir d’achat')
    }
    if (n < 2 || moyennes.some((v) => !Number.isFinite(v) || v < 0)) {
      throw new Error('Distribution invalide : au moins deux revenus finis et positifs sont requis')
    }
    const revenus = [...moyennes].sort((a, b) => a - b)
    return computeDistributionIndicatorsFromSorted(revenus, medianReference)
  }

  const DISTRIBUTION_2024 = buildInitialDistribution()
  const DISTRIBUTION_2026 = scaleDistribution(DISTRIBUTION_2024, PRICE_FACTOR_2026_OVER_2024)
  const MEDIAN_REEL_2026 = classDistributionMedian(DISTRIBUTION_2026.averages)

  /** Interpolation continue entre les centres de déciles, sans saut artificiel à D1/D2, etc. */
  function interpolateDeciles(valeurs: readonly number[], q: number): number {
    const x = clamp(q, 0, 1) * 10 - 0.5
    const first = valeurs[0]
    const last = valeurs[valeurs.length - 1]
    if (first === undefined || last === undefined) throw new Error('Déciles vides')
    if (x <= 0) return first
    if (x >= valeurs.length - 1) return last
    const i = Math.floor(x)
    const f = x - i
    const v0 = valeurs[i]
    const v1 = valeurs[i + 1]
    if (v0 === undefined || v1 === undefined) throw new Error('Déciles invalides')
    return v0 + (v1 - v0) * f
  }

  function componentShare(composante: DistributionComponent, q: number): number {
    const c = LIVING_STANDARD_COMPOSITION_2021
    const part = (valeurs: readonly number[]) => interpolateDeciles(valeurs, q) / 100
    switch (composante) {
      case 'salaires':
        return part(c.salaires)
      case 'pensions':
        return part(c.pensions)
      case 'allocations_chomage':
        return part(c.allocations_chomage)
      case 'minima_sociaux':
        return part(c.minima_sociaux)
      case 'prestations_logement':
        return part(c.prestations_logement)
      case 'prestations_familiales':
        return part(c.prestations_familiales)
      case 'prime_activite':
        return part(c.prime_activite)
      case 'prestations_sociales':
        return (
          part(c.minima_sociaux) +
          part(c.prestations_logement) +
          part(c.prestations_familiales) +
          part(c.prime_activite)
        )
      case 'minima_sociaux_chomage':
        return part(c.minima_sociaux) + part(c.allocations_chomage)
      case 'prestations_familiales_prime_activite':
        return part(c.prestations_familiales) + part(c.prime_activite)
      case 'revenus_patrimoine':
        return part(c.revenus_patrimoine)
      case 'revenus_independants':
        return part(c.revenus_independants)
      case 'prelevements_menages':
        return -part(c.csg_crds) - part(c.ir_patrimoine)
      case 'ir_patrimoine':
        return -part(c.ir_patrimoine)
      case 'uniforme':
        return 1
    }
  }

  function inPercentile(q: number, min: number, max: number): boolean {
    return q >= min && (q < max || (max === 1 && q <= 1))
  }

  function flowWeight(
    flux: Pick<DistributionFlow, 'component' | 'minPercentile' | 'maxPercentile'>,
    q: number,
  ): number {
    if (!inPercentile(q, flux.minPercentile, flux.maxPercentile)) return 0
    if (flux.component === 'uniforme') return 1
    return (
      componentShare(flux.component, q) *
      interpolateDeciles(DECILE_AVERAGES_2024, q)
    )
  }

  const flowNormalizedWeightsCache = new Map<string, Float64Array | null>()

  /** Vecteur pré-normalisé `(n * poids_i) / total` mis en cache par `(component, min, max)`. */
  function getNormalizedFlowWeights(
    flux: Pick<DistributionFlow, 'component' | 'minPercentile' | 'maxPercentile'>,
  ): Float64Array | null {
    const key = `${flux.component}|${flux.minPercentile}|${flux.maxPercentile}`
    const cached = flowNormalizedWeightsCache.get(key)
    if (cached !== undefined) return cached

    const n = DISTRIBUTION_CLASSES_COUNT
    const bruts = new Float64Array(n)
    let total = 0
    for (let i = 0; i < n; i++) {
      const w = flowWeight(flux, (i + 0.5) / n)
      bruts[i] = w
      total += w
    }
    if (total <= 0) {
      flowNormalizedWeightsCache.set(key, null)
      return null
    }
    const scale = n / total
    for (let i = 0; i < n; i++) {
      bruts[i] = (bruts[i] ?? 0) * scale
    }
    flowNormalizedWeightsCache.set(key, bruts)
    return bruts
  }

  /**
   * Répartit un montant en Md€ constants 2026 entre les classes, en euros par UC.
   * Le total UC est déduit du tableau ERFS 2021 puis prolongé au taux d'UC retenu. Les classes
   * restent des parts égales de personnes ; à défaut de ratio UC/personne publié par centile,
   * l'incidence suppose ce ratio constant entre classes (limite explicite du module simplifié).
   */
  function amountBreakdown(
    flux: DistributionFlow,
    annee: number,
    croissanceUc: number,
  ): number[] {
    const n = DISTRIBUTION_CLASSES_COUNT
    const normWeights = getNormalizedFlowWeights(flux)
    const result = new Array<number>(n)
    if (!normWeights) {
      result.fill(0)
      return result
    }

    const nombreUcM = ERFS_2021_CU_SCOPE_M * Math.pow(1 + croissanceUc, annee - 2021)
    const montantMoyenParUc = (flux.incomeAmountBnConst * 1_000) / nombreUcM
    for (let i = 0; i < n; i++) {
      result[i] = montantMoyenParUc * (normWeights[i] ?? 0)
    }
    return result
  }

  /** Courbe d'élasticité du revenu au SMIC, interpolée linéairement entre les estimations de Dube. */
  function minWageElasticity(q: number): number {
    const courbe = DUBE_MIN_WAGE_INCIDENCE_CURVE
    for (let i = 0; i < courbe.length - 1; i++) {
      const gauche = courbe[i]
      const droite = courbe[i + 1]
      if (gauche === undefined || droite === undefined) break
      if (q <= droite.q) {
        const part = (q - gauche.q) / (droite.q - gauche.q)
        return gauche.elasticity + (droite.elasticity - gauche.elasticity) * clamp(part, 0, 1)
      }
    }
    return 0
  }

  const UNIT_FACTORS: readonly number[] = new Array<number>(DISTRIBUTION_CLASSES_COUNT).fill(1)
  const DISTRIBUTION_2026_TOTAL_WEIGHT = DISTRIBUTION_2026.averages.reduce((s, v) => s + v, 0)
  const DECILE_AVERAGES_TOTAL_WEIGHT = DECILE_AVERAGES_2024.reduce((s, v) => s + v, 0)

  const MASSE_SALARIALE_2026 = (() => {
    const n = DISTRIBUTION_CLASSES_COUNT
    let sum = 0
    for (let i = 0; i < n; i++) {
      sum += (DISTRIBUTION_2026.averages[i] ?? 0) * componentShare('salaires', (i + 0.5) / n)
    }
    return sum / n
  })()

  const UNEMPLOYMENT_BASE_WEIGHTS = (() => {
    const n = DISTRIBUTION_CLASSES_COUNT
    const weights = new Float64Array(n)
    let total = 0
    for (let i = 0; i < n; i++) {
      const w =
        (DISTRIBUTION_2026.averages[i] ?? 0) *
        componentShare('allocations_chomage', (i + 0.5) / n)
      weights[i] = w
      total += w
    }
    return { weights, total }
  })()

  const MIN_WAGE_ELASTICITIES = (() => {
    const n = DISTRIBUTION_CLASSES_COUNT
    const arr = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      arr[i] = minWageElasticity((i + 0.5) / n)
    }
    return arr
  })()

  const energySensitivitiesCache = new Map<
    number,
    { deciles: readonly number[]; classes: Float64Array }
  >()

  function getEnergySensitivityEntry(ratioBasHaut: number): {
    deciles: readonly number[]
    classes: Float64Array
  } {
    const cached = energySensitivitiesCache.get(ratioBasHaut)
    if (cached) return cached

    const brutes = Array.from(
      { length: 10 },
      (_, d) => ratioBasHaut + (1 - ratioBasHaut) * (d / 9),
    )
    const moyenne =
      brutes.reduce((s, v, d) => s + v * (DECILE_AVERAGES_2024[d] ?? 0), 0) /
      DECILE_AVERAGES_TOTAL_WEIGHT
    const deciles = brutes.map((v) => v / moyenne)

    const n = DISTRIBUTION_CLASSES_COUNT
    const classes = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      classes[i] = interpolateDeciles(deciles, (i + 0.5) / n)
    }
    const entry = { deciles, classes }
    energySensitivitiesCache.set(ratioBasHaut, entry)
    return entry
  }

  /** Sensibilités énergie normalisées par les revenus moyens des déciles (proxy des poids de consommation). */
  function energySensitivities(ratioBasHaut: number): readonly number[] {
    return getEnergySensitivityEntry(ratioBasHaut).deciles
  }

  /**
   * Facteurs différentiels d'énergie, normalisés pour préserver le revenu moyen pondéré.
   * Le canal commun d'IPC porte le choc moyen ; ce facteur ne fait que le répartir entre classes.
   */
  function normalizedEnergyFactors(
    chocEnergie: number,
    ratioBasHaut: number,
  ): readonly number[] {
    const choc = Math.max(0.01, chocEnergie)
    if (Math.abs(choc - 1) < 1e-12) return UNIT_FACTORS

    const { classes: sensibilitesClasses } = getEnergySensitivityEntry(ratioBasHaut)
    const n = DISTRIBUTION_CLASSES_COUNT
    const baseAverages = DISTRIBUTION_2026.averages
    const bruts = new Array<number>(n)
    let weightedSum = 0
    for (let i = 0; i < n; i++) {
      const v = Math.pow(choc, -((sensibilitesClasses[i] ?? 1) - 1))
      bruts[i] = v
      weightedSum += v * (baseAverages[i] ?? 0)
    }
    const invMoyennePonderee = DISTRIBUTION_2026_TOTAL_WEIGHT / weightedSum
    for (let i = 0; i < n; i++) {
      bruts[i] = (bruts[i] ?? 0) * invMoyennePonderee
    }
    return bruts
  }



  const SOUS_TYPES_HORS_PRIX = new Set(['fraude', 'ttf', 'mutuelles', 'regularisation', 'contribution_ue'])

  /** Selon le produit, puis le sens du montant (jamais selon une étiquette). */
  function defaultPassthrough(mesure: ProgramMeasure): number {
    if (mesure.energyTax) return ENERGY_TAX_PASSTHROUGH
    return mesure.fullYearAmount < 0 ? TAX_CUT_PASSTHROUGH : TAX_HIKE_PASSTHROUGH
  }

  /** Choc de prix d’une mesure : part répercutée et incidence propre à l’énergie. */
  function measurePriceRule(
    mesure: ProgramMeasure,
  ): Pick<MeasureDistributionRule, 'cpiPricePassthrough' | 'energyPriceShock'> {
    const taxeConso =
      mesure.category === 'recettes_conso_ecolo_fraude' &&
      !SOUS_TYPES_HORS_PRIX.has(mesure.subType ?? '')
    if (!taxeConso) {
      return {
        cpiPricePassthrough: mesure.cpiPricePassthrough ?? 0,
        energyPriceShock: mesure.energyPriceShock ?? false,
      }
    }
    return {
      cpiPricePassthrough: mesure.cpiPricePassthrough ?? defaultPassthrough(mesure),
      energyPriceShock: mesure.energyPriceShock ?? mesure.energyTax ?? false,
    }
  }



  /** Règles communes de ciblage, avec surcharge explicite possible sur chaque mesure. */
  function measureDistributionRule(mesure: ProgramMeasure): MeasureDistributionRule {
    let flux: IncomeFlowRule | null = null
    const personnalise = mesure.distributionTargeting

    const creerFlux = (
      composante: DistributionComponent,
      centileMin = 0,
      centileMax = 1,
      partRevenuDisponible = 1,
    ): IncomeFlowRule => ({
      component: personnalise?.component ?? composante,
      minPercentile: personnalise?.minPercentile ?? centileMin,
      maxPercentile: personnalise?.maxPercentile ?? centileMax,
      disposableIncomeShare:
        personnalise?.disposableIncomeShare ?? partRevenuDisponible,
    })

    switch (mesure.category) {
      case 'transferts_menages':
        flux = creerFlux('prestations_sociales')
        break
      case 'retraites_pensions':
        flux = creerFlux('pensions')
        break
      case 'impots_menages_travail':
        flux = creerFlux('prelevements_menages')
        break
      case 'impots_capital_patrimoine':
        flux = creerFlux(
          'ir_patrimoine',
          mesure.subType === 'holdings_successions' ? 0.9 : 0,
        )
        break
      case 'fraude_efficience':
        if (mesure.subType === 'economies_immigration') {
          flux = creerFlux(
            'prestations_sociales',
            0,
            1,
            IMMIGRATION_SAVINGS_CASH_SHARE,
          )
        }
        break
      case 'conso_publique_hausse':
      case 'conso_publique_baisse':
      case 'cotisations_cout_travail':
        // Pas de transfert monétaire direct inventé : services publics et cotisations patronales
        // n'ont pas de ventilation ménage sourcée dans les données. Leurs canaux macro restent actifs.
        break
      default:
        // Investissement, aides aux entreprises, impôts de production, etc. : canaux macro uniquement.
        break
    }

    if (personnalise && !flux) {
      flux = creerFlux(personnalise.component)
    }

    if (flux) {
      if (
        flux.minPercentile < 0 ||
        flux.maxPercentile > 1 ||
        flux.minPercentile >= flux.maxPercentile ||
        flux.disposableIncomeShare < 0 ||
        flux.disposableIncomeShare > 1
      ) {
        throw new Error(`Ciblage distributionnel invalide pour la mesure ${mesure.id}`)
      }
    }

    const { cpiPricePassthrough, energyPriceShock } = measurePriceRule(mesure)

    if (cpiPricePassthrough < 0 || cpiPricePassthrough > 1) {
      throw new Error(`Transmission prix invalide pour la mesure ${mesure.id}`)
    }
    if (flux && cpiPricePassthrough !== 0) {
      throw new Error(
        `Double compte revenu/prix à ventiler explicitement pour la mesure ${mesure.id}`,
      )
    }

    return { incomeFlows: flux, cpiPricePassthrough: cpiPricePassthrough, energyPriceShock: energyPriceShock }
  }





  /**
   * Décompose les effets des canaux distributionnels par classe AVANT le reclassement final (.sort()).
   * Utilisé par le simulateur individuel de foyer.
   */
  function decomposeDistributionAtPoint({
    point,
    base,
    base2026,
    distributionFlows = [],
    targetMinWagePct = 0,
    cumulativeEnergyShockIndex = 1,
    options,
  }: PointDistributionContext): PointDistributionBreakdown {
    const parametres: DistributionParameters = {
      ...CENTRAL_DISTRIBUTION_PARAMS,
      ...options?.distribution,
    }
    const n = DISTRIBUTION_CLASSES_COUNT
    const anneesDepuis2026 = point.year - base2026.year
    const indiceUc = Math.pow(1 + parametres.cuGrowth, anneesDepuis2026)
    const indiceRevenuBase = base.realGdp / base2026.realGdp / indiceUc
    const ratioPotentiel = Math.pow(
      point.potentialGdp / base.potentialGdp,
      parametres.potentialPassThrough,
    )
    const ratioPrix = Math.pow(
      base.cpiIndex / point.cpiIndex,
      1 - parametres.priceDeviationIndexation,
    )
    const facteurCommun = indiceRevenuBase * ratioPotentiel * ratioPrix
    const facteursEnergie = normalizedEnergyFactors(
      Math.max(0.01, cumulativeEnergyShockIndex),
      parametres.energyInflationLowHighRatio,
    )
    const isUnitEnergy = facteursEnergie === UNIT_FACTORS

    const baseAverages = DISTRIBUTION_2026.averages
    const moyennes = new Array<number>(n)
    if (isUnitEnergy) {
      for (let i = 0; i < n; i++) moyennes[i] = (baseAverages[i] ?? 0) * facteurCommun
    } else {
      for (let i = 0; i < n; i++) {
        moyennes[i] =
          (baseAverages[i] ?? 0) * facteurCommun * (facteursEnergie[i] ?? 1)
      }
    }

    const chocChomageParUc = new Array<number>(n).fill(0)
    const deltaChomage = point.iloUnemployment - base.iloUnemployment
    if (Math.abs(deltaChomage) > 1e-12) {
      const baseWeights = UNEMPLOYMENT_BASE_WEIGHTS.weights
      let totalPoidsChomage = UNEMPLOYMENT_BASE_WEIGHTS.total
      if (!isUnitEnergy) {
        totalPoidsChomage = 0
        for (let i = 0; i < n; i++) {
          totalPoidsChomage += (baseWeights[i] ?? 0) * (facteursEnergie[i] ?? 1)
        }
      }
      if (totalPoidsChomage > 0) {
        const perteMoyenneNette =
          (deltaChomage / 100) *
          MASSE_SALARIALE_2026 *
          indiceRevenuBase *
          ratioPotentiel *
          ratioPrix *
          (1 - parametres.unemploymentShockAbsorption)
        const coef = (-perteMoyenneNette * n) / totalPoidsChomage
        if (isUnitEnergy) {
          for (let i = 0; i < n; i++) {
            const choc = coef * (baseWeights[i] ?? 0)
            chocChomageParUc[i] = choc
            moyennes[i] = (moyennes[i] ?? 0) + choc
          }
        } else {
          for (let i = 0; i < n; i++) {
            const choc = coef * (baseWeights[i] ?? 0) * (facteursEnergie[i] ?? 1)
            chocChomageParUc[i] = choc
            moyennes[i] = (moyennes[i] ?? 0) + choc
          }
        }
      }
    }

    const facteursSmic = new Array<number>(n).fill(1)
    if (Math.abs(targetMinWagePct) > 1e-12) {
      const scaleLogSmic = parametres.minWageIncidenceScale * Math.log1p(targetMinWagePct / 100)
      for (let i = 0; i < n; i++) {
        const facteur = Math.exp(scaleLogSmic * (MIN_WAGE_ELASTICITIES[i] ?? 0))
        facteursSmic[i] = facteur
        moyennes[i] = (moyennes[i] ?? 0) * facteur
      }
    }

    const fluxAjouts: number[][] = []
    if (distributionFlows.length > 0) {
      const nombreUcM = ERFS_2021_CU_SCOPE_M * Math.pow(1 + parametres.cuGrowth, point.year - 2021)
      const invNombreUcM = 1_000 / nombreUcM
      for (const flux of distributionFlows) {
        if (Math.abs(flux.incomeAmountBnConst) < 1e-12) continue
        const normWeights = getNormalizedFlowWeights(flux)
        const ajout = new Array<number>(n)
        if (!normWeights) {
          ajout.fill(0)
        } else {
          const montantMoyenParUc = flux.incomeAmountBnConst * invNombreUcM
          for (let i = 0; i < n; i++) {
            const v = montantMoyenParUc * (normWeights[i] ?? 0)
            ajout[i] = v
            moyennes[i] = (moyennes[i] ?? 0) + v
          }
        }
        fluxAjouts.push(ajout)
      }
    }

    for (let i = 0; i < n; i++) {
      const m = moyennes[i]
      if (m !== undefined && m < 0) moyennes[i] = 0
    }

    return {
      baselineIncomeIndex: indiceRevenuBase,
      potentialRatio: ratioPotentiel,
      priceRatio: ratioPrix,
      commonFactor: facteurCommun,
      energyFactors: facteursEnergie,
      unemploymentShockPerCu: chocChomageParUc,
      minWageFactors: facteursSmic,
      addedFlows: fluxAjouts,
      finalAverages: moyennes,
    }
  }

  /**
   * Chemin rapide sans allocations intermédiaires (`addedFlows`, `chocChomageParUc`, `facteursSmic`)
   * produisant exactement les mêmes classes reclassées que `decomposeDistributionAtPoint`.
   */
  function distributionClassesAtPoint({
    point,
    base,
    base2026,
    distributionFlows = [],
    targetMinWagePct = 0,
    cumulativeEnergyShockIndex = 1,
    options,
  }: PointDistributionContext): number[] {
    const parametres: DistributionParameters = {
      ...CENTRAL_DISTRIBUTION_PARAMS,
      ...options?.distribution,
    }
    const n = DISTRIBUTION_CLASSES_COUNT
    const anneesDepuis2026 = point.year - base2026.year
    const indiceUc = Math.pow(1 + parametres.cuGrowth, anneesDepuis2026)
    const indiceRevenuBase = base.realGdp / base2026.realGdp / indiceUc
    const ratioPotentiel = Math.pow(
      point.potentialGdp / base.potentialGdp,
      parametres.potentialPassThrough,
    )
    const ratioPrix = Math.pow(
      base.cpiIndex / point.cpiIndex,
      1 - parametres.priceDeviationIndexation,
    )
    const facteurCommun = indiceRevenuBase * ratioPotentiel * ratioPrix
    const facteursEnergie = normalizedEnergyFactors(
      Math.max(0.01, cumulativeEnergyShockIndex),
      parametres.energyInflationLowHighRatio,
    )
    const isUnitEnergy = facteursEnergie === UNIT_FACTORS

    const baseAverages = DISTRIBUTION_2026.averages
    const moyennes = new Array<number>(n)
    if (isUnitEnergy) {
      for (let i = 0; i < n; i++) moyennes[i] = (baseAverages[i] ?? 0) * facteurCommun
    } else {
      for (let i = 0; i < n; i++) {
        moyennes[i] =
          (baseAverages[i] ?? 0) * facteurCommun * (facteursEnergie[i] ?? 1)
      }
    }

    const deltaChomage = point.iloUnemployment - base.iloUnemployment
    if (Math.abs(deltaChomage) > 1e-12) {
      const baseWeights = UNEMPLOYMENT_BASE_WEIGHTS.weights
      let totalPoidsChomage = UNEMPLOYMENT_BASE_WEIGHTS.total
      if (!isUnitEnergy) {
        totalPoidsChomage = 0
        for (let i = 0; i < n; i++) {
          totalPoidsChomage += (baseWeights[i] ?? 0) * (facteursEnergie[i] ?? 1)
        }
      }
      if (totalPoidsChomage > 0) {
        const perteMoyenneNette =
          (deltaChomage / 100) *
          MASSE_SALARIALE_2026 *
          indiceRevenuBase *
          ratioPotentiel *
          ratioPrix *
          (1 - parametres.unemploymentShockAbsorption)
        const coef = (-perteMoyenneNette * n) / totalPoidsChomage
        if (isUnitEnergy) {
          for (let i = 0; i < n; i++) {
            moyennes[i] = (moyennes[i] ?? 0) + coef * (baseWeights[i] ?? 0)
          }
        } else {
          for (let i = 0; i < n; i++) {
            moyennes[i] =
              (moyennes[i] ?? 0) +
              coef * (baseWeights[i] ?? 0) * (facteursEnergie[i] ?? 1)
          }
        }
      }
    }

    if (Math.abs(targetMinWagePct) > 1e-12) {
      const scaleLogSmic = parametres.minWageIncidenceScale * Math.log1p(targetMinWagePct / 100)
      for (let i = 0; i < n; i++) {
        moyennes[i] =
          (moyennes[i] ?? 0) * Math.exp(scaleLogSmic * (MIN_WAGE_ELASTICITIES[i] ?? 0))
      }
    }

    if (distributionFlows.length > 0) {
      const nombreUcM = ERFS_2021_CU_SCOPE_M * Math.pow(1 + parametres.cuGrowth, point.year - 2021)
      const invNombreUcM = 1_000 / nombreUcM
      for (const flux of distributionFlows) {
        if (Math.abs(flux.incomeAmountBnConst) < 1e-12) continue
        const normWeights = getNormalizedFlowWeights(flux)
        if (!normWeights) continue
        const montantMoyenParUc = flux.incomeAmountBnConst * invNombreUcM
        for (let i = 0; i < n; i++) {
          moyennes[i] = (moyennes[i] ?? 0) + montantMoyenParUc * (normWeights[i] ?? 0)
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const m = moyennes[i]
      if (m !== undefined && m < 0) moyennes[i] = 0
    }
    return moyennes.sort((a, b) => a - b)
  }

  /** Applique les canaux puis calcule les indicateurs sur les classes reclassées. */
  function applyDistributionAtPoint(
    contexte: PointDistributionContext,
  ): AnnualPoint {
    const classes = distributionClassesAtPoint(contexte)
    return {
      ...contexte.point,
      ...computeDistributionIndicatorsFromSorted(classes, MEDIAN_REEL_2026),
    }
  }

  /** Valeur du médian real 2026 issue du nowcast, utile aux tests et à la documentation. */
  function realMedianNowcast2026(): number {
    return MEDIAN_REEL_2026
  }

  /** Distribution 2024 non mise à l'échelle, pour les tests de calibration indépendants. */
  function erfs2024Distribution(): QuantileDistribution {
    return {
      averages: [...DISTRIBUTION_2024.averages],
      bounds: [...DISTRIBUTION_2024.bounds],
    }
  }

  /** Distribution 2026 nowcastée (euros constants 2026), pour le positionnement des foyers. */
  function erfs2026Distribution(): QuantileDistribution {
    return {
      averages: [...DISTRIBUTION_2026.averages],
      bounds: [...DISTRIBUTION_2026.bounds],
    }
  }

  /** Référence médiane 2024 pour les tests d'invariance d'échelle. */
  const MEDIAN_REFERENCE_ERFS_2024 = MEDIAN_LIVING_STANDARD_2024

  return {
    normalCdf,
    normalQuantile,
    quantileDistribution2024: distribution2024Quantile,
    buildInitialDistribution: buildInitialDistribution,
    distributionAEchelle: scaleDistribution,
    medianeDistributionClasses: classDistributionMedian,
    computeDistributionIndicators: computeDistributionIndicators,
    interpolerDeciles: interpolateDeciles,
    partComposante: componentShare,
    repartitionMontant: amountBreakdown,
    elasticiteSmic: minWageElasticity,
    sensibilitesEnergie: energySensitivities,
    facteursEnergieNormalises: normalizedEnergyFactors,
    regleDistributionMesure: measureDistributionRule,
    decomposeDistributionAtPoint: decomposeDistributionAtPoint,
    classesDistributionAuPoint: distributionClassesAtPoint,
    applyDistributionAtPoint: applyDistributionAtPoint,
    medianReelNowcast2026: realMedianNowcast2026,
    distributionErfs2024: erfs2024Distribution,
    distributionErfs2026: erfs2026Distribution,
    MEDIAN_REFERENCE_ERFS_2024
  }
}

export type DistributionModule = ReturnType<typeof createDistributionModule>
