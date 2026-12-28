/** Calculs socio-fiscaux purs de référence (barème IR, QF, décote, CSG, prestations, ERFS). */
import type { TaxSchedulesByCandidate } from '../macroeconomics/taxBrackets'
import { createDistributionModule, type DistributionModule } from '../macroeconomics/distribution'
import type { DistributionCalibration } from '../shared/dataContracts'
import type { ReferenceTaxationData, ReferenceAgeBracket } from './contracts'
import {
  HOUSEHOLD_LIMITS,
  isBoxLEligible,
  isEmploymentStatus,
  isHouseholdHousing,
  isWealthExposure,
} from './householdProfile'

export type FamilyStatus = 'celibataire' | 'couple' | 'parent_isole' | 'veuf'

export type EmploymentStatus =
  | 'salarie_prive'
  | 'fonctionnaire'
  | 'independant'
  | 'retraite'
  | 'etudiant_jeune'
  | 'sans_emploi'

export type HouseholdHousing =
  | 'non_precise'
  | 'locataire_prive'
  | 'locataire_hlm'
  | 'proprietaire'

export type WealthExposure =
  | 'standard'
  | 'patrimoine_sup_1_3m'
  | 'patrimoine_sup_100m'
  | 'succession_en_vue'

export interface HouseholdProfile {
  taxableNetIncome: number
  familyStatus: FamilyStatus
  childCount: number
  age: number
  employmentStatus?: EmploymentStatus
  hasChildUnder3?: boolean
  children14PlusCount?: number
  boxL?: boolean
  hadThreeOrMoreChildren?: boolean
  housing?: HouseholdHousing
  wealthExposure?: WealthExposure
  highEnergySpending?: boolean
}

export interface ReferenceIncomeTaxDetail {
  netIncomeTax: number
  incomeTaxWithoutQuotient: number
  familyQuotientBenefit: number
  uncappedFamilyQuotientBenefit: number
  taxDiscount: number
  marginalRate: number
  boxLActive: boolean
  boxTActive: boolean
}

export interface HouseholdTaxDiagnosis {
  taxableNetIncome: number
  netIncomeBeforeAllowance: number
  adultCount: number
  childCount: number
  taxShares: number
  consumptionUnits: number
  boxTActive: boolean
  boxLActive: boolean
  referenceIncomeTax: number
  incomeTaxDetail: ReferenceIncomeTaxDetail
  nonDeductibleCsg: number
  baseBenefits: number
  baseFamilyAllowances: number
  disposableIncome2026: number
  livingStandardPerCu2026: number
  initialClass: number
  quantile: number
  decile: number
}

