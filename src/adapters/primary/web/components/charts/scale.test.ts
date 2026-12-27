import { describe, expect, it } from 'bun:test'
import { computeBounds, computeTicks } from './scale'

describe('Échelles des graphiques', () => {
  it('conserve les bornes avec marge des séries variables et le cas vide', () => {
    const [lo, hi] = computeBounds([2, 4], 0.12)
    expect(lo).toBeCloseTo(1.76, 12)
    expect(hi).toBeCloseTo(4.24, 12)
    expect(computeBounds([])).toEqual([0, 10])
  })

  it('utilise une marge proportionnelle pour une série constante non nulle', () => {
    const valeur = 0.3017258
    const [lo, hi] = computeBounds(Array(10).fill(valeur), 0.12)
    expect((lo + hi) / 2).toBeCloseTo(valeur, 12)
    expect(hi - lo).toBeCloseTo(2 * valeur * 0.12, 12)
    expect(hi - lo).toBeLessThan(0.1)
  })

  it('conserve une marge absolue lisible pour une série constante nulle', () => {
    expect(computeBounds([0, 0, 0], 0.12)).toEqual([-0.12, 0.12])
  })

  it('ignore le bruit d’arrondi du Gini de référence sans bloquer les graduations', () => {
    const valeurs = [
      0.30172576444977972, 0.30172576444977728, 0.3017257644497775,
      0.30172576444977861, 0.30172576444977706, 0.3017257644497775,
      0.30172576444977639, 0.30172576444977706, 0.30172576444977683,
      0.30172576444977861,
    ]
    const [lo, hi] = computeBounds(valeurs, 0.12)
    expect(hi - lo).toBeGreaterThan(0.07)
    expect(hi - lo).toBeLessThan(0.08)
    expect(computeTicks(lo, hi, 5).length).toBeGreaterThan(1)
    expect(computeTicks(0.301725764449776, 0.30172576444978011, 5)).toHaveLength(1)
  })
})
