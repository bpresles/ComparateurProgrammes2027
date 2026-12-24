import { describe, expect, it } from 'bun:test'
import { BAREME_IR_2026 } from '../data/fiscaliteReference'
import {
  calculerIrMelenchon,
  calculerIrReference,
  calculerPartsFiscales,
  calculerUnitesConsommation,
  diagnostiquerFiscaliteFoyer,
} from './fiscaliteFoyer'

describe('fiscaliteFoyer', () => {
  it('calcule correctement les parts fiscales, y compris case T et case L', () => {
    expect(calculerPartsFiscales({ situationFamiliale: 'celibataire', nbEnfants: 0 })).toBe(1)
    expect(calculerPartsFiscales({ situationFamiliale: 'couple', nbEnfants: 0 })).toBe(2)
    expect(calculerPartsFiscales({ situationFamiliale: 'couple', nbEnfants: 2 })).toBe(3)
    expect(calculerPartsFiscales({ situationFamiliale: 'couple', nbEnfants: 3 })).toBe(4)
    expect(calculerPartsFiscales({ situationFamiliale: 'parent_isole', nbEnfants: 1 })).toBe(2)
    expect(calculerPartsFiscales({ situationFamiliale: 'parent_isole', nbEnfants: 2 })).toBe(2.5)
    expect(calculerPartsFiscales({ situationFamiliale: 'veuf', nbEnfants: 1 })).toBe(2.5)

    // Case L (CGI art. 195-1-a) : 1,5 part max pour célibataire ou veuf sans enfant à charge
    expect(
      calculerPartsFiscales({ situationFamiliale: 'celibataire', nbEnfants: 0, caseL: true }),
    ).toBe(1.5)
    expect(calculerPartsFiscales({ situationFamiliale: 'veuf', nbEnfants: 0, caseL: true })).toBe(1.5)
    // Non applicable aux couples ni cumulable avec enfants à charge / case T
    expect(calculerPartsFiscales({ situationFamiliale: 'couple', nbEnfants: 0, caseL: true })).toBe(2)
    expect(
      calculerPartsFiscales({ situationFamiliale: 'parent_isole', nbEnfants: 1, caseL: true }),
    ).toBe(2)
  })

  it('calcule les unités de consommation OCDE modifiées', () => {
    expect(calculerUnitesConsommation({ situationFamiliale: 'celibataire', nbEnfants: 0 })).toBe(1)
    expect(calculerUnitesConsommation({ situationFamiliale: 'couple', nbEnfants: 2 })).toBeCloseTo(2.1, 6)
    expect(
      calculerUnitesConsommation({
        situationFamiliale: 'couple',
        nbEnfants: 2,
        nbEnfants14Plus: 2,
      }),
    ).toBeCloseTo(2.5, 6)
    expect(
      calculerUnitesConsommation({ situationFamiliale: 'parent_isole', nbEnfants: 1 }),
    ).toBeCloseTo(1.3, 6)
  })

  it('plafonne la case L à 1 079 € (Invariant 5)', () => {
    const revenuEleve = 100_000
    const sansL = calculerIrReference(revenuEleve, 1, 'veuf', 0, false)
    const avecL = calculerIrReference(revenuEleve, 1.5, 'veuf', 0, true)
    expect(avecL.caseLActive).toBe(true)
    const economie = sansL.irNet - avecL.irNet
    expect(economie).toBeCloseTo(BAREME_IR_2026.plafondsQuotientFamilial.demiPartCaseL, 2)
  })

  it('applique la clause de sauvegarde Mélenchon <= 4 000 € net/mois/adulte (Invariant 5)', () => {
    const irBase = calculerIrReference(42_000, 1, 'celibataire', 0, false).irNet
    const irMelenchon = calculerIrMelenchon(42_000, 1, 'celibataire', 0, false, 3_500)
    expect(irMelenchon - irBase).toBeLessThanOrEqual(0)
  })

  it('produit des valeurs finies aux bornes extrêmes (Invariant 3)', () => {
    const cas = [
      { revenuNetImposable: 0, situationFamiliale: 'celibataire' as const, nbEnfants: 0, age: 18 },
      { revenuNetImposable: 1_000_000, situationFamiliale: 'couple' as const, nbEnfants: 8, age: 95 },
      { revenuNetImposable: 20_000, situationFamiliale: 'parent_isole' as const, nbEnfants: 0, age: 32 },
    ]
    for (const c of cas) {
      const diag = diagnostiquerFiscaliteFoyer(c)
      expect(Number.isFinite(diag.revenuDisponible2026)).toBe(true)
      expect(Number.isFinite(diag.niveauVieParUc2026)).toBe(true)
      expect(diag.classeInitiale).toBeGreaterThanOrEqual(0)
      expect(diag.classeInitiale).toBeLessThanOrEqual(999)
      expect(diag.decile).toBeGreaterThanOrEqual(1)
      expect(diag.decile).toBeLessThanOrEqual(10)
    }
  })
})
