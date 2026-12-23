import { describe, expect, it } from 'bun:test'
import { versCsv } from './csv'
import {
  fmtMd,
  fmtNombre,
  fmtPct,
  fmtPts,
  largeurBarreNote,
  libelleHorsRepere,
  mentionBaccalaureat,
  resultatExamen,
} from './format'

describe('format et export CSV', () => {
  it('utilise la virgule décimale, l’espace insécable et évite -0,0', () => {
    expect(fmtMd(157.46, { signe: true })).toBe('+157,5\u00A0Md€')
    expect(fmtPct(-5.1)).toBe('-5,1\u00A0%')
    expect(fmtPct(5.4, 1, false)).toBe('5,4\u00A0%')
    expect(fmtNombre(-0.0001, 1, true)).toBe('0,0')
    expect(fmtPts(-1.4, 1, true)).toBe('-1,4\u00A0pt')
    expect(fmtPts(2.5, 1, true)).toBe('+2,5\u00A0pts')
  })

  it('applique le barème des mentions du Baccalauréat sur une note sur 100', () => {
    expect(mentionBaccalaureat(92).label).toBe('Très bien · Félicitations du jury')
    expect(mentionBaccalaureat(80).label).toBe('Mention Très bien')
    expect(mentionBaccalaureat(70).label).toBe('Mention Bien')
    expect(mentionBaccalaureat(61.9).label).toBe('Mention Assez bien')
    expect(mentionBaccalaureat(54.1).label).toBe('Passable')
    expect(mentionBaccalaureat(45).label).toBe('Insuffisant')
    expect(mentionBaccalaureat(20).label).toBe('Très insuffisant')
  })

  it('expose un niveau et un libellé court pour illustrer la mention', () => {
    expect(mentionBaccalaureat(92)).toMatchObject({ niveau: 'felicitations', court: 'Félicitations' })
    expect(mentionBaccalaureat(80)).toMatchObject({ niveau: 'tres-bien', court: 'Très bien' })
    expect(mentionBaccalaureat(70)).toMatchObject({ niveau: 'bien', court: 'Bien' })
    expect(mentionBaccalaureat(61.9)).toMatchObject({ niveau: 'assez-bien', court: 'Assez bien' })
    expect(mentionBaccalaureat(54.1)).toMatchObject({ niveau: 'passable', court: 'Passable' })
    expect(mentionBaccalaureat(45)).toMatchObject({ niveau: 'insuffisant', court: 'Insuffisant' })
    expect(mentionBaccalaureat(20)).toMatchObject({ niveau: 'tres-insuffisant', court: 'Très insuffisant' })
  })

  it('génère un CSV avec BOM UTF-8, point-virgule et échappement des guillemets', () => {
    const csv = versCsv(['Candidat', 'Note'], [['x;y', 'dit "oui"']])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"x;y";"dit ""oui"""')
  })

  it('attribue « Admis » dès 10/20 et « Admis avec mention » dès 12/20 (Assez bien), « Admis avec félicitations » dès 18/20, « Recalé » en dessous de 10/20', () => {
    expect(resultatExamen(49.9)).toBe('recale') // 9,98/20
    expect(resultatExamen(50)).toBe('admis') // 10/20 : passable
    expect(resultatExamen(59.9)).toBe('admis') // < 12/20
    expect(resultatExamen(60)).toBe('admis-mention') // 12/20 : assez bien
    expect(resultatExamen(80)).toBe('admis-mention') // 16/20 : très bien
    expect(resultatExamen(89.9)).toBe('admis-mention') // < 18/20
    expect(resultatExamen(90)).toBe('admis-felicitations') // 18/20
    expect(resultatExamen(95)).toBe('admis-felicitations')
    expect(resultatExamen(0)).toBe('recale')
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
    expect(libelleHorsRepere(note, max)).toBe(attendu)
  })

  it('prend 100 pour maximum par défaut', () => {
    expect(libelleHorsRepere(101)).toBe('au-delà du repère 100')
  })
})

describe('largeurBarreNote', () => {
  it.each([[-24, 4], [0, 4], [4, 4], [50, 50], [100, 100], [130, 100]])(
    'note %p : largeur %p %%',
    (note, largeur) => {
      expect(largeurBarreNote(note)).toBe(largeur)
    },
  )
})
