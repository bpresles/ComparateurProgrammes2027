import type { ParametresDistribution } from '../model/types'
import { SOCLE_2026 } from './baseline'

/**
 * Socle distributionnel observé, principalement ERFS 2024 et décomposition ERFS 2021.
 * Zéro logique de simulation ici : les équations sont dans src/model/distribution.ts.
 *
 * Sources primaires :
 * - https://www.insee.fr/fr/statistiques/9019316 (médian, pauvreté, Gini et champ 2024)
 * - https://www.insee.fr/fr/statistiques/2416808 (seuils de déciles et C95)
 * - https://www.insee.fr/fr/statistiques/2417897 (moyennes par décile)
 * - https://www.insee.fr/fr/statistiques/2491918 (parts de masse et Gini)
 * - https://www.insee.fr/fr/statistiques/7941377 (composition du niveau de vie en 2021)
 */

export const NB_CLASSES_DISTRIBUTION = 1000

/** Champ ERFS 2024 : France métropolitaine, logement ordinaire, hors étudiants et revenus négatifs. */
export const POPULATION_CHAMP_ERFS_2024_M = 63.8

/**
 * Nombre d'UC déduit du tableau INSEE ERFS 2021 « Répartition des ménages, leurs revenus et
 * niveau de vie, selon la taille du ménage » (T05) : pour chaque taille, UC = revenu disponible
 * moyen du ménage / niveau de vie moyen des individus, puis somme pondérée par le nombre de ménages.
 * Le tableau porte sur 29,143 M ménages ; le résultat est un nowcast de champ, pas un total UC publié.
 * Source : https://www.insee.fr/fr/statistiques/fichier/7766287/irsocerfs2021_t05.xlsx
 */
const MENAGES_ERFS_2021_POUR_UC = [
  { menagesM: 11.165, revenuDisponibleMoyen: 23_820, niveauVieMoyen: 23_820 },
  { menagesM: 9.263, revenuDisponibleMoyen: 43_880, niveauVieMoyen: 29_390 },
  { menagesM: 3.753, revenuDisponibleMoyen: 51_680, niveauVieMoyen: 27_280 },
  { menagesM: 3.36, revenuDisponibleMoyen: 62_280, niveauVieMoyen: 27_740 },
  { menagesM: 1.153, revenuDisponibleMoyen: 61_960, niveauVieMoyen: 23_490 },
  { menagesM: 0.449, revenuDisponibleMoyen: 57_070, niveauVieMoyen: 17_980 },
] as const

export const NB_UC_CHAMP_ERFS_2021_M = MENAGES_ERFS_2021_POUR_UC.reduce(
  (somme, m) =>
    somme + m.menagesM * (m.revenuDisponibleMoyen / m.niveauVieMoyen),
  0,
)

export const NIVEAU_VIE_MEDIAN_2024 = 26_740
export const GINI_NIVEAU_VIE_2024 = 0.302
export const TAUX_PAUVRETE_2024 = 15.4

/** Seuils D1 à D9, en euros 2024 constants. */
export const SEUILS_DECILES_2024 = [
  13_970, 17_700, 20_980, 23_880, 26_740, 29_880, 33_680, 38_780, 48_580,
] as const

/** 95e centile, utilisé avec D9 et la moyenne du dernier décile pour calibrer la queue supérieure. */
export const CENTILE_95_NIVEAU_VIE_2024 = 61_220

/** Niveau de vie moyen de chacun des dix déciles, en euros 2024 constants. */
export const MOYENNES_DECILES_2024 = [
  9_960, 15_890, 19_400, 22_430, 25_310, 28_290, 31_670, 36_040, 43_010, 76_970,
] as const

/** IPC : 2025 = +0,9 %, 2026 = +2,6 %. Le nowcast 2026 reconduit la distribution réelle 2024. */
export const FACTEUR_PRIX_2026_SUR_2024 = 1.009 * 1.026

/** Part de la consommation finale des ménages dans le PIB, utilisée pour convertir un choc de taxe en prix. */
export const PART_CONSOMMATION_MENAGES_PIB = 0.55
export const CONSOMMATION_MENAGES_2026_MD =
  SOCLE_2026.pibNominalMd * PART_CONSOMMATION_MENAGES_PIB

/** Benzarti & Carloni (2019) : 9,7 % à un mois et 13,6 % pour les consommateurs à 30 mois. */
export const TRANSMISSION_TVA_IMMEDIATE = 0.097
export const TRANSMISSION_TVA_LONG_TERME = 0.136

/**
 * Part d’une taxe à la consommation répercutée sur les prix : HYPOTHÈSES du comparateur, choisies
 * selon le produit puis le sens du montant, à l’identique pour tous les programmes.
 * - Énergie, hausse comme baisse : études sur les remises sur les carburants de 2022, lues en résumé ;
 *   l’extension à l’électricité et aux hausses n’est pas établie.
 * - Autres taxes, hausse : 80 % (Insee Analyses n° 43, 2019).
 * - Autres taxes, baisse : 80 % ÷ 2 (Benzarti, Carloni, Harju & Kosonen, JPE 2020), calcul du comparateur.
 * La part non répercutée est conservée par les entreprises : elle n’entre dans aucun revenu des ménages.
 */
