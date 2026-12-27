import { describe, expect, it } from 'bun:test'
import { TAX_SCHEDULES } from './taxBrackets'
import { SOURCES } from './sources'

describe('BAREMES', () => {
  it.each(Object.entries(TAX_SCHEDULES))('%s : 14 tranches croissantes et sources connues', (_id, b) => {
    for (const { thresholds: seuils, rate: taux } of [b.incomeTax, b.csg]) {
      expect(seuils).toHaveLength(14)
      expect(taux).toHaveLength(14)
      expect(seuils[0]).toBe(0)
      expect(seuils).toEqual([...seuils].sort((x, y) => x - y))
      expect(taux).toEqual([...taux].sort((x, y) => x - y))
    }
    expect(SOURCES[b.incomeTax.sourceId].url).toStartWith('https://')
    expect(SOURCES[b.csg.sourceId].url).toStartWith('https://')
  })
})
