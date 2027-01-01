/** Bloc Finances publiques pur : recettes, dépenses, leviers monétaires, spread souverain, dette et intérêts. */
import type {
  AnnualPoint,
  ExecutionScenario,
  MonetaryLeverLine,
  StructuralLevers,
} from '../shared/types'
import { clamp } from './math'
import type { MacroEnvironment } from './engineEnvironment'
import { monetaryLeverExecutionRate, residualEcbStockRatio } from './executionRates'
import type { FinancesState } from './programSimulationState'
import type { YearlyAggregates } from './yearlyMeasures'

export interface PublicFinancesInput {
  readonly levers: StructuralLevers
  readonly scenario: ExecutionScenario
  readonly profileIndex: number
  readonly is100: boolean
  readonly year: number
  readonly previousState: FinancesState
  readonly prevPoint: AnnualPoint
  readonly baselinePoint: AnnualPoint
  readonly baselinePrevPoint: AnnualPoint
  readonly aggregates: YearlyAggregates
  readonly ratioInvestPlan: number
  readonly pibReel: number
  readonly pibNominal: number
  readonly deflateur: number
  readonly chomageBit: number
}

export interface PublicFinancesResult {
  readonly recettesMd: number
  readonly recettesNouvellesDirectesMd: number
  readonly depensesPrimairesMd: number
  readonly chargeInteretsMd: number
  readonly depensesTotalesMd: number
  readonly deficitMd: number
  readonly detteMd: number
  readonly spreadSouverain: number
  readonly tauxMarche: number
  readonly tauxApparent: number
  readonly achatsTitresMd: number
  readonly nextState: FinancesState
}

interface RevenueResult {
  readonly recettesMd: number
  readonly recettesNouvellesDirectesMd: number
}

/**
 * Facteur nominal tendanciel commun aux recettes et dépenses discrétionnaires en Md€ constants 2026 :
 * indexe les mesures sur le PIB réel tendanciel et le déflateur du candidat, sans biais de boucle PIB
 * et de façon strictement symétrique entre recettes, dépenses primaires et coûts évités.
 */
function computeTrendNominalFactor(
  env: MacroEnvironment,
  input: PublicFinancesInput,
): number {
  return (input.baselinePoint.realGdp / env.baseline2026.nominalGdpBn) * input.deflateur
}

/**
 * Calcule les recettes publiques totales (tendance, nouvelles recettes directes et recettes induites par l'activité).
 */
function computeRevenues(
  env: MacroEnvironment,
  input: PublicFinancesInput,
  trendNominalFactor: number,
): RevenueResult {
  const recettesTendancielles =
    input.baselinePoint.revenueBn * (input.deflateur / input.baselinePoint.deflator)
  const recettesNouvellesDirectesMd =
    input.aggregates.revenueBnConst * trendNominalFactor
  const recettesInduites =
    env.financesCoeff.activityRevenueRate *
    (input.pibReel - input.baselinePoint.realGdp) *
    input.deflateur
  const recettesMd = recettesTendancielles + recettesNouvellesDirectesMd + recettesInduites
  return { recettesMd, recettesNouvellesDirectesMd }
}

/**
 * Calcule les dépenses primaires totales (tendance, nouvelles dépenses discrétionnaires, coûts évités et stabilisateur chômage).
 */
function computePrimarySpending(
  env: MacroEnvironment,
  input: PublicFinancesInput,
  trendNominalFactor: number,
): number {
  const avoidedCosts = input.levers.budgetaryAvoidedCosts
  const coutsEvitesMd = avoidedCosts
    ? avoidedCosts.fullYearAmount *
      (avoidedCosts.profile[input.profileIndex] ?? 1) *
      (input.is100
        ? 1.0
        : env.medianLeverExecutionRates.avoidedCosts * input.ratioInvestPlan) *
      trendNominalFactor
    : 0

  return (
    input.baselinePoint.primarySpendingBn *
      (input.deflateur / input.baselinePoint.deflator) +
    input.aggregates.spendingBnConst * trendNominalFactor -
    coutsEvitesMd +
    env.financesCoeff.unemploymentStabilizer *
      (input.chomageBit - input.baselinePoint.iloUnemployment) *
      input.pibNominal
  )
}

interface MonetaryLeverOutcome {
  readonly leviersMonetairesMd: number
  readonly partMarchePrive: number
}

