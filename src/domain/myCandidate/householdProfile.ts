/** Types et validation pure de la saisie du profil foyer (Étape 1 « Votre foyer »). */
import type {
  WealthExposure,
  HouseholdHousing,
  HouseholdProfile,
  FamilyStatus,
  EmploymentStatus,
} from './householdTax'

/**
 * État de saisie non pré-rempli du formulaire foyer.
 * Les 4 champs obligatoires commencent à `null` pour distinguer strictement
 * « non renseigné » (`null`) d'une valeur saisie comme `0 €` ou `0 enfant`.
 */
export interface HouseholdInput {
  taxableNetIncome: number | null
  familyStatus: FamilyStatus | null
  childCount: number | null
  age: number | null
  employmentStatus?: EmploymentStatus
  hasChildUnder3?: boolean
  children14PlusCount?: number
  boxL?: boolean
  hadThreeOrMoreChildren?: boolean
  housing?: HouseholdHousing
  wealthExposure?: WealthExposure
  highEnergySpending?: boolean
}

export const EMPTY_HOUSEHOLD_INPUT: HouseholdInput = {
  taxableNetIncome: null,
  familyStatus: null,
  childCount: null,
  age: null,
  housing: 'non_precise',
  wealthExposure: 'standard',
  highEnergySpending: false,
}

export function inputFromProfile(p: HouseholdProfile): HouseholdInput {
  return {
    taxableNetIncome: p.taxableNetIncome,
    familyStatus: p.familyStatus,
    childCount: p.childCount,
    age: p.age,
    employmentStatus: p.employmentStatus,
    hasChildUnder3: p.hasChildUnder3,
    children14PlusCount: p.children14PlusCount,
    boxL: p.boxL,
    hadThreeOrMoreChildren: p.hadThreeOrMoreChildren,
    housing: p.housing,
    wealthExposure: p.wealthExposure,
    highEnergySpending: p.highEnergySpending,
  }
}

/** Retourne un `ProfilFoyer` complet uniquement si les 4 champs obligatoires sont valides. */
export function buildHouseholdProfile(saisie: HouseholdInput): HouseholdProfile | null {
  if (
    saisie.taxableNetIncome === null ||
    !Number.isFinite(saisie.taxableNetIncome) ||
    saisie.taxableNetIncome < 0 ||
    saisie.taxableNetIncome > 1_000_000
  ) {
    return null
  }
  if (saisie.familyStatus === null) return null

  const minEnfants = saisie.familyStatus === 'parent_isole' ? 1 : 0
  if (
    saisie.childCount === null ||
    !Number.isInteger(saisie.childCount) ||
    saisie.childCount < minEnfants ||
    saisie.childCount > 8
  ) {
    return null
  }
  if (
    saisie.age === null ||
    !Number.isInteger(saisie.age) ||
    saisie.age < 18 ||
    saisie.age > 95
  ) {
    return null
  }

  return {
    taxableNetIncome: saisie.taxableNetIncome,
    familyStatus: saisie.familyStatus,
    childCount: saisie.childCount,
    age: saisie.age,
    employmentStatus: saisie.employmentStatus,
    hasChildUnder3: saisie.hasChildUnder3,
    children14PlusCount: saisie.children14PlusCount,
    boxL: saisie.boxL,
    hadThreeOrMoreChildren: saisie.hadThreeOrMoreChildren,
    housing: saisie.housing,
    wealthExposure: saisie.wealthExposure,
    highEnergySpending: saisie.highEnergySpending,
  }
}

/** Liste les champs obligatoires manquants ou hors bornes pour guider l'utilisateur. */
export function listMissingHouseholdFields(saisie: HouseholdInput): string[] {
  const manquants: string[] = []
  if (
    saisie.taxableNetIncome === null ||
    !Number.isFinite(saisie.taxableNetIncome) ||
    saisie.taxableNetIncome < 0 ||
    saisie.taxableNetIncome > 1_000_000
  ) {
    manquants.push('revenu net imposable')
  }
  if (saisie.familyStatus === null) {
    manquants.push('situation familiale')
  }
  const minEnfants = saisie.familyStatus === 'parent_isole' ? 1 : 0
  if (
    saisie.childCount === null ||
    !Number.isInteger(saisie.childCount) ||
    saisie.childCount < minEnfants ||
    saisie.childCount > 8
  ) {
    manquants.push('nombre d’enfants')
  }
  if (
    saisie.age === null ||
    !Number.isInteger(saisie.age) ||
    saisie.age < 18 ||
    saisie.age > 95
  ) {
    manquants.push('tranche d’âge')
  }
  return manquants
}
