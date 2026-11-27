import type { CategorieInstrument, SensInstrument, SousTypeMesure } from '../model/types'

/**
 * Paramètres calibrés du moteur unifié sur la littérature empirique de haut niveau de preuve :
 * - Multiplicateurs dépendants du cycle (Blanchard & Leigh 2013, Ramey 2019, Guajardo-Leigh-Pescatori 2014, Mésange G2017/04) ;
 * - Rendement durable du capital productif : 2 %/an net de dépréciation (Insee, Ramey, Caselli-Feyrer), symétrique en hausse comme en coupe (FMI 2023) ;
 * - Évaluations ex post des politiques d'offre françaises (France Stratégie oct. 2023 sur ISF/PFU/IS, Carbonnier et al. 2022 sur CICE, Bozio & Wasmer 2024) ;
 * - Paradoxe du labeur sous politique BCE restrictive (Eggertsson, Ferrero & Raffo 2014) et hystérèse en récession profonde (DeLong & Summers 2012, FMI 2023) ;
 * - Asymétrie réaliste d'exécution en Scénario médian (identique pour les 5 candidats).
 * Zéro logique ici.
 */

export const SENS_CATEGORIE: Record<CategorieInstrument, SensInstrument> = {
  inv_public: 'depense',
  conso_publique_hausse: 'depense',
  conso_publique_baisse: 'depense',
  transferts_menages: 'depense',
  retraites_pensions: 'depense',
  aides_entreprises: 'depense',
  fraude_efficience: 'depense',
  impots_menages_travail: 'recette',
  impots_capital_patrimoine: 'recette',
  impots_production_is: 'recette',
  cotisations_cout_travail: 'recette',
  recettes_conso_ecolo_fraude: 'recette',
}

/**
 * Taux d'exécution symétriques en Scénario médian (appliqués aux économies de dépenses et aux hausses de recettes ;
 * en Programme à 100 %, tout vaut 1,00 ; les hausses de dépenses et baisses d'impôts coûtent 100 % dans les deux scénarios).
 */
export const TAUX_EXECUTION_MEDIAN: Record<CategorieInstrument, number> = {
  inv_public: 0.85,
  conso_publique_hausse: 1.0,
  conso_publique_baisse: 0.65,
  transferts_menages: 0.85,
  retraites_pensions: 0.85,
  aides_entreprises: 0.75,
  fraude_efficience: 0.55,
  impots_menages_travail: 0.86,
  impots_capital_patrimoine: 0.78,
  impots_production_is: 0.86,
  cotisations_cout_travail: 0.85,
  recettes_conso_ecolo_fraude: 0.82,
}

export const TAUX_EXECUTION_SOUS_TYPE_MEDIAN: Partial<Record<SousTypeMesure, number>> = {
  fraude: 0.55,
  multinationales: 0.78,
  niches_fiscales: 0.82,
  mutuelles: 0.85,
  holdings_successions: 0.82,
  capitalisation: 0.90,
  souverain_national: 1.0,
}

export const TAUX_EXECUTION_LEVIERS_MEDIAN = {
  /** Leviers dépendant d'un accord européen, BCE ou révision constitutionnelle (aligné sur primaire 60 % / gel BCE 50 %). */
  leviersInstitutionnels: 0.60,
  /** Investissement productif financé hors budget par pôle bancaire ou fonds nationaux. */
  investissementHorsApuPrive: 0.95,
  retraites: 0.85,
  marcheTravail: 0.85,
  smic: 0.90,
  regulationPrix: 0.85,
  coutsEvites: 0.95,
} as const

export type CleIrf =
  | CategorieInstrument
  | 'niches_fiscales'
  | 'mutuelles'
  | 'capitalisation'
  | 'souverain_national'
  | 'investissement_hors_apu'

/**
 * Réponses impulsionnelles en niveau (% PIB réel par +1 % PIB permanent) aux horizons tau = 0..8 (hors modulation kappa du cycle).
 * En sous-emploi fin 2026 (output gap ≈ −2 %, kappa ≈ 1,16), une coupe de dépenses publiques (conso_publique_baisse, transferts)
 * atteint un multiplicateur effectif CT de 0,90 à 1,20, cohérent avec Blanchard & Leigh (2013), Ramey (2019) et Guajardo et al. (2014).
 * À l'inverse, les baisses d'impôts capital/IS/cotisations reflètent les évaluations ex post (France Stratégie 2023, Carbonnier et al. 2022).
 */
