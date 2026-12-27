/**
 * Échelles de notation : interpolation linéaire entre deux repères fixes, indépendants des candidats.
 * Les repères donnent la pente, ce ne sont pas des bornes : au-delà, la note passe sous 0 ou dépasse
 * 100, de sorte que chaque point de déficit ou de dette supplémentaire coûte toujours autant.
 */
export interface ScoringScale {
  /** Valeur notée 0 : une graduation, pas un plancher. */
  readonly zeroBenchmark: number
  /** Valeur notée 100 : une graduation, pas un plafond. */
  readonly hundredBenchmark: number
  readonly baselineLabel: string
}

export type ElementaryCriterion =
  | 'growth'
  | 'unemployment'
  | 'deficit'
  | 'debt'
  | 'gini'
  | 'poverty'
  | 'purchasingPower'

/**
 * - Croissance : −1,0 %/an (0) à +2,5 %/an (100, forte expansion soutenue)
 * - Chômage BIT : 11,5 % (0, chômage de masse) à 4,5 % (100, plein emploi frictionnel OCDE)
 * - Déficit public : 8,0 % PIB (0) à 0,0 % PIB (100, équilibre budgétaire ; 3 % Maastricht = 62,5)
 * - Dette publique : 160 % PIB (0) à 60 % PIB (100, critère de Maastricht)
 * - Gini : 0,45 (0, inégalités très élevées) à 0,20 (100, inégalités faibles)
 * - Pauvreté relative : 25 % (0) à 5 % (100)
 * - Pouvoir d’achat médian : indice 90 (0) à 110 (100), base 100 en 2026
 * Hors équilibre budgétaire et critère de Maastricht, ces repères sont des conventions de notation,
 * pas des seuils optimaux estimés.
 */
export const OBJECTIVE_RANKING_SCALES: Readonly<Record<ElementaryCriterion, ScoringScale>> = {
  growth: {
    zeroBenchmark: -1.0,
    hundredBenchmark: 2.5,
    baselineLabel: 'de −1,0 %/an à +2,5 %/an',
  },
  unemployment: {
    zeroBenchmark: 11.5,
    hundredBenchmark: 4.5,
    baselineLabel: 'de 11,5 % à 4,5 % (plein emploi)',
  },
  deficit: {
    zeroBenchmark: 8.0,
    hundredBenchmark: 0.0,
    baselineLabel: 'de 8,0 % à 0,0 % du PIB (équilibre)',
  },
  debt: {
    zeroBenchmark: 160.0,
    hundredBenchmark: 60.0,
    baselineLabel: 'de 160 % à 60 % du PIB (Maastricht)',
  },
  gini: {
    zeroBenchmark: 0.45,
    hundredBenchmark: 0.2,
    baselineLabel: 'de 0,45 à 0,20 (convention de notation, pas un optimum estimé)',
  },
  poverty: {
    zeroBenchmark: 25.0,
    hundredBenchmark: 5.0,
    baselineLabel: 'de 25 % à 5 % de pauvreté relative (convention de notation)',
  },
  purchasingPower: {
    zeroBenchmark: 90.0,
    hundredBenchmark: 110.0,
    baselineLabel: 'd’un indice 90 à 110, base 100 en 2026 (convention de notation)',
  },
}

/** Écart du PIB potentiel en 2035 à la trajectoire sans réforme (%). */
export const POTENTIAL_GDP_SCALE: ScoringScale = {
  zeroBenchmark: -3.0,
  hundredBenchmark: 4.0,
  baselineLabel: 'de −3,0 % à +4,0 % de PIB potentiel cumulé en 2035',
}

/** Variation du taux de chômage entre 2026 et 2035 (points). */
export const UNEMPLOYMENT_CHANGE_SCALE: ScoringScale = {
  zeroBenchmark: 1.5,
  hundredBenchmark: -2.5,
  baselineLabel: 'de +1,5 pt à −2,5 pts par rapport au socle 2026',
}

export function scoreOnScale(valeur: number, computeScale: ScoringScale): number {
  return ((valeur - computeScale.zeroBenchmark) / (computeScale.hundredBenchmark - computeScale.zeroBenchmark)) * 100
}
