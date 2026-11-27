/**
 * Socle France fin novembre 2026 et trajectoire tendancielle « Sans réforme » (2026–2035).
 * Mis à jour avec les comptes nationaux détaillés T3 2026 de l'Insee (27/11/2026 : récession technique,
 * T3 à −0,2 %, acquis 2026 à +0,1 %), les prévisions d'automne de la Commission européenne (nov. 2026 :
 * 0,6 % en 2027 avant révision T3), l'OFCE et le PLF 2027. Zéro logique ici.
 */

export const ANNEES = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035] as const

export const ANNEES_REFORMES = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035] as const

export const ANNEES_SYNTHESE = [2027, 2030, 2032, 2035] as const

const PIB_2025_INSEE = 2991.1
/** Acquis de croissance 2026 après publication Insee du 27/11/2026 (T3 révisé à −0,2 %, récession technique). */
const CROISSANCE_2026 = 0.1
const INFLATION_DEFAUT = 1.5
const PIB_2026_CALCULE = PIB_2025_INSEE * (1 + CROISSANCE_2026 / 100) * (1 + INFLATION_DEFAUT / 100)
const DETTE_2026_PLF = 1.193 * 3051 // 3 639,843 Md€ (PLF 2027)

export const SOCLE_2026 = {
  annee: 2026,
  pib2025Md: PIB_2025_INSEE,
  pibNominalMd: PIB_2026_CALCULE,
  croissanceReellePct: CROISSANCE_2026,
  deflateurPct: INFLATION_DEFAUT,
  chomageBitPct: 8.2,
  nairuPct: 8.2,
  populationActiveM: 31.834,
  recettesPctPib: 52.2,
  depensesPctPib: 57.6,
  depensesPrimairesPctPib: 55.2,
  interetsPctPib: 2.4,
  deficitPctPib: 5.4,
  dette2026Md: DETTE_2026_PLF,
  dettePctPib: (DETTE_2026_PLF / PIB_2026_CALCULE) * 100,
  tauxApparentPct: 2.11,
  maturiteDetteAns: 8.5,
  muRenouvellement: 0.118,
  stockOatBceMd: 597.0,
} as const

/**
 * Paramètres annuels tendanciels (2026–2035) intégrant la récession technique fin 2026 :
 * - croissance potentielle France à 1,05 %/an à moyen terme (DG Trésor / vieillissement) ;
 * - sous-emploi avéré fin 2026 (TUC 81,5 %, épargne 17,9 %, confiance 80) : écart de production négatif
 *   qui se creuse encore en 2027 (croissance ~0,45 %) puis se résorbe très graduellement (0,8 % en 2028,
 *   0,95 % en 2029, ~1,05–1,10 % ensuite).
 */
export const TENDANCIEL_PARAMS = {
  /** Croissance potentielle tendancielle (%/an). */
  croissancePotentiellePct: [0.1, 1.0, 1.0, 1.0, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05] as readonly number[],
  /**
   * Écart de production tendanciel (% du PIB potentiel) :
   * donne une croissance réelle tendancielle d'environ 0,1 % (2026), 0,45 % (2027), 0,75 % (2028),
   * 0,95 % (2029), 1,05 % (2030) puis ~1,10 % (2031–2035).
   */
  outputGapPct: [-1.5, -2.05, -2.3, -2.35, -2.35, -2.25, -2.15, -2.05, -1.95, -1.85] as readonly number[],
  /** Déflateur du PIB (%/an) : 1,5 %/an (Banque de France / PLF 2027). */
  inflationPct: [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5] as readonly number[],
  /** NAIRU tendanciel (% de la population active) : 8,2 % (en cohérence avec T3 2026). */
  nairuPct: [8.2, 8.25, 8.3, 8.3, 8.25, 8.2, 8.2, 8.2, 8.2, 8.2] as readonly number[],
  /** Écart annuel tendanciel dépenses/PIB (0 = déficit tendanciel constant à 5,4 % du PIB). */
  deriveDepensesPrimairesParAnPct: 0.0,
  /** Taux OAT 10 ans marginal de référence (%) : ~4,0 % fin 2026–2027 sous politique BCE restrictive. */
  tauxMarcheOatPct: [4.0, 4.0, 3.8, 3.7, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6] as readonly number[],
} as const