export const TABLE_IRF: Record<CleIrf, readonly number[]> = {
  inv_public: [1.12, 1.32, 1.24, 1.14, 1.03, 0.94, 0.86, 0.80, 0.74],
  conso_publique_hausse: [0.50, 0.60, 0.50, 0.38, 0.28, 0.20, 0.14, 0.10, 0.08],
  conso_publique_baisse: [0.85, 0.95, 0.80, 0.60, 0.42, 0.28, 0.18, 0.12, 0.08],
  transferts_menages: [0.62, 0.70, 0.56, 0.40, 0.28, 0.20, 0.14, 0.10, 0.08],
  retraites_pensions: [0.48, 0.54, 0.44, 0.32, 0.22, 0.16, 0.11, 0.08, 0.06],
  aides_entreprises: [0.28, 0.34, 0.28, 0.22, 0.16, 0.12, 0.08, 0.06, 0.04],
  fraude_efficience: [0.20, 0.20, 0.15, 0.10, 0.07, 0.05, 0.04, 0.03, 0.02],
  impots_menages_travail: [-0.40, -0.45, -0.36, -0.28, -0.20, -0.15, -0.11, -0.08, -0.06],
  impots_capital_patrimoine: [-0.15, -0.18, -0.16, -0.14, -0.12, -0.10, -0.08, -0.07, -0.06],
  impots_production_is: [-0.20, -0.26, -0.28, -0.26, -0.24, -0.21, -0.18, -0.16, -0.14],
  niches_fiscales: [-0.24, -0.28, -0.24, -0.20, -0.16, -0.13, -0.10, -0.08, -0.07],
  cotisations_cout_travail: [-0.22, -0.28, -0.28, -0.26, -0.24, -0.21, -0.18, -0.16, -0.14],
  recettes_conso_ecolo_fraude: [-0.28, -0.32, -0.24, -0.18, -0.14, -0.11, -0.08, -0.06, -0.05],
  mutuelles: [-0.05, -0.05, -0.04, -0.02, -0.01, 0.0, 0.0, 0.0, 0.0],
  /** Bascule capitalisation : redirection d'une cotisation répartition (consommée par les retraités) vers épargne financière (légèrement récessif CT). */
  capitalisation: [0.20, 0.22, 0.18, 0.13, 0.09, 0.06, 0.04, 0.02, 0.0],
  souverain_national: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  investissement_hors_apu: [1.10, 1.30, 1.22, 1.12, 1.02, 0.93, 0.85, 0.79, 0.74],
}

export const COEFF_OFFRE = {
  /** Rendement durable du capital accumulé (public + filières productives) : 2 %/an net de dépréciation (symétrique si l'investissement est coupé). */
  rendementCapitalNet: 0.02,
  /** Effet offre de l'âge effectif de retraite (+0,35 % de PIB potentiel par an d'âge effectif, lissé sur ~10 ans). */
  thetaRet: 0.0035,
  lissageRetraite: 0.14,
  /** Réformes marché des biens / simplification administrative (Banque d'Espagne 2014, Cacciatore et al.). */
  thetaTrav: 0.40,
  lissageTravail: 0.22,
  /** Effet offre modéré des impôts de production domestiques (France Stratégie 2023 : compétitivité hors-prix prépondérante). */
  thetaProd: 0.25,
  lissageProd: 0.28,
  /** Effet offre très faible de la fiscalité du capital / successions (France Stratégie oct. 2023, SSB Norvège). */
  thetaCap: 0.03,
  lissageCap: 0.30,
  /** Hystérèse macroéconomique en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023). */
  hystereseParPtSousEmploi: 0.0008,
  seuilHystereseOg: -2.2,
  plafondHysterese: 0.025,
  /** Multiplicateur légèrement plus élevé en Programme à 100 % (1,45 / 1,35 ≈ 1,07). */
  bonusConfiance100: 1.07,
} as const

export const COEFF_DEMANDE = {
  kappaMin: 0.75,
  kappaMax: 1.30,
  kappaPente: 0.08,
  retroactionTaux: -0.35,
  /** Poids de la désinflation sur le taux d'intérêt réel en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014). */
  poidsDesinflationTauxReel: 0.50,
  /** Seuil de surchauffe de la demande courante (hors investissements productifs créateurs de capacités). */
  seuilSurchauffeCourante: 0.95,
  retentionApresFuite: 0.70,
  pentePhillips: 0.22,
  coutSmicInflation: 0.02,
  inflationPlancher: 0.2,
  coeffDemandeRegPrix: 0.15,
} as const

export const COEFF_TRAVAIL = {
  okun: 0.35,
  convergenceNairu: 0.22,
  coeffEmploiPublic: 0.28,
  /** Part directe nette des emplois des filières productives intensives en main-d'œuvre (cohérente avec l'ancre structurelle). */
  coeffEmploiFilieresDirect: 0.72,
  chomageMin: 3.5,
  chomageMax: 15.0,
  nairuSmicPar10Pct: 0.08,
  /** Élasticité emploi-cotisations recalée sur les évaluations ex post (CICE : Carbonnier et al. 2022, Bozio & Wasmer 2024). */
  nairuCotisStandard: 0.14,
  nairuCotisHautes: 0.06,
  lissageChomageInst: 0.22,
  frictionRetraiteHausse: 0.14,
  frictionRetraiteBaisse: 0.18,
  amortissementFrictionRetraite: 0.75,
} as const

export const COEFF_FINANCES = {
  /** Recettes publiques induites sur le surcroît d'activité : 35 centimes par euro de PIB (symétrique du simulateur de référence). */
  tauxRecettesActivite: 0.35,
  /** Stabilisateur dépenses chômage net (indemnisation directe hors effet recettes déjà capté par tauxRecettesActivite). */
  stabilisateurChomage: 0.0018,
  spreadParPtDette: 0.025,
  spreadSurprime130: 0.015,
  seuilDetteSpread: 130,
  spreadParPtDeficit: 0.15,
  spreadInstRegleOr: -0.20,
  seuilAmeliorationDeficitCredible: 1.0,
  spreadInstConfrontation: 0.35,
  seuilDeficitConfrontation: 6.0,
  spreadMin: -0.35,
  spreadMax: 2.5,
  tauxMarcheMin: 1.0,
} as const
