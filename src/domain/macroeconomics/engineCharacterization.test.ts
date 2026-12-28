import { createHash } from 'node:crypto'
import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'

const { computeComparison, engine } = createTestModules()

const sha256 = (value: unknown): string =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex')

const GOLDEN_BY_SCENARIO = {
  median: '3c3b85a12a30d45778bd87d0dcb94916e2626d7c6f0075e10983def04430c489',
  rupture: 'd0b13bec7a166cff7cda975a4acce44ec167c81562b376f8fc16fbe050c28203',
  '100': '8483fc6237e6c55925864762e04e39e27636316c83509a990b7421755e53669b',
} as const

describe('Caractérisation exacte du moteur macroéconomique (golden)', () => {
  for (const scenario of ['median', 'rupture', '100'] as const) {
    it(`préserve bit à bit les sorties complètes du scénario ${scenario}`, () => {
      expect(sha256(computeComparison(scenario))).toBe(GOLDEN_BY_SCENARIO[scenario])
    })
  }

  it('préserve bit à bit la trajectoire de référence', () => {
    expect(sha256(engine.computeBaselineTrajectory())).toBe(
      '57a7ac82adcec0c4eed8eff76e31f66860dda7d27c9cc8aefa6e976707dd8581',
    )
  })
})
