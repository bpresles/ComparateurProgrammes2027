import { describe, expect, it } from 'bun:test'
import { versCsv } from './csv'
import { fmtMd, fmtNombre, fmtPct, fmtPts, ramenerSur20 } from './format'

describe('format et export CSV', () => {
  it('utilise la virgule décimale, l’espace insécable et évite -0,0', () => {
    expect(fmtMd(157.46, { signe: true })).toBe('+157,5\u00A0Md€')
    expect(fmtPct(-5.1)).toBe('-5,1\u00A0%')
    expect(fmtPct(5.4, 1, false)).toBe('5,4\u00A0%')
    expect(fmtNombre(-0.0001, 1, true)).toBe('0,0')
    expect(fmtPts(-1.4, 1, true)).toBe('-1,4\u00A0pt')
    expect(fmtPts(2.5, 1, true)).toBe('+2,5\u00A0pts')
    expect(ramenerSur20(17.5, 35)).toBe(10)
    expect(ramenerSur20(30, 40)).toBe(15)
    expect(ramenerSur20(5, 0)).toBe(0)
  })

  it('génère un CSV avec BOM UTF-8, point-virgule et échappement des guillemets', () => {
    const csv = versCsv(['Candidat', 'Note'], [['x;y', 'dit "oui"']])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"x;y";"dit ""oui"""')
  })
})
