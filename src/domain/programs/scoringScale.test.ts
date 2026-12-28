import { describe, expect, it } from 'bun:test'
import {
  UNEMPLOYMENT_CHANGE_SCALE,
  POTENTIAL_GDP_SCALE,
  OBJECTIVE_RANKING_SCALES,
  scoreOnScale,
} from './scoringScale'

const ECHELLES = [
  ['growth', OBJECTIVE_RANKING_SCALES.growth, -1, 2.5],
  ['unemployment', OBJECTIVE_RANKING_SCALES.unemployment, 11.5, 4.5],
  ['deficit', OBJECTIVE_RANKING_SCALES.deficit, 8, 0],
  ['debt', OBJECTIVE_RANKING_SCALES.debt, 160, 60],
  ['gini', OBJECTIVE_RANKING_SCALES.gini, 0.45, 0.2],
  ['poverty', OBJECTIVE_RANKING_SCALES.poverty, 25, 5],
  ['purchasingPower', OBJECTIVE_RANKING_SCALES.purchasingPower, 90, 110],
  ['pib potentiel', POTENTIAL_GDP_SCALE, -3, 4],
  ['évolution du chômage', UNEMPLOYMENT_CHANGE_SCALE, 1.5, -2.5],
] as const

describe('noterSurEchelle', () => {
  it.each(ECHELLES)('%s : linéaire entre et au-delà des repères', (_, computeScale, zero, cent) => {
    const pas = cent - zero
    expect(computeScale.zeroBenchmark).toBe(zero)
    expect(computeScale.hundredBenchmark).toBe(cent)
    for (const [fraction, note] of [[-0.5, -50], [0, 0], [0.5, 50], [1, 100], [1.5, 150]] as const) {
      expect(scoreOnScale(zero + fraction * pas, computeScale)).toBeCloseTo(note, 10)
    }
  })
})