export function createHouseholdTaxModule(deps: {
  taxation: ReferenceTaxationData
  taxSchedules: TaxSchedulesByCandidate
  distributionCalibration: DistributionCalibration
  distribution?: DistributionModule
}) {
  const {
    benefitSchedules2026: BENEFIT_SCHEDULES_2026,
    incomeTaxSchedule2026: INCOME_TAX_SCHEDULE_2026,
    nonDeductibleCsgRates2026: NON_DEDUCTIBLE_CSG_RATES_2026,
    ageBrackets: AGE_BRACKETS,
  } = deps.taxation
  const TAX_SCHEDULES = deps.taxSchedules
  const { distributionErfs2026: erfs2026Distribution } = deps.distribution ?? createDistributionModule(deps.distributionCalibration)















  const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

  /** Retourne la tranche d'âge correspondant à un âge entier dans [18, 95], ou `null`. */
  function ageBracketFromAge(age: number | null): ReferenceAgeBracket | null {
    if (age === null || !Number.isFinite(age)) return null
    const a = Math.round(age)
    return AGE_BRACKETS.find((t) => a >= t.min && a <= t.max) ?? null
  }

  function normalizeHouseholdProfile(profil: HouseholdProfile): {
    taxableNetIncome: number
    familyStatus: FamilyStatus
    childCount: number
    age: number
    employmentStatus: EmploymentStatus
    hasChildUnder3: boolean
    children14PlusCount: number
    boxL: boolean
    hadThreeOrMoreChildren: boolean
    housing: HouseholdHousing
    wealthExposure: WealthExposure
    highEnergySpending: boolean
  } {
    const revenuNetImposable = Number.isFinite(profil.taxableNetIncome)
      ? clamp(
          profil.taxableNetIncome,
          HOUSEHOLD_LIMITS.taxableNetIncome.min,
          HOUSEHOLD_LIMITS.taxableNetIncome.max,
        )
      : HOUSEHOLD_LIMITS.taxableNetIncome.min
    const age = Number.isFinite(profil.age)
      ? clamp(Math.round(profil.age), HOUSEHOLD_LIMITS.age.min, HOUSEHOLD_LIMITS.age.max)
      : 40
    const rawEnfants = Number.isFinite(profil.childCount)
      ? clamp(
          Math.round(profil.childCount),
          HOUSEHOLD_LIMITS.childCount.min,
          HOUSEHOLD_LIMITS.childCount.max,
        )
      : HOUSEHOLD_LIMITS.childCount.min
    const nbEnfants =
      profil.familyStatus === 'parent_isole'
        ? Math.max(HOUSEHOLD_LIMITS.parentIsoleMinChildCount, rawEnfants)
        : rawEnfants
    const nbEnfants14Plus = clamp(
      Math.round(profil.children14PlusCount ?? 0),
      HOUSEHOLD_LIMITS.children14PlusCount.min,
      nbEnfants,
    )
    const statutPro: EmploymentStatus = isEmploymentStatus(profil.employmentStatus)
      ? profil.employmentStatus
      : age >= 65
        ? 'retraite'
        : 'salarie_prive'
    const caseLEligible = isBoxLEligible(profil.familyStatus, nbEnfants)

    return {
      taxableNetIncome: revenuNetImposable,
      familyStatus: profil.familyStatus,
      childCount: nbEnfants,
      age,
      employmentStatus: statutPro,
      hasChildUnder3: Boolean(profil.hasChildUnder3) && nbEnfants >= 1,
      children14PlusCount: nbEnfants14Plus,
      boxL: caseLEligible && Boolean(profil.boxL),
      hadThreeOrMoreChildren: Boolean(profil.hadThreeOrMoreChildren),
      housing: isHouseholdHousing(profil.housing) ? profil.housing : 'non_precise',
      wealthExposure: isWealthExposure(profil.wealthExposure) ? profil.wealthExposure : 'standard',
      highEnergySpending: Boolean(profil.highEnergySpending),
    }
  }

  /**
   * Calcule le nombre de parts fiscales (CGI socle 2026) :
   * - couple ou veuf avec enfant à charge : base 2,0 parts ; sinon 1,0 part
   * - enfants à charge : +0,5 (1er), +0,5 (2e), +1,0 dès le 3e
   * - case T (parent isolé avec >= 1 enfant) : +0,5 part supplémentaire
   * - case L (célibataire ou veuf, 0 enfant à charge, ayant élevé seul(e) >= 1 enfant pendant >= 5 ans) : +0,5 part (max 1,5), non cumulable avec case T.
   */
  function computeTaxShares(
    profil: Pick<HouseholdProfile, 'familyStatus' | 'childCount' | 'boxL'>,
  ): number {
    const n = Number.isFinite(profil.childCount)
      ? clamp(
          Math.round(profil.childCount),
          HOUSEHOLD_LIMITS.childCount.min,
          HOUSEHOLD_LIMITS.childCount.max,
        )
      : HOUSEHOLD_LIMITS.childCount.min
    const nbEnfants =
      profil.familyStatus === 'parent_isole'
        ? Math.max(HOUSEHOLD_LIMITS.parentIsoleMinChildCount, n)
        : n

    let parts =
      profil.familyStatus === 'couple' ||
      (profil.familyStatus === 'veuf' && nbEnfants >= 1)
        ? 2.0
        : 1.0

    if (nbEnfants === 1) parts += 0.5
    else if (nbEnfants === 2) parts += 1.0
    else if (nbEnfants >= 3) parts += 1.0 + (nbEnfants - 2)

    if (profil.familyStatus === 'parent_isole' && nbEnfants >= 1) {
      parts += 0.5
    } else if (
      (profil.familyStatus === 'celibataire' || profil.familyStatus === 'veuf') &&
      nbEnfants === 0 &&
      profil.boxL
    ) {
      parts += 0.5
    }

    return parts
  }

  /**
   * Unités de consommation INSEE (échelle OCDE modifiée) :
   * 1,0 + 0,5 * couple + 0,3 * n_<14 + 0,5 * n_>=14.
   */
  function computeConsumptionUnits(
    profil: Pick<HouseholdProfile, 'familyStatus' | 'childCount' | 'children14PlusCount'>,
  ): number {
    const rawN = Number.isFinite(profil.childCount)
      ? clamp(
          Math.round(profil.childCount),
          HOUSEHOLD_LIMITS.childCount.min,
          HOUSEHOLD_LIMITS.childCount.max,
        )
      : HOUSEHOLD_LIMITS.childCount.min
    const n =
      profil.familyStatus === 'parent_isole'
        ? Math.max(HOUSEHOLD_LIMITS.parentIsoleMinChildCount, rawN)
        : rawN
    const n14Plus = clamp(
      Math.round(profil.children14PlusCount ?? 0),
      HOUSEHOLD_LIMITS.children14PlusCount.min,
      n,
    )
    const nMoins14 = n - n14Plus
    const couple = profil.familyStatus === 'couple' ? 1 : 0
    return 1.0 + 0.5 * couple + 0.3 * nMoins14 + 0.5 * n14Plus
  }

  function computeTaxPerShare2026(revenuParPart: number): { tax: number; marginalRate: number } {
    const r = Math.max(0, revenuParPart)
    let impot = 0
    let plancher = 0
    let tauxMarginal = 0

    for (const tranche of INCOME_TAX_SCHEDULE_2026.brackets) {
      if (r <= plancher) break
      const baseTranche = Math.min(r, tranche.ceiling) - plancher
      impot += baseTranche * tranche.rate
      tauxMarginal = tranche.rate
      plancher = tranche.ceiling
    }
    return { tax: impot, marginalRate: tauxMarginal }
  }

  /**
   * Calcule l'IR de référence (barème 2026 revenus 2025) avec plafonds de quotient familial
   * (1 807 € standard, 4 262 € case T, 1 079 € case L) et décote.
   */
  function computeReferenceIncomeTax(
    revenuNetImposable: number,
    parts: number,
    situationFamiliale: FamilyStatus,
    nbEnfants: number,
    caseL = false,
  ): ReferenceIncomeTaxDetail {
    const revenu = Math.max(0, revenuNetImposable)
    const partsBase = situationFamiliale === 'couple' ? 2.0 : 1.0
    const caseTActive = situationFamiliale === 'parent_isole' && nbEnfants >= 1
    const caseLActive =
      (situationFamiliale === 'celibataire' || situationFamiliale === 'veuf') &&
      nbEnfants === 0 &&
      caseL &&
      !caseTActive

    const sansQf = computeTaxPerShare2026(revenu / partsBase)
    const avecQf = computeTaxPerShare2026(revenu / Math.max(1, parts))
    const irSansQf = sansQf.tax * partsBase
    const irAvecQf = avecQf.tax * Math.max(1, parts)
    const avantageNonPlafonne = Math.max(0, irSansQf - irAvecQf)

    let plafondQf: number
    if (caseLActive) {
      plafondQf = INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.halfShareBoxL
    } else if (caseTActive) {
      const demiPartsAuDelaCaseT = Math.max(0, (parts - partsBase - 1.0) * 2)
      plafondQf =
        INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.singleParentBoxTShare +
        demiPartsAuDelaCaseT * INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.standardHalfShare
    } else {
      const demiPartsSupp = Math.max(0, (parts - partsBase) * 2)
      plafondQf = demiPartsSupp * INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.standardHalfShare
    }

    const avantageQf = Math.min(avantageNonPlafonne, plafondQf)
    const irAvantDecote = Math.max(0, irSansQf - avantageQf)

    const estCouple = situationFamiliale === 'couple'
    const seuil = estCouple
      ? INCOME_TAX_SCHEDULE_2026.taxDiscount.coupleThreshold
      : INCOME_TAX_SCHEDULE_2026.taxDiscount.singleThreshold
    const forfait = estCouple
      ? INCOME_TAX_SCHEDULE_2026.taxDiscount.coupleFlatAmount
      : INCOME_TAX_SCHEDULE_2026.taxDiscount.singleFlatAmount

    const decote =
      irAvantDecote > 0 && irAvantDecote < seuil
        ? Math.max(0, forfait - INCOME_TAX_SCHEDULE_2026.taxDiscount.rate * irAvantDecote)
        : 0

    return {
      netIncomeTax: Math.max(0, irAvantDecote - decote),
      incomeTaxWithoutQuotient: irSansQf,
      familyQuotientBenefit: avantageQf,
      uncappedFamilyQuotientBenefit: avantageNonPlafonne,
      taxDiscount: decote,
      marginalRate: avecQf.marginalRate,
      boxLActive: caseLActive,
      boxTActive: caseTActive,
    }
  }

  function computeTaxPerShare14Brackets(revenuParPart: number): number {
    const bareme = TAX_SCHEDULES.melenchon?.incomeTax
    if (!bareme) return 0
    const r = Math.max(0, revenuParPart)
    let impot = 0

    for (let i = 0; i < bareme.thresholds.length; i++) {
      const plancher = bareme.thresholds[i]
      const plafond = i + 1 < bareme.thresholds.length ? bareme.thresholds[i + 1]! : Number.POSITIVE_INFINITY
      if (plancher === undefined || r <= plancher) break
      const baseTranche = Math.min(r, plafond) - plancher
      impot += baseTranche * ((bareme.rate[i] ?? 0) / 100)
    }
    return impot
  }

  /**
   * Calcule l'IR selon le barème 14 tranches exact de Mélenchon (amendement n° 141 PLF 2027),
   * avec clause de sauvegarde : si le revenu net mensuel par adulte <= 4 000 €, ΔIR <= 0.
   */
  function computeMelenchonIncomeTax(
    revenuNetImposable: number,
    parts: number,
    situationFamiliale: FamilyStatus,
    nbEnfants: number,
    caseL = false,
    revenuNetMensuelParAdulte?: number,
  ): number {
    const detailBase = computeReferenceIncomeTax(revenuNetImposable, parts, situationFamiliale, nbEnfants, caseL)
    const revenu = Math.max(0, revenuNetImposable)
    const partsBase = situationFamiliale === 'couple' ? 2.0 : 1.0
    const irSansQf14 = computeTaxPerShare14Brackets(revenu / partsBase) * partsBase
    const irAvecQf14 = computeTaxPerShare14Brackets(revenu / Math.max(1, parts)) * Math.max(1, parts)
    const avantageNonPlafonne = Math.max(0, irSansQf14 - irAvecQf14)

    let plafondQf: number
    if (detailBase.boxLActive) {
      plafondQf = INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.halfShareBoxL
    } else if (detailBase.boxTActive) {
      const demiPartsAuDelaCaseT = Math.max(0, (parts - partsBase - 1.0) * 2)
      plafondQf =
        INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.singleParentBoxTShare +
        demiPartsAuDelaCaseT * INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.standardHalfShare
    } else {
      plafondQf = Math.max(0, (parts - partsBase) * 2) * INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.standardHalfShare
    }

    const irBrut14 = Math.max(0, irSansQf14 - Math.min(avantageNonPlafonne, plafondQf))
    const nbAdultes = situationFamiliale === 'couple' ? 2 : 1
    const netMensuel =
      revenuNetMensuelParAdulte ?? reconstructNetIncomeBeforeAllowance(revenu, nbAdultes) / 12 / nbAdultes

    // Clause de sauvegarde : <= 4 000 € net/mois/adulte => aucun perdant (ΔIR <= 0)
    if (netMensuel <= 4_000) {
      return Math.min(irBrut14, detailBase.netIncomeTax)
    }
    return irBrut14
  }

  function reconstructNetIncomeBeforeAllowance(
    revenuNetImposable: number,
    nbAdultes: number,
  ): number {
    const r = Math.max(0, revenuNetImposable)
    if (r <= 0) return 0
    const minAb = INCOME_TAX_SCHEDULE_2026.allowance10Pct.minPerAdult * nbAdultes
    const maxAb = INCOME_TAX_SCHEDULE_2026.allowance10Pct.maxPerAdult * nbAdultes
    const abattementTheorique = r * (INCOME_TAX_SCHEDULE_2026.allowance10Pct.rate / (1 - INCOME_TAX_SCHEDULE_2026.allowance10Pct.rate))
    return r + clamp(abattementTheorique, minAb, maxAb)
  }

  function computeNonDeductibleCsg(
    revenuNetAvantAbattement: number,
    revenuNetImposable: number,
    statutPro: EmploymentStatus,
    parts: number,
  ): number {
    if (revenuNetAvantAbattement <= 0) return 0
    if (statutPro === 'retraite') {
      const demiPartsSupp = Math.max(0, (parts - 1) * 2)
      const offset = demiPartsSupp * NON_DEDUCTIBLE_CSG_RATES_2026.rfrBonusPerHalfShare
      const tranche = NON_DEDUCTIBLE_CSG_RATES_2026.retiredRfr1ShareBrackets.find(
        (t) => revenuNetImposable <= t.ceiling + offset,
      )
      const taux = tranche ? tranche.rate : 0.029
      return revenuNetAvantAbattement * taux
    }
    const taux = NON_DEDUCTIBLE_CSG_RATES_2026[statutPro]
    return revenuNetAvantAbattement * taux
  }

  function computeFamilyAllowances2026(
    revenuNetImposable: number,
    nbEnfants: number,
    nbEnfants14Plus = 0,
  ): number {
    if (nbEnfants < 2) return 0
    const enfSupp = Math.max(0, nbEnfants - 2)
    const tranches = BENEFIT_SCHEDULES_2026.familyAllowances.brackets
    if (tranches.length === 0) return 0
    const tranche = (tranches.find((t) => revenuNetImposable <= t.baseCeiling + enfSupp * t.bonusPerExtraChild)
      ?? tranches[tranches.length - 1])!
    const mensuelBase =
      tranche.monthlyAmount2Children + enfSupp * tranche.monthlyAmountPerExtraChild
    const nbMajorables = Math.min(nbEnfants14Plus, nbEnfants - (nbEnfants === 2 ? 1 : 0))
    const coefTranche = tranche.monthlyAmount2Children / tranches[0]!.monthlyAmount2Children
    const majorationMensuelle =
      nbMajorables * BENEFIT_SCHEDULES_2026.familyAllowances.monthlyAge14Bonus * coefTranche
    return (mensuelBase + majorationMensuelle) * 12
  }

  function computeBaseBenefits2026(
    revenuNetImposable: number,
    situationFamiliale: FamilyStatus,
    nbEnfants: number,
    nbEnfants14Plus: number,
    age: number,
  ): { familyAllowances: number; total: number } {
    const allocationsFamiliales = computeFamilyAllowances2026(
      revenuNetImposable,
      nbEnfants,
      nbEnfants14Plus,
    )
    const asf =
      situationFamiliale === 'parent_isole' && nbEnfants >= 1
        ? BENEFIT_SCHEDULES_2026.monthlyAsfPerChild * nbEnfants * 12
        : 0

    let rsa = 0
    if (revenuNetImposable <= 0 && (age >= 25 || (situationFamiliale === 'parent_isole' && nbEnfants >= 1))) {
      const bareme = BENEFIT_SCHEDULES_2026.monthlyBaseRsa
      if (situationFamiliale === 'parent_isole' && nbEnfants >= 1) {
        rsa = (bareme.singleParent1Child + (nbEnfants - 1) * bareme.extraChildBonus) * 12
      } else if (situationFamiliale === 'couple') {
        rsa = (bareme.couple + nbEnfants * bareme.extraChildBonus) * 12
      } else {
        rsa = (bareme.single + nbEnfants * bareme.extraChildBonus) * 12
      }
    }

    return {
      familyAllowances: allocationsFamiliales,
      total: allocationsFamiliales + asf + rsa,
    }
  }

  /** Recherche binaire du quantile dans les 1 001 bornes de `DISTRIBUTION_2026`. */
  function locateInDistribution2026(niveauVieParUc: number): {
    initialClass: number
    quantile: number
    decile: number
  } {
    const { bounds } = erfs2026Distribution()
    const n = bounds.length - 1
    if (n <= 0) return { initialClass: 0, quantile: 0.5, decile: 1 }
    const val = Math.max(0, niveauVieParUc)
    let bas = 0
    let haut = n - 1
    while (bas < haut) {
      const milieu = (bas + haut + 1) >> 1
      if (bounds[milieu]! <= val) bas = milieu
      else haut = milieu - 1
    }
    const classeInitiale = clamp(bas, 0, n - 1)
    const quantile = (classeInitiale + 0.5) / n
    const decile = Math.min(10, Math.floor(quantile * 10) + 1)
    return { initialClass: classeInitiale, quantile, decile }
  }

  /** Calcule le diagnostic socio-fiscal complet d'un foyer en 2026. */
  function diagnoseHouseholdTax(profil: HouseholdProfile): HouseholdTaxDiagnosis {
    const p = normalizeHouseholdProfile(profil)
    const nbAdultes = p.familyStatus === 'couple' ? 2 : 1
    const partsFiscales = computeTaxShares(p)
    const unitesConsommation = computeConsumptionUnits(p)
    const detailIr = computeReferenceIncomeTax(
      p.taxableNetIncome,
      partsFiscales,
      p.familyStatus,
      p.childCount,
      p.boxL,
    )
    const revenuNetAvantAbattement =
      p.employmentStatus === 'etudiant_jeune' || p.employmentStatus === 'sans_emploi'
        ? p.taxableNetIncome
        : reconstructNetIncomeBeforeAllowance(p.taxableNetIncome, nbAdultes)
    const csgNonDeductible = computeNonDeductibleCsg(
      revenuNetAvantAbattement,
      p.taxableNetIncome,
      p.employmentStatus,
      partsFiscales,
    )
    const prestations = computeBaseBenefits2026(
      p.taxableNetIncome,
      p.familyStatus,
      p.childCount,
      p.children14PlusCount,
      p.age,
    )
    const revenuDisponible2026 = Math.max(
      0,
      revenuNetAvantAbattement - detailIr.netIncomeTax - csgNonDeductible + prestations.total,
    )
    const niveauVieParUc2026 = revenuDisponible2026 / unitesConsommation
    const { initialClass, quantile, decile } = locateInDistribution2026(niveauVieParUc2026)

    return {
      taxableNetIncome: p.taxableNetIncome,
      netIncomeBeforeAllowance: revenuNetAvantAbattement,
      adultCount: nbAdultes,
      childCount: p.childCount,
      taxShares: partsFiscales,
      consumptionUnits: unitesConsommation,
      boxTActive: detailIr.boxTActive,
      boxLActive: detailIr.boxLActive,
      referenceIncomeTax: detailIr.netIncomeTax,
      incomeTaxDetail: detailIr,
      nonDeductibleCsg: csgNonDeductible,
      baseBenefits: prestations.total,
      baseFamilyAllowances: prestations.familyAllowances,
      disposableIncome2026: revenuDisponible2026,
      livingStandardPerCu2026: niveauVieParUc2026,
      initialClass: initialClass,
      quantile,
      decile,
    }
  }

  return {
    ageBracketFromAge,
    normalizeHouseholdProfile: normalizeHouseholdProfile,
    computeTaxShares: computeTaxShares,
    computeConsumptionUnits: computeConsumptionUnits,
    computeReferenceIncomeTax: computeReferenceIncomeTax,
    computeMelenchonIncomeTax: computeMelenchonIncomeTax,
    reconstructNetIncomeBeforeAllowance: reconstructNetIncomeBeforeAllowance,
    computeNonDeductibleCsg: computeNonDeductibleCsg,
    computeFamilyAllowances2026: computeFamilyAllowances2026,
    computeBaseBenefits2026: computeBaseBenefits2026,
    positionnerDansDistribution2026: locateInDistribution2026,
    diagnoseHouseholdTax: diagnoseHouseholdTax
  }
}

export type HouseholdTaxModule = ReturnType<typeof createHouseholdTaxModule>
