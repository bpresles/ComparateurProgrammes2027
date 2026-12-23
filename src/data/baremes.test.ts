import { describe, expect, it } from 'bun:test'
import { BAREMES } from './baremes'
import { SOURCES } from './sources'

describe('BAREMES', () => {
  it.each(Object.entries(BAREMES))('%s : 14 tranches croissantes et sources connues', (_id, b) => {
    for (const { seuils, taux } of [b.impotRevenu, b.csg]) {
      expect(seuils).toHaveLength(14)
      expect(taux).toHaveLength(14)
      expect(seuils[0]).toBe(0)
      expect(seuils).toEqual([...seuils].sort((x, y) => x - y))
      expect(taux).toEqual([...taux].sort((x, y) => x - y))
    }
    expect(SOURCES[b.impotRevenu.sourceId].url).toStartWith('https://')
    expect(SOURCES[b.csg.sourceId].url).toStartWith('https://')
  })
})