function computeMonetaryRows(
  env: MacroEnvironment,
  rows: readonly MonetaryLeverLine[],
  input: PublicFinancesInput,
): MonetaryLeverOutcome {
  let leviersMonetairesMd = 0
  let partMarchePrive = 1.0

  for (const ligne of rows) {
    const taux = monetaryLeverExecutionRate(env, ligne, input.scenario)
    if (taux <= 0) continue
    const facteurNominal = ligne.ecbStockAmortization
      ? residualEcbStockRatio(env, input.year)
      : input.deflateur
    leviersMonetairesMd +=
      ligne.maxFullYearAmount *
      (ligne.profile[input.profileIndex] ?? 1) *
      taux *
      facteurNominal
    if (ligne.mitigatesDomesticShareSpread && taux >= 1.0) {
      partMarchePrive = env.financesCoeff.privateMarketShareUnderFullTreasury
    }
  }

  return { leviersMonetairesMd, partMarchePrive }
}

function computeMonetaryInterestLevers(
  env: MacroEnvironment,
  input: PublicFinancesInput,
): MonetaryLeverOutcome {
  const monetaryLevers = input.levers.monetaryInterestLevers
  if (!monetaryLevers) {
    return { leviersMonetairesMd: 0, partMarchePrive: 1.0 }
  }
  if (monetaryLevers.rows && monetaryLevers.rows.length > 0) {
    return computeMonetaryRows(env, monetaryLevers.rows, input)
  }
  const tauxDefaut = env.legalTierRates[input.scenario].D
  const leviersMonetairesMd =
    monetaryLevers.maxFullYearAmount *
    (monetaryLevers.profile[input.profileIndex] ?? 1) *
    tauxDefaut *
    input.deflateur
  return { leviersMonetairesMd, partMarchePrive: 1.0 }
}

interface FundamentalSpreadEffects {
  readonly effetDetteSpread: number
  readonly effetDeficitSpread: number
}

function computeFundamentalSpreadEffects(
  env: MacroEnvironment,
  prevPoint: AnnualPoint,
  baselinePrevPoint: AnnualPoint,
): FundamentalSpreadEffects {
  const coeff = env.financesCoeff
  const effetDetteSpread =
    coeff.spreadPerDebtPt * (prevPoint.debtPct - baselinePrevPoint.debtPct) +
    coeff.spreadSurcharge130 *
      (Math.max(0, prevPoint.debtPct - coeff.debtSpreadThreshold) -
        Math.max(0, baselinePrevPoint.debtPct - coeff.debtSpreadThreshold))
  const effetDeficitSpread =
    coeff.spreadPerDeficitPt * (prevPoint.deficitPct - baselinePrevPoint.deficitPct)
  return { effetDetteSpread, effetDeficitSpread }
}

function computeBudgetarySpreadShock(
  env: MacroEnvironment,
  prevPoint: AnnualPoint,
  baselinePrevPoint: AnnualPoint,
): number {
  const coeff = env.financesCoeff
  const defPrimPrevPct =
    ((prevPoint.primarySpendingBn - prevPoint.revenueBn) / prevPoint.nominalGdp) * 100
  const bDefPrimPrevPct =
    ((baselinePrevPoint.primarySpendingBn - baselinePrevPoint.revenueBn) /
      baselinePrevPoint.nominalGdp) *
    100
  const deltaDefPrimPrev = defPrimPrevPct - bDefPrimPrevPct
  return Math.min(
    coeff.primaryDeficitShockCap,
    coeff.primaryDeficitShockSlope *
      Math.max(0, deltaDefPrimPrev - coeff.primaryDeficitShockThreshold),
  )
}

function computeUeConflictSpread(
  env: MacroEnvironment,
  conflitUeNonResolu: boolean,
  prevDeficitPct: number,
): number {
  if (!conflitUeNonResolu) return 0
  const coeff = env.financesCoeff
  const ratioConflit = clamp(
    (prevDeficitPct - coeff.confrontationDeficitLowThreshold) /
      (coeff.confrontationDeficitHighThreshold -
        coeff.confrontationDeficitLowThreshold),
    coeff.confrontationRatioFloor,
    1.0,
  )
  return coeff.confrontationInstSpread * ratioConflit
}

function computeCredibilityBonus(
  env: MacroEnvironment,
  levers: StructuralLevers,
  conflitUeNonResolu: boolean,
  prevDeficitPct: number,
  baselinePrevDeficitPct: number,
): number {
  if (
    levers.goldenRuleOrCredibility &&
    !conflitUeNonResolu &&
    prevDeficitPct <=
      baselinePrevDeficitPct - env.financesCoeff.credibleDeficitImprovementThreshold
  ) {
    return env.financesCoeff.goldenRuleInstSpread
  }
  return 0
}

