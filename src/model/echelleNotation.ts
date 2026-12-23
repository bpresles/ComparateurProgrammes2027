/**
 * Échelles de notation : interpolation linéaire entre deux repères fixes, indépendants des candidats.
 * Les repères donnent la pente, ce ne sont pas des bornes : au-delà, la note passe sous 0 ou dépasse
 * 100, de sorte que chaque point de déficit ou de dette supplémentaire coûte toujours autant.
 */
export interface EchelleNotation {
  /** Valeur notée 0 : une graduation, pas un plancher. */
  readonly repereZero: number
  /** Valeur notée 100 : une graduation, pas un plafond. */
  readonly repereCent: number
  readonly labelReference: string
}

export type CritereElementaire =
  | 'croissance'
  | 'chomage'
  | 'deficit'
  | 'dette'
  | 'gini'
  | 'pauvrete'
  | 'pouvoirAchat'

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
export const ECHELLES_OBJECTIVES_CLASSEMENT: Readonly<Record<CritereElementaire, EchelleNotation>> = {
  croissance: {
    repereZero: -1.0,
    repereCent: 2.5,
    labelReference: 'de −1,0 %/an à +2,5 %/an',
  },
  chomage: {
    repereZero: 11.5,
    repereCent: 4.5,
    labelReference: 'de 11,5 % à 4,5 % (plein emploi)',
  },
  deficit: {
    repereZero: 8.0,
    repereCent: 0.0,
    labelReference: 'de 8,0 % à 0,0 % du PIB (équilibre)',
  },
  dette: {
    repereZero: 160.0,
    repereCent: 60.0,
    labelReference: 'de 160 % à 60 % du PIB (Maastricht)',
  },
  gini: {
    repereZero: 0.45,
    repereCent: 0.2,
    labelReference: 'de 0,45 à 0,20 (convention de notation, pas un optimum estimé)',
  },
  pauvrete: {
    repereZero: 25.0,
    repereCent: 5.0,
    labelReference: 'de 25 % à 5 % de pauvreté relative (convention de notation)',
  },
  pouvoirAchat: {
    repereZero: 90.0,
    repereCent: 110.0,
    labelReference: 'd’un indice 90 à 110, base 100 en 2026 (convention de notation)',
  },
}

/** Écart du PIB potentiel en 2035 à la trajectoire sans réforme (%). */
export const ECHELLE_PIB_POTENTIEL: EchelleNotation = {
  repereZero: -3.0,
  repereCent: 4.0,
  labelReference: 'de −3,0 % à +4,0 % de PIB potentiel cumulé en 2035',
}

/** Variation du taux de chômage entre 2026 et 2035 (points). */
export const ECHELLE_EVOLUTION_CHOMAGE: EchelleNotation = {
  repereZero: 1.5,
  repereCent: -2.5,
  labelReference: 'de +1,5 pt à −2,5 pts par rapport au socle 2026',
}

export function noterSurEchelle(valeur: number, echelle: EchelleNotation): number {
  return ((valeur - echelle.repereZero) / (echelle.repereCent - echelle.repereZero)) * 100
}
