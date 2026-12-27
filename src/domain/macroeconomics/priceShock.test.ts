import { describe, expect, it } from 'bun:test'
import type { ProgramMeasure, AnnualPoint } from '../shared/types'
import { createTestModules } from '../../composition/testHelper'

const { simulateProgram: simulateProgram } = createTestModules().engine

const CONSTANT = [1, 1, 1, 1, 1, 1, 1, 1, 1]

function points(ajout: Partial<ProgramMeasure>): readonly AnnualPoint[] {
  const mesure: ProgramMeasure = {
    id: 'test-prix',
    label: 'Taxe de test',
    category: 'recettes_conso_ecolo_fraude',
    fullYearAmount: 10,
    profile: CONSTANT,
    status: 'hypothese-modelisation',
    refs: [],
    ...ajout,
  }
  return simulateProgram({ id: 'test', name: 'Test', measures: [mesure], levers: {} }, '100').points
}

/** Écart de l’indice des prix dû à la seule répercussion (tout le reste identique). */
function priceGaps(ajout: Partial<ProgramMeasure>): number[] {
  const avec = points(ajout)
  const sans = points({ ...ajout, cpiPricePassthrough: 0 })
  return avec.slice(1).map((p, i) => p.cpiIndex / sans[i + 1].cpiIndex - 1)
}

describe('Choc de prix d’une taxe à la consommation : un effet de niveau, jamais cumulé', () => {
  it.each([10, -10])('montant constant %p : même écart de prix chaque année', (montant) => {
    const ecarts = priceGaps({ fullYearAmount: montant })
    expect(ecarts).toHaveLength(9)
    expect(Math.sign(ecarts[0])).toBe(Math.sign(montant))
    for (const ecart of ecarts) expect(ecart).toBeCloseTo(ecarts[0], 10)
  })

  it('montée en charge : seule la variation s’ajoute, puis l’écart reste stable', () => {
    const [premier, ...suite] = priceGaps({ profile: [0.5, 1, 1, 1, 1, 1, 1, 1, 1] })
    // Double à la précision près de l’inflation de l’année, qui diffère entre 2027 et 2028.
    expect(suite[0] / premier).toBeCloseTo(2, 1)
    for (const ecart of suite) expect(ecart).toBeCloseTo(suite[0], 10)
  })

  it('l’indice énergie ne cumule pas non plus : effet distributif stable', () => {
    const energie = points({ energyTax: true })
    const commune = points({ energyTax: true, energyPriceShock: false })
    const ecart = (i: number) => energie[i].livingStandardGini - commune[i].livingStandardGini
    expect(ecart(1)).toBeGreaterThan(0)
    expect(ecart(9) / ecart(1)).toBeCloseTo(1, 1)
  })
})
