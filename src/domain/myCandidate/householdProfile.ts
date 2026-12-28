/** Types et validation pure de la saisie du profil foyer (Étape 1 « Votre foyer »). */
import type {
  WealthExposure,
  HouseholdHousing,
  HouseholdProfile,
  FamilyStatus,
  EmploymentStatus,
} from './householdTax'

/** Bornes et invariants canoniques du foyer, partagés par le formulaire, le brouillon et la fiscalité. */
export const HOUSEHOLD_LIMITS = {
  taxableNetIncome: { min: 0, max: 1_000_000 },
  age: { min: 18, max: 95 },
  childCount: { min: 0, max: 8 },
  parentIsoleMinChildCount: 1,
  children14PlusCount: { min: 0, max: 8 },
} as const

export const FAMILY_STATUSES: readonly FamilyStatus[] = [
  'celibataire',
  'couple',
  'parent_isole',
  'veuf',
]

export const EMPLOYMENT_STATUSES: readonly EmploymentStatus[] = [
  'salarie_prive',
  'fonctionnaire',
  'independant',
  'retraite',
  'etudiant_jeune',
  'sans_emploi',
]

export const HOUSEHOLD_HOUSINGS: readonly HouseholdHousing[] = [
  'non_precise',
  'locataire_prive',
  'locataire_hlm',
  'proprietaire',
]

export const WEALTH_EXPOSURES: readonly WealthExposure[] = [
  'standard',
  'patrimoine_sup_1_3m',
  'patrimoine_sup_100m',
  'succession_en_vue',
]

export function isFamilyStatus(value: unknown): value is FamilyStatus {
  return typeof value === 'string' && (FAMILY_STATUSES as readonly string[]).includes(value)
}

export function isEmploymentStatus(value: unknown): value is EmploymentStatus {
  return typeof value === 'string' && (EMPLOYMENT_STATUSES as readonly string[]).includes(value)
}

export function isHouseholdHousing(value: unknown): value is HouseholdHousing {
  return typeof value === 'string' && (HOUSEHOLD_HOUSINGS as readonly string[]).includes(value)
}

export function isWealthExposure(value: unknown): value is WealthExposure {
  return typeof value === 'string' && (WEALTH_EXPOSURES as readonly string[]).includes(value)
}

/** La case L (CGI art. 195-1-a) n’est ouverte qu’aux célibataires ou veufs sans enfant à charge. */
export function isBoxLEligible(
  familyStatus: FamilyStatus | null,
  childCount: number | null,
): boolean {
  return (
    (familyStatus === 'celibataire' || familyStatus === 'veuf') &&
    childCount === HOUSEHOLD_LIMITS.childCount.min
  )
}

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

export type HouseholdField =
  | 'taxableNetIncome'
  | 'familyStatus'
  | 'childCount'
  | 'age'
  | 'employmentStatus'
  | 'hasChildUnder3'
  | 'children14PlusCount'
  | 'boxL'
  | 'hadThreeOrMoreChildren'
  | 'housing'
  | 'wealthExposure'
  | 'highEnergySpending'

export type HouseholdValidationErrorCode =
  | 'missing'
  | 'invalid_type'
  | 'out_of_range'
  | 'inconsistent'

export interface HouseholdValidationError {
  readonly field: HouseholdField
  readonly code: HouseholdValidationErrorCode
  readonly message: string
}

export type HouseholdValidationResult =
  | { readonly ok: true; readonly profile: HouseholdProfile }
  | { readonly ok: false; readonly errors: readonly HouseholdValidationError[] }

