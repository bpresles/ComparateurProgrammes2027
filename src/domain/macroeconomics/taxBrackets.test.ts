import { describe, expect, it } from 'bun:test'
import { scheduleBrackets } from './taxBrackets'

describe('scheduleBrackets', () => {
  it.each([
    ['barème vide', { thresholds: [], rate: [] }, []],
    ['tranche unique sans plafond', { thresholds: [0], rate: [3] }, [{ from: 0, to: null, rate: 3 }]],
    [
      'tranches contiguës, la dernière sans plafond',
      { thresholds: [0, 100, 200], rate: [0, 6.5, 70] },
      [
        { from: 0, to: 100, rate: 0 },
        { from: 100, to: 200, rate: 6.5 },
        { from: 200, to: null, rate: 70 },
      ],
    ],
  ])('%s', (_cas, bareme, attendu) => {
    expect(scheduleBrackets(bareme)).toEqual(attendu)
  })
})
