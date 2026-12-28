import { describe, expect, it } from 'bun:test'
import { INCOME_TAX_SCHEDULE_2026 } from '../../adapters/secondary/static/data/referenceTaxation'
import { createTestModules } from '../../composition/testHelper'
import { HOUSEHOLD_LIMITS } from './householdProfile'

const {
  computeMelenchonIncomeTax,
  computeReferenceIncomeTax,
  computeTaxShares,
  computeConsumptionUnits,
  diagnoseHouseholdTax,
  normalizeHouseholdProfile,
} = createTestModules().fiscaliteFoyer

describe('fiscaliteFoyer', () => {
  it('calcule correctement les parts fiscales, y compris case T et case L', () => {
    expect(computeTaxShares({ familyStatus: 'celibataire', childCount: 0 })).toBe(1)
    expect(computeTaxShares({ familyStatus: 'couple', childCount: 0 })).toBe(2)
    expect(computeTaxShares({ familyStatus: 'couple', childCount: 2 })).toBe(3)
    expect(computeTaxShares({ familyStatus: 'couple', childCount: 3 })).toBe(4)
    expect(computeTaxShares({ familyStatus: 'parent_isole', childCount: 1 })).toBe(2)
    expect(computeTaxShares({ familyStatus: 'parent_isole', childCount: 2 })).toBe(2.5)
    expect(computeTaxShares({ familyStatus: 'veuf', childCount: 1 })).toBe(2.5)

    // Case L (CGI art. 195-1-a) : 1,5 part max pour célibataire ou veuf sans enfant à charge
    expect(
      computeTaxShares({ familyStatus: 'celibataire', childCount: 0, boxL: true }),
    ).toBe(1.5)
    expect(computeTaxShares({ familyStatus: 'veuf', childCount: 0, boxL: true })).toBe(1.5)
    // Non applicable aux couples ni cumulable avec enfants à charge / case T
    expect(computeTaxShares({ familyStatus: 'couple', childCount: 0, boxL: true })).toBe(2)
    expect(
      computeTaxShares({ familyStatus: 'parent_isole', childCount: 1, boxL: true }),
    ).toBe(2)
  })

  it('calcule les unités de consommation OCDE modifiées', () => {
    expect(computeConsumptionUnits({ familyStatus: 'celibataire', childCount: 0 })).toBe(1)
    expect(computeConsumptionUnits({ familyStatus: 'couple', childCount: 2 })).toBeCloseTo(2.1, 6)
    expect(
      computeConsumptionUnits({
        familyStatus: 'couple',
        childCount: 2,
        children14PlusCount: 2,
      }),
    ).toBeCloseTo(2.5, 6)
    expect(
      computeConsumptionUnits({ familyStatus: 'parent_isole', childCount: 1 }),
    ).toBeCloseTo(1.3, 6)
  })

  it('plafonne la case L à 1 079 € (Invariant 5)', () => {
    const revenuEleve = 100_000
    const sansL = computeReferenceIncomeTax(revenuEleve, 1, 'veuf', 0, false)
    const avecL = computeReferenceIncomeTax(revenuEleve, 1.5, 'veuf', 0, true)
    expect(avecL.boxLActive).toBe(true)
    const economie = sansL.netIncomeTax - avecL.netIncomeTax
    expect(economie).toBeCloseTo(INCOME_TAX_SCHEDULE_2026.familyQuotientCaps.halfShareBoxL, 2)
  })

  it('applique la clause de sauvegarde Mélenchon <= 4 000 € net/mois/adulte (Invariant 5)', () => {
    const irBase = computeReferenceIncomeTax(42_000, 1, 'celibataire', 0, false).netIncomeTax
    const irMelenchon = computeMelenchonIncomeTax(42_000, 1, 'celibataire', 0, false, 3_500)
    expect(irMelenchon - irBase).toBeLessThanOrEqual(0)
  })

  it('normalise le foyer avec les mêmes bornes et invariants que la validation canonique', () => {
    const norm = normalizeHouseholdProfile({
      taxableNetIncome: 2_000_000,
      familyStatus: 'parent_isole',
      childCount: 0,
      age: 120,
      children14PlusCount: 9,
      hasChildUnder3: true,
      boxL: true,
    })
    expect(norm.taxableNetIncome).toBe(HOUSEHOLD_LIMITS.taxableNetIncome.max)
    expect(norm.age).toBe(HOUSEHOLD_LIMITS.age.max)
    expect(norm.childCount).toBe(HOUSEHOLD_LIMITS.parentIsoleMinChildCount)
    expect(norm.children14PlusCount).toBe(HOUSEHOLD_LIMITS.parentIsoleMinChildCount)
    expect(norm.hasChildUnder3).toBe(true)
    expect(norm.boxL).toBe(false)

    const normBasse = normalizeHouseholdProfile({
      taxableNetIncome: -50,
      familyStatus: 'couple',
      childCount: 99,
      age: 10,
      children14PlusCount: 20,
      boxL: true,
    })
    expect(normBasse.taxableNetIncome).toBe(HOUSEHOLD_LIMITS.taxableNetIncome.min)
    expect(normBasse.age).toBe(HOUSEHOLD_LIMITS.age.min)
    expect(normBasse.childCount).toBe(HOUSEHOLD_LIMITS.childCount.max)
    expect(normBasse.children14PlusCount).toBe(HOUSEHOLD_LIMITS.childCount.max)
    expect(normBasse.boxL).toBe(false)
  })

  it('produit des valeurs finies aux bornes extrêmes (Invariant 3)', () => {
    const cas = [
      { taxableNetIncome: 0, familyStatus: 'celibataire' as const, childCount: 0, age: 18 },
      { taxableNetIncome: 1_000_000, familyStatus: 'couple' as const, childCount: 8, age: 95 },
      { taxableNetIncome: 20_000, familyStatus: 'parent_isole' as const, childCount: 0, age: 32 },
    ]
    for (const c of cas) {
      const diag = diagnoseHouseholdTax(c)
      expect(Number.isFinite(diag.disposableIncome2026)).toBe(true)
      expect(Number.isFinite(diag.livingStandardPerCu2026)).toBe(true)
      expect(diag.initialClass).toBeGreaterThanOrEqual(0)
      expect(diag.initialClass).toBeLessThanOrEqual(999)
      expect(diag.decile).toBeGreaterThanOrEqual(1)
      expect(diag.decile).toBeLessThanOrEqual(10)
    }
  })
})
