import { describe, expect, it } from 'bun:test'
import {
  EMPTY_HOUSEHOLD_INPUT,
  HOUSEHOLD_LIMITS,
  buildHouseholdProfile,
  isBoxLEligible,
  isHouseholdInputPersistable,
  listMissingHouseholdFields,
  validateHouseholdInput,
  type HouseholdField,
  type HouseholdInput,
} from './householdProfile'

function baseInput(overrides: Partial<HouseholdInput> = {}): HouseholdInput {
  return {
    taxableNetIncome: 32_000,
    familyStatus: 'celibataire',
    childCount: 0,
    age: 35,
    ...overrides,
  }
}

function errorFields(input: HouseholdInput): HouseholdField[] {
  const result = validateHouseholdInput(input)
  return result.ok ? [] : result.errors.map((e) => e.field)
}

describe('validation canonique du foyer', () => {
  it('retourne des erreurs structurées pour la saisie vide et les libellés attendus', () => {
    const resultat = validateHouseholdInput(EMPTY_HOUSEHOLD_INPUT)
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) {
      expect(resultat.errors.map((e) => e.field)).toEqual([
        'taxableNetIncome',
        'familyStatus',
        'childCount',
        'age',
      ])
      expect(resultat.errors.every((e) => e.code === 'missing')).toBe(true)
    }
    expect(buildHouseholdProfile(EMPTY_HOUSEHOLD_INPUT)).toBeNull()
    const manquants = listMissingHouseholdFields(EMPTY_HOUSEHOLD_INPUT)
    expect(manquants).toContain('revenu net imposable')
    expect(manquants).toContain('situation familiale')
    expect(manquants).toContain('nombre d’enfants')
    expect(manquants).toContain('tranche d’âge')
  })

  it('accepte zéro enfant, les valeurs minimales et les valeurs maximales', () => {
    expect(buildHouseholdProfile(baseInput({ childCount: 0 }))).not.toBeNull()

    const min = buildHouseholdProfile(
      baseInput({
        taxableNetIncome: HOUSEHOLD_LIMITS.taxableNetIncome.min,
        age: HOUSEHOLD_LIMITS.age.min,
        childCount: HOUSEHOLD_LIMITS.childCount.min,
      }),
    )
    expect(min).not.toBeNull()
    expect(min!.taxableNetIncome).toBe(HOUSEHOLD_LIMITS.taxableNetIncome.min)

    const max = buildHouseholdProfile({
      taxableNetIncome: HOUSEHOLD_LIMITS.taxableNetIncome.max,
      familyStatus: 'couple',
      childCount: HOUSEHOLD_LIMITS.childCount.max,
      age: HOUSEHOLD_LIMITS.age.max,
      children14PlusCount: HOUSEHOLD_LIMITS.children14PlusCount.max,
      hasChildUnder3: true,
      hadThreeOrMoreChildren: true,
      housing: 'proprietaire',
      wealthExposure: 'patrimoine_sup_100m',
      employmentStatus: 'retraite',
      highEnergySpending: true,
    })
    expect(max).not.toBeNull()
    expect(max!.childCount).toBe(HOUSEHOLD_LIMITS.childCount.max)
    expect(max!.children14PlusCount).toBe(HOUSEHOLD_LIMITS.children14PlusCount.max)
    expect(max!.age).toBe(HOUSEHOLD_LIMITS.age.max)
  })

  it('rejette les bornes hors limites et les valeurs non entières', () => {
    expect(errorFields(baseInput({ taxableNetIncome: -1 }))).toContain('taxableNetIncome')
    expect(
      errorFields(baseInput({ taxableNetIncome: HOUSEHOLD_LIMITS.taxableNetIncome.max + 1 })),
    ).toContain('taxableNetIncome')
    expect(errorFields(baseInput({ age: HOUSEHOLD_LIMITS.age.min - 1 }))).toContain('age')
    expect(errorFields(baseInput({ age: HOUSEHOLD_LIMITS.age.max + 1 }))).toContain('age')
    expect(errorFields(baseInput({ age: 35.5 }))).toContain('age')
    expect(errorFields(baseInput({ childCount: HOUSEHOLD_LIMITS.childCount.max + 1 }))).toContain(
      'childCount',
    )
    expect(errorFields(baseInput({ childCount: -1 }))).toContain('childCount')
    expect(errorFields(baseInput({ childCount: 1.5 }))).toContain('childCount')
    expect(errorFields(baseInput({ children14PlusCount: -1 }))).toContain('children14PlusCount')
    expect(errorFields(baseInput({ children14PlusCount: 9 }))).toContain('children14PlusCount')
  })

  it('impose la cohérence enfants / statut familial', () => {
    expect(buildHouseholdProfile(baseInput({ familyStatus: 'parent_isole', childCount: 0 }))).toBeNull()
    expect(
      validateHouseholdInput(baseInput({ familyStatus: 'parent_isole', childCount: 0 })),
    ).toMatchObject({ ok: false })
    expect(
      buildHouseholdProfile(baseInput({ familyStatus: 'parent_isole', childCount: 2 })),
    ).not.toBeNull()

    expect(
      errorFields(
        baseInput({
          familyStatus: 'couple',
          childCount: 2,
          children14PlusCount: 3,
        }),
      ),
    ).toContain('children14PlusCount')
    expect(
      buildHouseholdProfile(
        baseInput({
          familyStatus: 'couple',
          childCount: 2,
          children14PlusCount: 2,
        }),
      ),
    ).not.toBeNull()
  })

  it('impose la cohérence des champs conditionnels (case L, enfant < 3 ans, logement, patrimoine, emploi)', () => {
    expect(isBoxLEligible('celibataire', 0)).toBe(true)
    expect(isBoxLEligible('veuf', 0)).toBe(true)
    expect(isBoxLEligible('couple', 0)).toBe(false)
    expect(isBoxLEligible('celibataire', 1)).toBe(false)

    expect(buildHouseholdProfile(baseInput({ boxL: true }))).not.toBeNull()
    expect(buildHouseholdProfile(baseInput({ familyStatus: 'couple', boxL: true }))).toBeNull()
    expect(
      buildHouseholdProfile(baseInput({ familyStatus: 'celibataire', childCount: 1, boxL: true })),
    ).toBeNull()

    expect(buildHouseholdProfile(baseInput({ childCount: 0, hasChildUnder3: true }))).toBeNull()
    expect(buildHouseholdProfile(baseInput({ childCount: 1, hasChildUnder3: true }))).not.toBeNull()

    const mauvaisLogement = {
      ...baseInput(),
      housing: 'chateau',
    } as unknown as HouseholdInput
    const mauvaisPatrimoine = {
      ...baseInput(),
      wealthExposure: 'yacht',
    } as unknown as HouseholdInput
    const mauvaisEmploi = {
      ...baseInput(),
      employmentStatus: 'astronaute',
    } as unknown as HouseholdInput
    const mauvaisStatut = {
      ...baseInput(),
      familyStatus: 'inconnu',
    } as unknown as HouseholdInput

    expect(errorFields(mauvaisLogement)).toContain('housing')
    expect(errorFields(mauvaisPatrimoine)).toContain('wealthExposure')
    expect(errorFields(mauvaisEmploi)).toContain('employmentStatus')
    expect(errorFields(mauvaisStatut)).toContain('familyStatus')
  })

  it('distingue une saisie partielle persistable d’une saisie incohérente', () => {
    expect(isHouseholdInputPersistable(EMPTY_HOUSEHOLD_INPUT)).toBe(true)
    expect(
      isHouseholdInputPersistable({
        taxableNetIncome: null,
        familyStatus: 'parent_isole',
        childCount: null,
        age: null,
      }),
    ).toBe(true)
    expect(
      isHouseholdInputPersistable(baseInput({ familyStatus: 'parent_isole', childCount: 0 })),
    ).toBe(false)
    expect(
      isHouseholdInputPersistable(baseInput({ childCount: 2, children14PlusCount: 3 })),
    ).toBe(false)
  })
})
