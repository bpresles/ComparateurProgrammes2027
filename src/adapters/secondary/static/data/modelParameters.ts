import type {
  InstrumentCategory,
  LegalTier,
  ExecutionScenario,
  InstrumentDirection,
  MeasureSubType,
} from '../../../../domain/shared/types'

/**
 * Paramètres calibrés du moteur unifié sur la littérature empirique de haut niveau de preuve :
 * - Multiplicateurs dépendants du cycle (Blanchard & Leigh 2013, Eyraud & Weber 2013, Ramey 2019, Guajardo-Leigh-Pescatori 2014, Mésange G2017/04, PFL 2026) ;
 * - Transmission asymétrique des baisses de TVA (Benzarti & Carloni 2019) et séparation fiscale TVA/accises vs fraude/TTF (Capelle-Blancard 2024) ;
 * - Rendement durable du capital productif : 2 %/an net de dépréciation (Insee, Ramey, Bom & Ligthart 2014),
 *   appliqué uniquement à la part d'ajout net de capacité productive (Pisani-Ferry & Mahfouz 2023 ; DG Trésor 2025),
 *   avec rendement net nul pour la pure substitution d'actifs ;
 * - Contenu en importations de la FBCF : 32,3 % (Insee) contre 22–24,6 % sur la demande finale totale ;
 * - Évaluations ex post des politiques d'offre françaises (France Stratégie oct. 2023 sur ISF/PFU/IS, Carbonnier et al. 2022 sur CICE, Bozio & Wasmer 2024, Cottet 2024, Cour des comptes nov. 2026 sur Dutreil) ;
 * - Stabilisateurs automatiques recalés sur la semi-élasticité France Commission européenne / OCDE / PFL (~0,57 pt de solde par pt de PIB) ;
 * - Paradoxe du labeur sous politique BCE restrictive (Eggertsson, Ferrero & Raffo 2014) et hystérèse en récession profonde (DeLong & Summers 2012, FMI 2023) ;
 * - Grille juridique à 4 paliers (A/B/C/D) et 3 scénarios strictement symétriques pour les 7 candidats ;
 * - Primes de risque souveraines (spreads OAT) symétriques (Laubach 2009 ; Borgy, Laubach, Mésonnier & Renne 2011 ; OBR UK 2022).
 * Zéro logique ici.
 */

/** Métadonnées canoniques des 3 scénarios d'exécution (sélecteur UI, légendes graphiques, export CSV, URL). */
export const EXECUTION_SCENARIOS: readonly {
  id: ExecutionScenario
  label: string
  shortLabel: string
  legend: string
  tooltip: string
}[] = [
  {
    id: 'rupture',
    label: 'Chiffrage crédible (hors verrous juridiques)',
    shortLabel: 'Chiffrage crédible',
    legend:
      'Chiffrages corrigés par l’audit et réalisme économique, sans décote juridique ni réglementaire (référence de l’Impact sur le fond)',
    tooltip:
      'Chiffrages corrigés par l’audit (montants hors fourchette ramenés à l’estimation crédible) et taux d’exécution empiriques réalistes sur le Palier A, sans décote sur les paliers européens/monétaires (B, C, D débloqués dans leurs plafonds techniques réels) et en comptabilité consolidée SEC 2010.',
  },
  {
    id: 'median',
    label: 'À traités et droit constants',
    shortLabel: 'Traités constants',
    legend:
      'Chiffrages crédibles sous contraintes juridiques et européennes actuelles (Paliers B/C/D actifs)',
    tooltip:
      'Chiffrages corrigés par l’audit et réalisme économique sous contraintes juridiques actuelles : Palier A à 100 % (économies et assiettes mobiles pondérées), Palier B (15–20 %), Palier C (35 %), Palier D strictement à 0 %, taux d’emprunt réaliste, spreads OAT symétriques et comptabilité consolidée SEC 2010.',
  },
  {
    id: '100',
    label: 'Chiffrage annoncé brut (100 %)',
    shortLabel: 'Annoncé 100 %',
    legend:
      'Montants bruts annoncés par les candidats sans correction d’audit ni décote comportementale (repère comparatif)',
    tooltip:
      'Application intégrale (100 %) des montants bruts annoncés sur tous les paliers (A, B, C, D) sans correction d’audit ni décote comportementale, en comptabilité consolidée SEC 2010 (sans double compte de transferts internes entre administrations publiques) et dans les plafonds techniques réels.',
  },
] as const