const FIELD_LABELS: Record<HouseholdField, string> = {
  taxableNetIncome: 'revenu net imposable',
  familyStatus: 'situation familiale',
  childCount: 'nombre d’enfants',
  age: 'tranche d’âge',
  employmentStatus: 'statut professionnel',
  hasChildUnder3: 'enfant de moins de 3 ans',
  children14PlusCount: 'nombre d’enfants de 14 ans ou plus',
  boxL: 'case L',
  hadThreeOrMoreChildren: 'trois enfants ou plus',
  housing: 'logement',
  wealthExposure: 'exposition patrimoine',
  highEnergySpending: 'dépense énergie',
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

/**
 * Validation canonique unique du foyer.
 * Retourne soit un profil complet, soit des erreurs structurées ; les champs
 * optionnels sont validés uniquement lorsqu’ils sont renseignés.
 */
export function validateHouseholdInput(saisie: HouseholdInput): HouseholdValidationResult {
  const errors: HouseholdValidationError[] = []
  const ajouter = (
    field: HouseholdField,
    code: HouseholdValidationErrorCode,
    message: string,
  ) => {
    errors.push({ field, code, message })
  }

  const income = saisie.taxableNetIncome
  if (income === null) {
    ajouter('taxableNetIncome', 'missing', 'Le revenu net imposable est obligatoire.')
  } else if (
    typeof income !== 'number' ||
    !Number.isFinite(income) ||
    income < HOUSEHOLD_LIMITS.taxableNetIncome.min ||
    income > HOUSEHOLD_LIMITS.taxableNetIncome.max
  ) {
    ajouter(
      'taxableNetIncome',
      'out_of_range',
      `Le revenu net imposable doit être compris entre ${HOUSEHOLD_LIMITS.taxableNetIncome.min} et ${HOUSEHOLD_LIMITS.taxableNetIncome.max} €.`,
    )
  }

  const familyStatus = saisie.familyStatus
  if (familyStatus === null) {
    ajouter('familyStatus', 'missing', 'La situation familiale est obligatoire.')
  } else if (!isFamilyStatus(familyStatus)) {
    ajouter('familyStatus', 'invalid_type', 'La situation familiale n’est pas reconnue.')
  }

  const childCount = saisie.childCount
  if (childCount === null) {
    ajouter('childCount', 'missing', 'Le nombre d’enfants à charge est obligatoire.')
  } else if (
    typeof childCount !== 'number' ||
    !Number.isInteger(childCount) ||
    childCount < HOUSEHOLD_LIMITS.childCount.min ||
    childCount > HOUSEHOLD_LIMITS.childCount.max
  ) {
    ajouter(
      'childCount',
      'out_of_range',
      `Le nombre d’enfants à charge doit être un entier entre ${HOUSEHOLD_LIMITS.childCount.min} et ${HOUSEHOLD_LIMITS.childCount.max}.`,
    )
  } else if (
    familyStatus === 'parent_isole' &&
    childCount < HOUSEHOLD_LIMITS.parentIsoleMinChildCount
  ) {
    ajouter(
      'childCount',
      'inconsistent',
      'Un parent isolé doit déclarer au moins un enfant à charge.',
    )
  }

  const age = saisie.age
  if (age === null) {
    ajouter('age', 'missing', 'La tranche d’âge est obligatoire.')
  } else if (
    typeof age !== 'number' ||
    !Number.isInteger(age) ||
    age < HOUSEHOLD_LIMITS.age.min ||
    age > HOUSEHOLD_LIMITS.age.max
  ) {
    ajouter(
      'age',
      'out_of_range',
      `L’âge doit être un entier entre ${HOUSEHOLD_LIMITS.age.min} et ${HOUSEHOLD_LIMITS.age.max} ans.`,
    )
  }

  if (saisie.children14PlusCount !== undefined) {
    const children14PlusCount = saisie.children14PlusCount
    if (
      typeof children14PlusCount !== 'number' ||
      !Number.isInteger(children14PlusCount) ||
      children14PlusCount < HOUSEHOLD_LIMITS.children14PlusCount.min ||
      children14PlusCount > HOUSEHOLD_LIMITS.children14PlusCount.max
    ) {
      ajouter(
        'children14PlusCount',
        'out_of_range',
        `Le nombre d’enfants de 14 ans ou plus doit être un entier entre ${HOUSEHOLD_LIMITS.children14PlusCount.min} et ${HOUSEHOLD_LIMITS.children14PlusCount.max}.`,
      )
    } else if (typeof childCount === 'number' && Number.isInteger(childCount)) {
      if (children14PlusCount > childCount) {
        ajouter(
          'children14PlusCount',
          'inconsistent',
          'Le nombre d’enfants de 14 ans ou plus ne peut pas dépasser le nombre d’enfants à charge.',
        )
      }
    } else if (children14PlusCount > 0) {
      ajouter(
        'children14PlusCount',
        'inconsistent',
        'Le nombre d’enfants de 14 ans ou plus nécessite de renseigner le nombre d’enfants à charge.',
      )
    }
  }

  if (saisie.hasChildUnder3 !== undefined) {
    if (typeof saisie.hasChildUnder3 !== 'boolean') {
      ajouter('hasChildUnder3', 'invalid_type', 'Le champ enfant de moins de 3 ans est invalide.')
    } else if (saisie.hasChildUnder3 && childCount === HOUSEHOLD_LIMITS.childCount.min) {
      ajouter(
        'hasChildUnder3',
        'inconsistent',
        'Un enfant de moins de 3 ans ne peut pas être déclaré sans enfant à charge.',
      )
    }
  }

  if (saisie.boxL !== undefined) {
    if (typeof saisie.boxL !== 'boolean') {
      ajouter('boxL', 'invalid_type', 'La case L est invalide.')
    } else if (saisie.boxL && !isBoxLEligible(familyStatus, childCount)) {
      ajouter(
        'boxL',
        'inconsistent',
        'La case L n’est ouverte qu’aux célibataires ou veufs sans enfant à charge.',
      )
    }
  }

  if (
    saisie.hadThreeOrMoreChildren !== undefined &&
    typeof saisie.hadThreeOrMoreChildren !== 'boolean'
  ) {
    ajouter(
      'hadThreeOrMoreChildren',
      'invalid_type',
      'Le champ trois enfants ou plus est invalide.',
    )
  }

  if (
    saisie.employmentStatus !== undefined &&
    !isEmploymentStatus(saisie.employmentStatus)
  ) {
    ajouter('employmentStatus', 'invalid_type', 'Le statut professionnel n’est pas reconnu.')
  }

  if (saisie.housing !== undefined && !isHouseholdHousing(saisie.housing)) {
    ajouter('housing', 'invalid_type', 'Le type de logement n’est pas reconnu.')
  }

  if (saisie.wealthExposure !== undefined && !isWealthExposure(saisie.wealthExposure)) {
    ajouter('wealthExposure', 'invalid_type', 'L’exposition patrimoniale n’est pas reconnue.')
  }

  if (
    saisie.highEnergySpending !== undefined &&
    typeof saisie.highEnergySpending !== 'boolean'
  ) {
    ajouter('highEnergySpending', 'invalid_type', 'Le champ forte dépense énergie est invalide.')
  }

  if (errors.length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    profile: {
      taxableNetIncome: income as number,
      familyStatus: familyStatus as FamilyStatus,
      childCount: childCount as number,
      age: age as number,
      employmentStatus: saisie.employmentStatus,
      hasChildUnder3: saisie.hasChildUnder3,
      children14PlusCount: saisie.children14PlusCount,
      boxL: saisie.boxL,
      hadThreeOrMoreChildren: saisie.hadThreeOrMoreChildren,
      housing: saisie.housing,
      wealthExposure: saisie.wealthExposure,
      highEnergySpending: saisie.highEnergySpending,
    },
  }
}

/** Retourne un `ProfilFoyer` complet uniquement si la validation canonique réussit. */
export function buildHouseholdProfile(saisie: HouseholdInput): HouseholdProfile | null {
  const resultat = validateHouseholdInput(saisie)
  return resultat.ok ? resultat.profile : null
}

/**
 * Indique si une saisie peut être persistée en brouillon :
 * seuls les champs obligatoires encore manquants sont tolérés (reprise en cours de saisie).
 */
export function isHouseholdInputPersistable(saisie: HouseholdInput): boolean {
  const resultat = validateHouseholdInput(saisie)
  return resultat.ok || resultat.errors.every((error) => error.code === 'missing')
}

/** Liste les champs obligatoires manquants ou hors bornes pour guider l'utilisateur. */
export function listMissingHouseholdFields(saisie: HouseholdInput): string[] {
  const resultat = validateHouseholdInput(saisie)
  if (resultat.ok) return []
  const vus = new Set<HouseholdField>()
  const champs: string[] = []
  for (const error of resultat.errors) {
    if (vus.has(error.field)) continue
    vus.add(error.field)
    champs.push(FIELD_LABELS[error.field])
  }
  return champs
}
