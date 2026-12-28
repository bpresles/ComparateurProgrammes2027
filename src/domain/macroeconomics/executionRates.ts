/** Taux d'exécution et montants effectifs purs, paramétrés par l'environnement du moteur. */
import type { ExecutionScenario } from '../shared/types'
import type {
  InstrumentCategory,
  LegalTier,
  MeasureSubType,
  ProgramMeasure,
  StructuralLevers,
  MonetaryLeverLine,
} from '../shared/types'
import type { MacroEnvironment } from './engineEnvironment'

type OffGovernmentInvestment = NonNullable<StructuralLevers['offGovernmentInvestment']>
type EnergyPriceRegulation = NonNullable<StructuralLevers['energyPriceRegulation']>
type MigrationActivePopulation = NonNullable<StructuralLevers['migrationActivePopulationM']>

/**
 * Fraction du stock initial d'OAT détenu par l'Eurosystème (597 Md€ fin oct. 2026) encore en portefeuille
 * l'année donnée, compte tenu de l'amortissement naturel PSPP/PEPP (~60 Md€/an de tombées non réinvesties).
 */
export function residualEcbStockRatio(env: MacroEnvironment, annee: number): number {
  const ecoule = Math.max(0, annee - env.baseline2026.year)
  const stockResiduel = Math.max(
    0,
    env.baseline2026.ecbOatStockBn - env.baseline2026.annualEcbRolloverBn * ecoule,
  )
  return stockResiduel / env.baseline2026.ecbOatStockBn
}

function subtypeExecutionRate(
  env: MacroEnvironment,
  sousType: MeasureSubType | undefined,
): number | undefined {
  return sousType === undefined ? undefined : env.medianSubTypeExecutionRates[sousType]
}

function economicExecutionRate(
  env: MacroEnvironment,
  categorie: InstrumentCategory,
  sousType: MeasureSubType | undefined,
  montantAnneePleine: number | undefined,
): number {
  if (montantAnneePleine !== undefined) {
    const sens = env.categoryDirection[categorie]
    if (sens === 'depense' && montantAnneePleine > 0) return 1.0
    if (sens === 'recette' && montantAnneePleine < 0 && sousType !== 'capitalisation') {
      return 1.0
    }
  }
  const subtypeRate = subtypeExecutionRate(env, sousType)
  return subtypeRate !== undefined ? subtypeRate : env.medianExecutionRates[categorie]
}

export function measureExecutionRate(
  env: MacroEnvironment,
  categorie: InstrumentCategory,
  sousType: MeasureSubType | undefined,
  scenario: ExecutionScenario,
  montantAnneePleine?: number,
  palierJuridique: LegalTier = 'A',
  transfertInterneApu = false,
): number {
  // Identité comptable SEC 2010 : un transfert interne entre administrations publiques (ex. CADES -> Sécu)
  // a un impact strictement nul (0 Md€) sur le solde public consolidé et la dette Maastricht dans TOUS les scénarios.
  if (transfertInterneApu) return 0.0
  if (scenario === '100') return 1.0

  // Réalisme économique et comportemental (strictement identique en Scénario médian et en Rupture / Révision des traités) :
  // - les hausses de dépenses votées (> 0) et baisses d'impôts (< 0) coûtent 100 % ;
  // - les économies de dépenses (< 0) et hausses de recettes (> 0) subissent les taux empiriques de réalisation/recouvrement.
  const rhoEco = economicExecutionRate(env, categorie, sousType, montantAnneePleine)

  // Facteur juridique selon la grille à 4 paliers (A/B/C/D) :
  // en Médian, Palier D = 0 % strict ; en Rupture, Paliers B/C/D débloqués à 100 %.
  const rhoJuridique = env.legalTierRates[scenario][palierJuridique]
  return rhoEco * rhoJuridique
}

/**
 * Montant effectif d'une mesure en année pleine dans un scénario : montant crédible issu de l'audit
 * (Médian et Rupture), sinon montant annoncé pondéré par le taux d'exécution.
 */