export const TRANSMISSION_TAXE_ENERGIE = 0.9
export const TRANSMISSION_TAXE_HAUSSE = 0.8
export const TRANSMISSION_TAXE_BAISSE = 0.4
/** Fourchette publiée à la baisse (hors énergie) : de la réforme française de la restauration à 100 %. */
export const FOURCHETTE_TRANSMISSION_BAISSE = { bas: TRANSMISSION_TVA_LONG_TERME, haut: 1 } as const

/**
 * Faute de ventilation officielle espèces/nature des économies liées à l'immigration,
 * la moitié est traitée comme revenu monétaire dans le scénario central (sensibilité 0–100 %).
 */
export const PART_ESPECES_ECONOMIES_IMMIGRATION = 0.5

export const PARAMETRES_DISTRIBUTION_CENTRAUX: ParametresDistribution = {
  /** Prolongation de la tendance INSEE 2010–2024 du nombre d'UC, pas une projection officielle. */
  croissanceUc: 0.006,
  /** Moyenne UE estimée par Dolls, Fuest & Peichl (2012) pour un choc de chômage. */
  absorptionChocChomage: 0.47,
  /** Ratio bas/haut calé sur les pertes énergie-alimentation INSEE 2022 et le bouclier OFCE 2023. */
  ratioInflationEnergieBasHaut: 2.5,
  /** Hypothèse neutre de transmission du PIB potentiel au revenu primaire. */
  passThroughPotentiel: 1,
  /** Courbe préférée de Dube (2019) ; 0,66 correspond à sa définition élargie du revenu. */
  echelleIncidenceSmic: 1,
  /** Les revenus sont indexés sur la baseline, pas sur les écarts de politique inflationniste. */
  indexationDeviationPrix: 0,
}

/**
 * Composition du niveau de vie par décile en 2021, en % du niveau de vie du décile.
 * Les poids de montant sont obtenus en multipliant ces parts par le revenu moyen du décile.
 * Les parts INSEE sont arrondies : leur somme varie de 99,8 à 100,8 % selon le décile. Elles sont
 * conservées telles que publiées ; chaque flux est ensuite normalisé sur son propre total de ciblage.
 */
export const COMPOSITION_NIVEAU_VIE_2021 = {
  salaires: [28.4, 45.6, 55.2, 63.1, 69.2, 70.5, 75.4, 77.3, 78.8, 73.5],
  pensions: [16.9, 25.2, 29.2, 29.0, 26.9, 28.9, 26.5, 25.8, 24.5, 16.0],
  allocations_chomage: [9.2, 6.8, 5.4, 4.5, 3.7, 2.4, 2.3, 2.0, 1.7, 1.5],
  minima_sociaux: [16.7, 7.2, 3.5, 2.0, 1.1, 0.8, 0.5, 0.4, 0.3, 0.1],
  prestations_logement: [12.8, 5.5, 2.1, 0.9, 0.5, 0.3, 0.2, 0.2, 0.1, 0.1],
  prestations_familiales: [14.7, 8.5, 5.4, 3.7, 2.8, 2.2, 1.6, 1.1, 0.7, 0.2],
  prime_activite: [3.0, 3.2, 2.4, 1.5, 0.8, 0.6, 0.3, 0.2, 0.1, 0.0],
  revenus_patrimoine: [2.5, 2.3, 2.8, 2.8, 3.0, 3.7, 4.5, 5.4, 7.6, 22.7],
  revenus_independants: [2.4, 2.5, 2.6, 2.2, 3.0, 2.8, 3.6, 4.1, 6.2, 14.7],
  csg_crds: [-4.6, -6.5, -8.0, -8.9, -9.8, -10.2, -10.8, -11.3, -11.9, -14.1],
  ir_patrimoine: [-2.0, -0.4, -0.6, -0.7, -1.4, -1.9, -3.9, -4.8, -7.3, -14.0],
} as const

/**
 * Élasticités de revenu familial au SMIC, spécification privilégiée de Dube (2019).
 * Les valeurs avant 5 % et après 40 % sont des extrapolations plates explicites.
 * L'élasticité de pauvreté américaine n'est pas utilisée : son seuil est absolu, pas relatif à 60 % du médian.
 */
export const COURBE_INCIDENCE_SMIC_DUBE: readonly { q: number; elasticite: number }[] = [
  { q: 0, elasticite: 0.27 },
  { q: 0.05, elasticite: 0.27 },
  { q: 0.1, elasticite: 0.359 },
  { q: 0.15, elasticite: 0.332 },
  { q: 0.2, elasticite: 0.15 },
  { q: 0.25, elasticite: 0.16 },
  { q: 0.3, elasticite: 0.09 },
  { q: 0.4, elasticite: 0 },
  { q: 1, elasticite: 0 },
]
