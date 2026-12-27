/**
 * Socle France fin novembre 2026 et trajectoire tendancielle « Sans réforme » (2026–2035).
 * Mis à jour avec les comptes nationaux détaillés T3 2026 de l'Insee (27/11/2026 : récession technique,
 * T3 à −0,2 %, acquis 2026 à +0,1 %), les prévisions d'automne de la Commission européenne (nov. 2026 :
 * 0,6 % en 2027 avant révision T3), l'OFCE et le PLF 2027. Zéro logique ici.
 */

export const YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035] as const

export const REFORM_YEARS = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035] as const

export const SUMMARY_YEARS = [2027, 2030, 2032, 2035] as const

const PIB_2025_INSEE = 2991.1
/** Acquis de croissance 2026 après publication Insee du 27/11/2026 (T3 révisé à −0,2 %, récession technique). */
const CROISSANCE_2026 = 0.1
/**
 * Déflateur du PIB 2026 (%) : déduit des ratios de dette (115,7 % → 119,2 %) et de déficit (5,5 %) publiés par la
 * Commission européenne (prévisions d'automne, 17/11/2026). Ce n'est pas l'IPCH (2,6 %), qui n'est pas le déflateur du PIB.
 */
const INFLATION_DEFAUT = 1.66
const PIB_2026_CALCULE = PIB_2025_INSEE * (1 + CROISSANCE_2026 / 100) * (1 + INFLATION_DEFAUT / 100)
/** Ratio de dette fin 2026 publié par la Commission européenne (prévisions d'automne, 17/11/2026) : 119,2 % du PIB. */
const DETTE_2026_PCT_PIB = 119.2
const DETTE_2026_MD = (DETTE_2026_PCT_PIB / 100) * PIB_2026_CALCULE

export const BASELINE_2026 = {
  year: 2026,
  gdp2025Bn: PIB_2025_INSEE,
  nominalGdpBn: PIB_2026_CALCULE,
  realGrowthPct: CROISSANCE_2026,
  deflatorPct: INFLATION_DEFAUT,
  /** IPC 2026 (Commission européenne), distinct du déflateur du PIB ci-dessus. */
  cpiInflationPct: 2.6,
  iloUnemploymentPct: 8.2,
  nairuPct: 8.2,
  activePopulationM: 31.834,
  revenuePctGdp: 52.2,
  spendingPctGdp: 57.7,
  primarySpendingPctGdp: 55.1,
  interestPctGdp: 2.6,
  deficitPctGdp: 5.5,
  debt2026Bn: DETTE_2026_MD,
  debtPctGdp: DETTE_2026_PCT_PIB,
  implicitRatePct: 2.11,
  debtMaturityYears: 8.5,
  rolloverRate: 0.118,
  /** Stock d'OAT détenu par l'Eurosystème (PSPP 359,5 Md€ + PEPP 237,5 Md€, BCE 31/10/2026). */
  ecbOatStockBn: 597.0,
  /** Rythme annuel moyen d'amortissement naturel (tombées non réinvesties sous QT Eurosystème, Md€/an). */
  annualEcbRolloverBn: 60.0,
} as const

/**
 * Paramètres annuels tendanciels (2026–2035), calés sur la Commission européenne (prévisions d'automne du 17/11/2026)
 * pour 2027 et 2028 : croissance réelle 0,6 % puis 1,4 %, déficit 5,4 % puis 5,7 %, dette 122,1 % puis 123,2 % du PIB.
 * 2026 : croissance de l'Insee (acquis +0,1 %, publié le 27/11/2026, postérieur à la prévision de la Commission : 0,4 %).
 * Au-delà de 2028 : écart de production et dépenses primaires maintenus à leur niveau 2028, tandis que la charge
 * d'intérêts évolue de façon endogène au rythme du renouvellement de la dette (maturité 8,5 ans) et du taux OAT de
 * marché, en cohérence avec le Debt Sustainability Monitor 2025 (Commission européenne) et le Public Finance Lab (2026).
 */
export const BASELINE_TREND_PARAMS = {
  /** Croissance potentielle tendancielle (%/an). */
  potentialGrowthPct: [0.1, 1.0, 1.0, 1.0, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05] as readonly number[],
  /**
   * Écart de production tendanciel (% du PIB potentiel), résolu pour reproduire la croissance réelle de la
   * Commission : 0,6 % (2027) et 1,4 % (2028). Maintenu à son niveau 2028 (−1,5015 %) ensuite : la croissance
   * réelle rejoint alors la croissance potentielle (1,0 % en 2029, 1,05 % dès 2030).
   */
  outputGapPct: [-1.5, -1.8901, -1.5015, -1.5015, -1.5015, -1.5015, -1.5015, -1.5015, -1.5015, -1.5015] as readonly number[],
  /**
   * Déflateur du PIB (%/an), déduit des ratios de dette et de déficit publiés par la Commission (le déflateur
   * lui-même n'est pas publié ; l'inflation IPCH de 2,6 % / 2,9 % / 2,1 % n'est pas le déflateur du PIB) :
   * 1,66 % (2026), 1,53 % (2027), 2,48 % (2028) font ressortir la dette à 119,2 %, 122,1 % et 123,2 % du PIB.
   * 2,0 %/an dès 2029 : cible officielle d'inflation de la BCE (convention du Debt Sustainability Monitor).
   */
  inflationPct: [1.66, 1.53, 2.48, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0] as readonly number[],
  /** IPC (%/an) utilisé pour déflater le niveau de vie médian : 2,6 % en 2026, 2,9 % en 2027, 2,1 % en 2028, puis cible 2 %. */
  cpiInflationPct: [2.6, 2.9, 2.1, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0] as readonly number[],
  /** NAIRU tendanciel (% de la population active) : 8,2 % (en cohérence avec T3 2026). */
  nairuPct: [8.2, 8.25, 8.3, 8.3, 8.25, 8.2, 8.2, 8.2, 8.2, 8.2] as readonly number[],
  /**
   * Charge d'intérêts (% du PIB) : 2,6 % (2026), 3,0 % (2027), 3,3 % (2028) selon la Commission européenne
   * (prévisions d'automne, 17/11/2026) ; `null` au-delà pour calculer dynamiquement le refinancement du stock
   * (maturité 8,5 ans, mu = 0,118) et des nouveaux emprunts au taux OAT de marché (taux apparent croissant vers ~3,4 %
   * en 2035, évitant toute baisse artificielle de la charge d'intérêts en part de PIB).
   */
  interestPctGdp: [2.6, 3.0, 3.3, null, null, null, null, null, null, null] as readonly (number | null)[],
  /**
   * Dépenses primaires (% du PIB), déduites pour reproduire le déficit publié par la Commission : 5,5 % (2026),
   * 5,4 % (2027), 5,7 % (2028), avec des recettes à 52,2 % du PIB. Maintenues à leur niveau 2028 au-delà (hors
   * intérêts endogènes).
   */
  primarySpendingPctGdp: [55.1, 54.6, 54.6, 54.6, 54.6, 54.6, 54.6, 54.6, 54.6, 54.6] as readonly number[],
  /** Taux OAT 10 ans marginal de référence (%) : ~4,0 % fin 2026–2027 (spread OAT-Bund ~150 bps nov. 2026, PFL 2026). */
  oatMarketRatePct: [4.0, 4.0, 3.8, 3.7, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6] as readonly number[],
} as const