export function effectiveMeasureAmount(
  env: MacroEnvironment,
  m: ProgramMeasure,
  scenario: ExecutionScenario,
): number {
  if (m.internalGovTransfer) return 0
  const credible = scenario === '100' ? undefined : m.dispute?.credibleAmount
  if (credible !== undefined) {
    return credible * env.legalTierRates[scenario][m.legalTier ?? 'A']
  }
  return (
    m.fullYearAmount *
    measureExecutionRate(
      env,
      m.category,
      m.subType,
      scenario,
      m.fullYearAmount,
      m.legalTier,
    )
  )
}

/** Profil de montée en charge applicable au montant effectif. */
export function measureProfile(
  m: ProgramMeasure,
  scenario: ExecutionScenario,
): readonly number[] {
  return (scenario === '100' ? undefined : m.dispute?.credibleProfile) ?? m.profile
}

export function monetaryLeverExecutionRate(
  env: MacroEnvironment,
  ligne: MonetaryLeverLine,
  scenario: ExecutionScenario,
): number {
  if (scenario === '100' || scenario === 'rupture') return 1.0
  if (ligne.legalTier === 'B') {
    return ligne.tierBSubType === 'bce_secondaire'
      ? env.medianTierBRates.bce_secondaire
      : env.medianTierBRates.flechage_epargne
  }
  return env.legalTierRates.median[ligne.legalTier]
}

export function offGovernmentInvestmentExecutionRate(
  env: MacroEnvironment,
  h: OffGovernmentInvestment,
  scenario: ExecutionScenario,
): number {
  if (scenario === '100') return 1.0
  const palier: LegalTier = h.legalTier ?? (h.envelopeType === 'co_financement_ue' ? 'C' : 'A')
  const rhoJur = env.legalTierRates[scenario][palier]
  const rhoEco =
    h.envelopeType === 'pole_bancaire_national'
      ? env.medianLeverExecutionRates.nationalBankingHub
      : h.envelopeType === 'co_financement_ue'
        ? 1.0
        : env.medianLeverExecutionRates.privateOffGovInvestment
  return rhoEco * rhoJur
}

export function priceRegulationExecutionRate(
  env: MacroEnvironment,
  reg: EnergyPriceRegulation,
  scenario: ExecutionScenario,
): number {
  if (scenario === '100') return 1.0
  const palier = reg.legalTier ?? 'A'
  const partA = reg.tierAShare ?? (palier === 'A' ? 1.0 : 0.0)
  const rhoJur =
    partA * env.legalTierRates[scenario].A +
    (1 - partA) * env.legalTierRates[scenario][palier]
  return env.medianLeverExecutionRates.priceRegulation * rhoJur
}

export function migrationExecutionRate(
  env: MacroEnvironment,
  mig: MigrationActivePopulation,
  scenario: ExecutionScenario,
): number {
  if (scenario === '100') return 1.0
  const palier = mig.legalTier ?? 'A'
  const partA = mig.tierAShare ?? (palier === 'A' ? 1.0 : 0.0)
  const rhoJur =
    partA * env.legalTierRates[scenario].A +
    (1 - partA) * env.legalTierRates[scenario][palier]
  return env.medianLeverExecutionRates.migration * rhoJur
}

/**
 * Calcule le ratio moyen de réalisation du plan d'investissement (inv_public > 0 + inv_hors_apu > 0)
 * afin d'aligner strictement les emplois directs des filières et les coûts publics évités sur les
 * volumes d'investissement réellement décaissés dans chaque scénario.
 */
export function investmentPlanRealizationRatio(
  env: MacroEnvironment,
  mesures: readonly ProgramMeasure[],
  leviers: StructuralLevers,
  scenario: ExecutionScenario,
): number {
  if (scenario === '100') return 1.0
  let totalAnnonce = 0
  let totalRealise = 0

  for (const m of mesures) {
    if (m.category === 'inv_public' && m.fullYearAmount > 0 && !m.internalGovTransfer) {
      totalAnnonce += m.fullYearAmount
      totalRealise += effectiveMeasureAmount(env, m, scenario)
    }
  }

  if (leviers.offGovernmentInvestment && leviers.offGovernmentInvestment.fullYearAmount > 0) {
    const h = leviers.offGovernmentInvestment
    const rhoH = offGovernmentInvestmentExecutionRate(env, h, scenario)
    totalAnnonce += h.fullYearAmount
    totalRealise += h.fullYearAmount * rhoH
  }

  return totalAnnonce > 0 ? totalRealise / totalAnnonce : 1.0
}
