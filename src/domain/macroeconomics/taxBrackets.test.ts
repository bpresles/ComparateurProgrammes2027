import { describe, expect, it } from 'bun:test'
import { scheduleBrackets } from './taxBrackets'

describe('tranchesBareme', () => {
  it.each([
    ['barème vide', { thresholds: [], rate: [] }, []],
    ['tranche unique sans plafond', { thresholds: [0], rate: [3] }, [{ from: 0, a: null, rate: 3 }]],
    [
      'tranches contiguës, la dernière sans plafond',
      { thresholds: [0, 100, 200], rate: [0, 6.5, 70] },
      [
        { from: 0, a: 100, rate: 0 },
        { from: 100, a: 200, rate: 6.5 },
        { from: 200, a: null, rate: 70 },
      ],
    ],
  ])('%s', (_cas, bareme, attendu) => {
    expect(scheduleBrackets(bareme)).toEqual(attendu)
  })
})
