import { describe, expect, it } from 'bun:test'
import { TAX_SCHEDULES } from './taxBrackets'
import { SOURCES } from './sources'

describe('BAREMES', () => {
  it.each(Object.entries(TAX_SCHEDULES))('%s : 14 tranches croissantes et sources connues', (_id, b) => {
    for (const { thresholds, rate } of [b.incomeTax, b.csg]) {
      expect(thresholds).toHaveLength(14)
      expect(rate).toHaveLength(14)
      expect(thresholds[0]).toBe(0)
      expect(thresholds).toEqual([...thresholds].sort((x, y) => x - y))
      expect(rate).toEqual([...rate].sort((x, y) => x - y))
    }
    expect(SOURCES[b.incomeTax.sourceId].url).toStartWith('https://')
    expect(SOURCES[b.csg.sourceId].url).toStartWith('https://')
  })
})
