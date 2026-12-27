import { describe, expect, it } from 'bun:test'
import { toCsv } from '../../../../domain/macroeconomics/csvExport'
import {
  formatBn,
  formatNumber,
  formatPct,
  formatPts,
  scoreBarWidth,
  outOfBoundsText,
  degreeGradeLabel,
  examResultLabel,
} from './format'

describe('format et export CSV', () => {
  it('utilise la virgule décimale, l’espace insécable et évite -0,0', () => {
    expect(formatBn(157.46, { sign: true })).toBe('+157,5\u00A0Md€')
    expect(formatPct(-5.1)).toBe('-5,1\u00A0%')
    expect(formatPct(5.4, 1, false)).toBe('5,4\u00A0%')
    expect(formatNumber(-0.0001, 1, true)).toBe('0,0')
    expect(formatPts(-1.4, 1, true)).toBe('-1,4\u00A0pt')
    expect(formatPts(2.5, 1, true)).toBe('+2,5\u00A0pts')
  })

  it('applique le barème des mentions du Baccalauréat sur une note sur 100', () => {
    expect(degreeGradeLabel(92).label).toBe('Très bien · Félicitations du jury')
    expect(degreeGradeLabel(80).label).toBe('Mention Très bien')
    expect(degreeGradeLabel(70).label).toBe('Mention Bien')
    expect(degreeGradeLabel(61.9).label).toBe('Mention Assez bien')
    expect(degreeGradeLabel(54.1).label).toBe('Passable')
    expect(degreeGradeLabel(45).label).toBe('Insuffisant')
    expect(degreeGradeLabel(20).label).toBe('Très insuffisant')
  })

  it('expose un niveau et un libellé court pour illustrer la mention', () => {
    expect(degreeGradeLabel(92)).toMatchObject({ level: 'felicitations', short: 'Félicitations' })
    expect(degreeGradeLabel(80)).toMatchObject({ level: 'tres-bien', short: 'Très bien' })
    expect(degreeGradeLabel(70)).toMatchObject({ level: 'bien', short: 'Bien' })
    expect(degreeGradeLabel(61.9)).toMatchObject({ level: 'assez-bien', short: 'Assez bien' })
    expect(degreeGradeLabel(54.1)).toMatchObject({ level: 'passable', short: 'Passable' })
    expect(degreeGradeLabel(45)).toMatchObject({ level: 'insuffisant', short: 'Insuffisant' })
    expect(degreeGradeLabel(20)).toMatchObject({ level: 'tres-insuffisant', short: 'Très insuffisant' })
  })

  it('génère un CSV avec BOM UTF-8, point-virgule et échappement des guillemets', () => {
    const csv = toCsv(['Candidat', 'Note'], [['x;y', 'dit "oui"']])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"x;y";"dit ""oui"""')
  })

  it('attribue « Admis » dès 10/20 et « Admis avec mention » dès 12/20 (Assez bien), « Admis avec félicitations » dès 18/20, « Recalé » en dessous de 10/20', () => {
    expect(examResultLabel(49.9)).toBe('recale') // 9,98/20
    expect(examResultLabel(50)).toBe('admis') // 10/20 : passable
    expect(examResultLabel(59.9)).toBe('admis') // < 12/20
    expect(examResultLabel(60)).toBe('admis-mention') // 12/20 : assez bien
    expect(examResultLabel(80)).toBe('admis-mention') // 16/20 : très bien
    expect(examResultLabel(89.9)).toBe('admis-mention') // < 18/20
    expect(examResultLabel(90)).toBe('admis-felicitations') // 18/20
    expect(examResultLabel(95)).toBe('admis-felicitations')
    expect(examResultLabel(0)).toBe('recale')
  })
})

describe('libelleHorsRepere', () => {
  it.each([
    [-24, 100, 'au-delà du repère 0'],
    [-0.01, 100, 'au-delà du repère 0'],
    [0, 100, null],
    [100, 100, null],
    [100.01, 100, 'au-delà du repère 100'],
    [-1, 15, 'au-delà du repère 0'],
    [15, 15, null],
    [16, 15, 'au-delà du repère 100'],
  ])('note %p sur %p : %p', (note, max, attendu) => {
    expect(outOfBoundsText(note, max)).toBe(attendu)
  })

  it('prend 100 pour maximum par défaut', () => {
    expect(outOfBoundsText(101)).toBe('au-delà du repère 100')
  })
})

describe('largeurBarreNote', () => {
  it.each([[-24, 4], [0, 4], [4, 4], [50, 50], [100, 100], [130, 100]])(
    'note %p : largeur %p %%',
    (note, largeur) => {
      expect(scoreBarWidth(note)).toBe(largeur)
    },
  )
})