export const SCENARIO_META: Record<ExecutionScenario, (typeof EXECUTION_SCENARIOS)[number]> = {
  rupture: EXECUTION_SCENARIOS[0]!,
  median: EXECUTION_SCENARIOS[1]!,
  '100': EXECUTION_SCENARIOS[2]!,
}

export const CATEGORY_DIRECTION: Record<InstrumentCategory, InstrumentDirection> = {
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
 * Taux d'exécution empiriques (réalisme économique et comportemental) appliqués de façon identique
 * en « Scénario médian » ET en « Rupture / Révision des traités » (en « Programme à 100 % », tout vaut 1,00 ;
 * les hausses de dépenses votées et les baisses d'impôts coûtent 100 % dans les 3 scénarios).
 */
export const MEDIAN_EXECUTION_RATES: Record<InstrumentCategory, number> = {
  inv_public: 0.85,
  conso_publique_hausse: 1.0,
  conso_publique_baisse: 0.65,
  transferts_menages: 0.85,
  retraites_pensions: 0.85,
  aides_entreprises: 0.75,
  /** Recouvrement empirique fraude sociale / efficience (HCFiPS 2024 : 121 M€ recouvrés sur 1,6 Md€ redressés ; Cour des comptes). */
  fraude_efficience: 0.50,
  impots_menages_travail: 0.86,
  impots_capital_patrimoine: 0.78,
  impots_production_is: 0.86,
  cotisations_cout_travail: 0.85,
  recettes_conso_ecolo_fraude: 0.82,
}

export const MEDIAN_SUBTYPE_EXECUTION_RATES: Partial<Record<MeasureSubType, number>> = {
  /** Contrôle fiscal incrémental plafonné par les rendements DGFiP 2025 (~2,8 Md€/an hors facturation électronique déjà votée). */
  fraude: 0.45,
  /**
   * Économies affichées sur l'immigration / AME / priorité nationale : solde net comptable de l'ensemble de la population
   * immigrée en France compris entre 0 et −0,5 % PIB (CEPII Chojnicki-Ragot-Sokhna 2022 ; OCDE 2021) et report de coûts
   * hospitaliers sur la suppression de l'AME (Evin-Stefanini 2023 ; IRDES).
   */
  economies_immigration: 0.35,
  /** Taxe sur les transactions financières : rendement documenté ~2 Md€/an à 0,6 % + intrajournalier (Capelle-Blancard 2024) vs 5 Md€ affichés. */
  ttf: 0.50,
  multinationales: 0.78,
  niches_fiscales: 0.82,
  mutuelles: 0.85,
  holdings_successions: 0.82,
  capitalisation: 0.90,
  regularisation: 0.85,
  contribution_ue: 1.0,
}

/**
 * Pondérations juridiques par palier et par scénario (strictement symétriques pour les 7 candidats) :
 * - Palier A (droit interne) : 100 % dans les 3 scénarios (puis taux empiriques ci-dessus en médian/rupture).
 * - Palier B (droit UE existant, institution indépendante / prudentiel) : forte décote en médian
 *   (20 % fléchage épargne compatible art. 63 TFUE/Bâle III ; 15 % soutien BCE marché secondaire hors crise systémique),
 *   débloqué à 100 % en Rupture et en Programme à 100 %.
 * - Palier C (négociation UE majorité qualifiée / cofinancement BEI-NGEU 2) : 35 % en médian, 100 % en Rupture et 100 %.
 * - Palier D (unanimité des 27 / rupture unilatérale traités UE) : 0 % strict en médian, 100 % du plafond technique en Rupture et 100 %.
 */
export const LEGAL_TIER_RATES: Record<ExecutionScenario, Record<LegalTier, number>> = {
  median: {
    A: 1.0,
    B: 0.20,
    C: 0.35,
    D: 0.0,
  },
  rupture: {
    A: 1.0,
    B: 1.0,
    C: 1.0,
    D: 1.0,
  },
  '100': {
    A: 1.0,
    B: 1.0,
    C: 1.0,
    D: 1.0,
  },
}

/** Distinction fine au sein du Palier B en Scénario médian (fourchettes 15–25 % épargne, 10–20 % BCE secondaire). */
export const MEDIAN_TIER_B_RATES = {
  flechage_epargne: 0.20,
  bce_secondaire: 0.15,
} as const

export const MEDIAN_LEVER_EXECUTION_RATES = {
  /**
   * Taux de tirage / d'emprunt réaliste sur une enveloppe massive de prêts publics via une banque publique nationale
   * (maintenu identique en Médian et en Rupture) : intermédiaire documenté entre le taux d'absorption des prêts
   * NextGenerationEU (~30–45 %, Funcas) et la capacité d'origination d'une banque publique nationale (CDC/Bpifrance/KfW)
   * sous contraintes prudentielles Bâle III et demande de crédit des entreprises.
   */
  nationalBankingHub: 0.60,
  /** Financement privé / hors APU domestique de taille standard (ex. cofinancement hors contraintes bancaires massives). */
  privateOffGovInvestment: 0.90,
  pensions: 0.85,
  laborMarket: 0.85,
  smic: 0.90,
  priceRegulation: 0.85,
  avoidedCosts: 0.95,
  /** Taux d'exécution réaliste d'une inflexion durable des flux migratoires nets (inertie administrative, juridictionnelle et démographique). */
  migration: 0.70,
} as const

export type IrfKey =
  | InstrumentCategory
  | 'tva_baisse'
  | 'fraude_fiscale'
  | 'ttf'
  | 'niches_fiscales'
  | 'mutuelles'
  | 'capitalisation'
  | 'regularisation'
  | 'contribution_ue'
  | 'investissement_hors_apu'

/**
 * Réponses impulsionnelles en niveau (% PIB réel par +1 % PIB permanent) aux horizons tau = 0..8 (hors modulation kappa du cycle).
 * En sous-emploi fin 2026 (output gap ≈ −2 %, kappa ≈ 1,16), une coupe de dépenses publiques (conso_publique_baisse, transferts)
 * atteint un multiplicateur effectif CT de 0,90 à 1,20, cohérent avec Blanchard & Leigh (2013), Ramey (2019), Guajardo et al. (2014) et Mésange (G2017/04).
 * Les profils IR/CSG/TH et taxes sur la consommation (hausses) reflètent une persistance intermédiaire vers Mésange (Tableau A.1, PFL 2026),
 * tandis que le profil d’activité `tva_baisse` intègre la transmission asymétrique aux prix (~50 % capté par les marges, Benzarti & Carloni 2019),
 * et `fraude_fiscale` / `ttf` sont dissociés des taxes sur la consommation (Capelle-Blancard & Havrylchyk 2016).
 * L'IRF de `investissement_hors_apu` intègre le contenu en importations plus élevé de la FBCF équipements (32,3 % Insee vs 22–24,6 % demande finale).
 */
export const IRF_TABLE: Record<IrfKey, readonly number[]> = {
  inv_public: [1.12, 1.32, 1.24, 1.14, 1.03, 0.94, 0.86, 0.80, 0.74],
  conso_publique_hausse: [0.55, 0.66, 0.56, 0.44, 0.33, 0.24, 0.17, 0.12, 0.09],
  conso_publique_baisse: [0.85, 0.95, 0.80, 0.60, 0.42, 0.28, 0.18, 0.12, 0.08],
  transferts_menages: [0.62, 0.70, 0.56, 0.40, 0.28, 0.20, 0.14, 0.10, 0.08],
  retraites_pensions: [0.48, 0.54, 0.44, 0.32, 0.22, 0.16, 0.11, 0.08, 0.06],
  aides_entreprises: [0.28, 0.34, 0.28, 0.22, 0.16, 0.12, 0.08, 0.06, 0.04],
  fraude_efficience: [0.20, 0.20, 0.15, 0.10, 0.07, 0.05, 0.04, 0.03, 0.02],
  impots_menages_travail: [-0.45, -0.50, -0.44, -0.36, -0.28, -0.21, -0.15, -0.11, -0.08],
  impots_capital_patrimoine: [-0.15, -0.18, -0.16, -0.14, -0.12, -0.10, -0.08, -0.07, -0.06],
  impots_production_is: [-0.20, -0.26, -0.28, -0.26, -0.24, -0.21, -0.18, -0.16, -0.14],
  niches_fiscales: [-0.24, -0.28, -0.24, -0.20, -0.16, -0.13, -0.10, -0.08, -0.07],
  cotisations_cout_travail: [-0.22, -0.28, -0.28, -0.26, -0.24, -0.21, -0.18, -0.16, -0.14],
  /** Taxes sur la consommation, accises et niches écologiques (hausses : profil Mésange modéré en écart de production). */
  recettes_conso_ecolo_fraude: [-0.32, -0.48, -0.45, -0.38, -0.30, -0.23, -0.17, -0.12, -0.08],
  /** Baisses de TVA : transmission asymétrique partielle aux prix consommateurs (~50 % capté par les marges, Benzarti & Carloni 2019). */
  tva_baisse: [-0.22, -0.30, -0.26, -0.21, -0.16, -0.12, -0.09, -0.06, -0.04],
  /** Recouvrement de fraude fiscale : impact macroéconomique modéré, dissocié des taxes de consommation de masse. */
  fraude_fiscale: [-0.18, -0.22, -0.18, -0.14, -0.11, -0.08, -0.06, -0.04, -0.03],
  /** Taxe sur les transactions financières (TTF) : impact faible sur la consommation réelle (Capelle-Blancard & Havrylchyk 2016). */
  ttf: [-0.18, -0.22, -0.20, -0.17, -0.14, -0.11, -0.09, -0.07, -0.06],
  mutuelles: [-0.05, -0.05, -0.04, -0.02, -0.01, 0.0, 0.0, 0.0, 0.0],
  /** Bascule capitalisation : redirection d'une cotisation répartition (consommée par les retraités) vers épargne financière (légèrement récessif CT). */
  capitalisation: [0.20, 0.22, 0.18, 0.13, 0.09, 0.06, 0.04, 0.02, 0.0],
  /** Régularisation de travailleurs : bascule vers l'économie formelle sans choc récessif sur la demande agrégée. */
  regularisation: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  /** Réduction du transfert net au budget de l'UE : effet marginal sur la demande intérieure française (retour indirect via partenaires UE). */
  contribution_ue: [0.05, 0.05, 0.04, 0.03, 0.02, 0.01, 0.0, 0.0, 0.0],
  /** Investissement productif hors APU (équipements, filières, BEI/NGEU) : IRF ajustée du différentiel de contenu en importations FBCF (32,3 % Insee vs ~24 % demande finale). */
  investissement_hors_apu: [0.98, 1.16, 1.09, 1.00, 0.91, 0.83, 0.76, 0.70, 0.65],
}

export const SUPPLY_COEFF = {
  /** Rendement durable du capital productif net accumulé (ajout net de capacités, hors substitution) : 2 %/an net de dépréciation. */
  netCapitalReturn: 0.02,
  /** Effet offre de l'âge effectif de retraite (+0,35 % de PIB potentiel par an d'âge effectif, lissé sur ~10 ans). */
  thetaPension: 0.0035,
  pensionSmoothing: 0.14,
  /** Réformes marché des biens / simplification administrative (Banque d'Espagne 2014, Cacciatore et al.). */
  thetaLabor: 0.40,
  laborSmoothing: 0.22,
  /** Effet offre modéré des impôts de production domestiques (France Stratégie 2023 : compétitivité hors-prix prépondérante). */
  thetaProd: 0.25,
  prodSmoothing: 0.28,
  /** Effet offre très faible de la fiscalité du capital / successions (France Stratégie oct. 2023, SSB Norvège). */
  thetaCap: 0.03,
  capSmoothing: 0.30,
  /**
   * Élasticité du PIB potentiel à la population active migratoire (ajustement du capital physique + complémentarité
   * des tâches dans les métiers en tension : Ortega & Peri 2014, FMI Jaumotte et al. 2016, d'Albis et al. 2018/2019,
   * East et al. JOLE 2023 ; calibrée à 0,95 pour rester prudente sous la borne haute PGF du FMI).
   * Lissage rapide (0,85) car les profils migratoires sont déjà cumulatifs année par année (pas de double retard).
   */
  thetaMig: 0.95,
  migSmoothing: 0.85,
  /** Hystérèse macroéconomique en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023). */
  hysteresisPerUnderemploymentPt: 0.0008,
  ogHysteresisThreshold: -2.2,
  hysteresisCap: 0.025,
  /** Multiplicateur légèrement plus élevé en Programme à 100 % (confiance d'exécution intégrale). */
  confidenceBonus100: 1.07,
} as const

export const DEMAND_COEFF = {
  kappaMin: 0.75,
  kappaMax: 1.30,
  kappaSlope: 0.08,
  rateFeedback: -0.35,
  /** Poids de la désinflation sur le taux d'intérêt réel en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014). */
  realRateDisinflationWeight: 0.50,
  /** Seuil de surchauffe de la demande courante (au-delà : fuite commerciale vers les importations). */
  currentOverheatThreshold: 0.95,
  postLeakageRetention: 0.70,
  /**
   * Seuil de surchauffe capacité/équipements sur les plans d'investissement massifs (% PIB d'impulsion) :
   * au-delà, le contenu marginal en importations FBCF (repère Insee 32,3 % vs 22–24,6 % demande finale)
   * écrête l'impulsion domestique (rétention domestique 68 % sur la tranche excédentaire).
   */
  investOverheatThreshold: 1.20,
  postLeakageInvRetention: 0.68,
  phillipsSlope: 0.22,
  minWageInflationCost: 0.02,
  /** Tension inflationniste sectorielle (services, BTP, soin) par point annuel de contraction migratoire de la population active (Brexit CER/OBR). */
  migShortageInflationPerFlowPt: 0.20,
  inflationFloor: 0.2,
  priceRegDemandCoeff: 0.15,
} as const

export const LABOR_COEFF = {
  okun: 0.35,
  nairuConvergence: 0.22,
  publicEmploymentCoeff: 0.28,
  /** Part directe nette des emplois des filières productives intensives en main-d'œuvre (cohérente avec l'ancre structurelle). */
  directSectorEmploymentCoeff: 0.72,
  minUnemployment: 3.5,
  maxUnemployment: 15.0,
  nairuMinWagePer10Pct: 0.08,
  /** Élasticité emploi-cotisations recalée sur les évaluations ex post (CICE : Carbonnier et al. 2022, Bozio & Wasmer 2024). */
  nairuStandardContrib: 0.14,
  nairuHighContrib: 0.06,
  instUnemploymentSmoothing: 0.22,
  /**
   * Hausse du NAIRU d'appariement (courbe de Beveridge) par point de contraction cumulée de la population active migratoire :
   * la pénurie dans les métiers pénibles non substituables bloque des emplois natifs complémentaires (East et al. JOLE 2023 ;
   * Clemens, Lewis & Postel AER 2018 ; Brexit CER/OBR ; DARES).
   */
  nairuMigShortagePerPt: 0.12,
  pensionHikeFriction: 0.14,
  pensionCutFriction: 0.18,
  pensionFrictionDecay: 0.75,
} as const

export const FINANCES_COEFF = {
  /**
   * Recettes publiques induites sur le surcroît d'activité : 47 centimes par euro de PIB (élasticité recettes/PIB ≈ 0,90),
   * donnant avec l'effet dénominateur et le stabilisateur chômage une semi-élasticité totale du solde/PIB de ~0,57–0,58 pt
   * par point de PIB réel (repère Commission européenne / OCDE / PFL 2026).
   */
  activityRevenueRate: 0.47,
  /** Stabilisateur dépenses chômage net (indemnisation directe hors effet recettes déjà capté par tauxRecettesActivite). */
  unemploymentStabilizer: 0.0018,
  /** Élasticité du spread OAT au ratio dette/PIB : 2,5 bps par point de dette (Laubach 2009 ; Borgy et al. 2011). */
  spreadPerDebtPt: 0.025,
  /** Surprime non linéaire continue au-dessus de 130 % du PIB : +1,5 bp/pt supplémentaire (soit 4,0 bps/pt au-dessus de 130 %, Borgy et al. 2011). */
  spreadSurcharge130: 0.015,
  debtSpreadThreshold: 130,
  /** Élasticité du spread OAT au déficit public : 18 bps par point de déficit (Laubach 2009 : 20–30 bps ; Borgy et al. 2011 : 15–25 bps). */
  spreadPerDeficitPt: 0.18,
  /** Bonus crédibilité budgétaire (H3 Canada Paul Martin) : −20 bps dès que le déficit s'améliore d'au moins 1 pt sans confrontation juridique UE. */
  goldenRuleInstSpread: -0.20,
  credibleDeficitImprovementThreshold: 1.0,
  /**
   * Symétrie des chocs de crédibilité en Scénario médian (calibrés sur H7 — mini-budget UK 2022) :
   * 1) Choc de déficit primaire non financé : déclenché au-delà de +0,8 pt de dégradation du solde primaire vs tendance
   *    (+35 bps par point au-delà du seuil, plafonné à +45 bps).
   * 2) Choc de confrontation juridique UE / BCE (Palier D non résolu en Médian) : jusqu'à +35 bps (rampe lisse entre 3 % et 5 % de déficit, plancher 40 %).
   */
  primaryDeficitShockThreshold: 0.8,
  primaryDeficitShockSlope: 0.35,
  primaryDeficitShockCap: 0.45,
  confrontationInstSpread: 0.35,
  confrontationDeficitLowThreshold: 3.0,
  confrontationDeficitHighThreshold: 5.0,
  confrontationRatioFloor: 0.40,
  /**
   * Part de la dette restant financée sur les marchés privés (détention non-résidente ~53 %, BdF)
   * lorsque des planchers obligatoires domestiques du Trésor (Palier D) sont activés en Rupture / 100 %.
   */
  privateMarketShareUnderFullTreasury: 0.60,
  spreadMin: -0.35,
  spreadMax: 2.5,
  minMarketRate: 1.0,
} as const
