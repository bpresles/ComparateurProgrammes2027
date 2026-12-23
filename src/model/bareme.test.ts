import { describe, expect, it } from 'bun:test'
import { tranchesBareme } from './bareme'

describe('tranchesBareme', () => {
  it.each([
    ['barème vide', { seuils: [], taux: [] }, []],
    ['tranche unique sans plafond', { seuils: [0], taux: [3] }, [{ de: 0, a: null, taux: 3 }]],
    [
      'tranches contiguës, la dernière sans plafond',
      { seuils: [0, 100, 200], taux: [0, 6.5, 70] },
      [
        { de: 0, a: 100, taux: 0 },
        { de: 100, a: 200, taux: 6.5 },
        { de: 200, a: null, taux: 70 },
      ],
    ],
  ])('%s', (_cas, bareme, attendu) => {
    expect(tranchesBareme(bareme)).toEqual(attendu)
  })
})