function computeSovereignSpread(
  env: MacroEnvironment,
  input: PublicFinancesInput,
  partMarchePrive: number,
): number {
  const fundamental = computeFundamentalSpreadEffects(
    env,
    input.prevPoint,
    input.baselinePrevPoint,
  )
  const spreadChocBudgetaire = computeBudgetarySpreadShock(
    env,
    input.prevPoint,
    input.baselinePrevPoint,
  )

  // Canal 2 (en Scénario médian uniquement) : bras de fer juridique non résolu avec la BCE / traités UE (Palier D)
  // En Rupture / Révision des traités et Programme à 100 %, l'obstacle juridique UE est levé par hypothèse,
  // mais les contraintes macroéconomiques réelles (fondamentaux dette/déficit + Canal 1) restent actives.
  const conflitUeNonResolu =
    input.scenario === 'median' && Boolean(input.levers.treatyConfrontationRisk)
  const spreadChocUe = computeUeConflictSpread(
    env,
    conflitUeNonResolu,
    input.prevPoint.deficitPct,
  )
  const spreadBonusCredibilite = computeCredibilityBonus(
    env,
    input.levers,
    conflitUeNonResolu,
    input.prevPoint.deficitPct,
    input.baselinePrevPoint.deficitPct,
  )

  const spreadSouverainBrut = clamp(
    fundamental.effetDetteSpread +
      fundamental.effetDeficitSpread +
      spreadChocBudgetaire +
      spreadChocUe +
      spreadBonusCredibilite,
    env.financesCoeff.spreadMin,
    env.financesCoeff.spreadMax,
  )
  return spreadSouverainBrut * partMarchePrive
}

export function computePublicFinances(
  env: MacroEnvironment,
  input: PublicFinancesInput,
): PublicFinancesResult {
  const trendNominalFactor = computeTrendNominalFactor(env, input)
  const {
    recettesMd,
    recettesNouvellesDirectesMd,
  } = computeRevenues(env, input, trendNominalFactor)
  const depensesPrimairesMd = computePrimarySpending(env, input, trendNominalFactor)
  const monetaryLevers = computeMonetaryInterestLevers(env, input)

  // Leviers monétaires et Trésor sur la charge d'intérêts (grille à 4 paliers + amortissement naturel du stock BCE)
  const spreadSouverain = computeSovereignSpread(
    env,
    input,
    monetaryLevers.partMarchePrive,
  )

  // Spread souverain OAT : fondamentaux continus (Laubach 2009 ; Borgy et al. 2011) + symétrie stricte des chocs de crédibilité
  const tauxMarche = Math.max(
    env.financesCoeff.minMarketRate,
    input.baselinePoint.marketRate + spreadSouverain,
  )
  const mu = env.baseline2026.rolloverRate
  const deltaTauxApparent =
    (1 - mu) * input.previousState.deltaTauxApparent + mu * spreadSouverain

  // Dynamique complète de la charge d'intérêts :
  // - renouvellement progressif du stock de base au rythme mu (8,5 ans) ;
  // - écart de dette cumulé (y compris les rachats de titres financiers hors déficit type Engie ~48 Md€, demi-année à l'émission)
  //   financé au taux marginal OAT de marché (tauxMarche).
  const achatsTitresMd = input.levers.equityPurchasesDebtBn?.[input.year] ?? 0
  const ecartDetteBaseMd =
    input.prevPoint.debtBn - input.baselinePrevPoint.debtBn + 0.5 * achatsTitresMd
  const chargeInteretsMd = Math.max(
    0,
    input.baselinePoint.interestExpenseBn *
      (input.deflateur / input.baselinePoint.deflator) +
      (tauxMarche / 100) * ecartDetteBaseMd +
      (deltaTauxApparent / 100) * input.baselinePrevPoint.debtBn -
      monetaryLevers.leviersMonetairesMd,
  )
  const tauxApparent =
    input.prevPoint.debtBn > 0
      ? (chargeInteretsMd / input.prevPoint.debtBn) * 100
      : env.baseline2026.implicitRatePct

  const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
  const deficitMd = depensesTotalesMd - recettesMd
  const detteMd = input.prevPoint.debtBn + deficitMd + achatsTitresMd

  return {
    recettesMd,
    recettesNouvellesDirectesMd,
    depensesPrimairesMd,
    chargeInteretsMd,
    depensesTotalesMd,
    deficitMd,
    detteMd,
    spreadSouverain,
    tauxMarche,
    tauxApparent,
    achatsTitresMd,
    nextState: { deltaTauxApparent },
  }
}
