import { describe, expect, it } from 'bun:test'
import { nextFocusTrapIndex } from './useModalDialog'

describe('nextFocusTrapIndex', () => {
  it('avance et recule dans le cycle du piège', () => {
    expect(nextFocusTrapIndex(0, 3, false)).toBe(1)
    expect(nextFocusTrapIndex(1, 3, true)).toBe(0)
  })

  it('boucle aux extrémités', () => {
    expect(nextFocusTrapIndex(2, 3, false)).toBe(0)
    expect(nextFocusTrapIndex(0, 3, true)).toBe(2)
  })

  it('entre dans le cycle par le premier ou le dernier selon Shift', () => {
    expect(nextFocusTrapIndex(-1, 3, false)).toBe(0)
    expect(nextFocusTrapIndex(-1, 3, true)).toBe(2)
    expect(nextFocusTrapIndex(4, 3, false)).toBe(0)
  })

  it('reste sur l’unique élément ou signale un groupe vide', () => {
    expect(nextFocusTrapIndex(0, 1, false)).toBe(0)
    expect(nextFocusTrapIndex(0, 1, true)).toBe(0)
    expect(nextFocusTrapIndex(0, 0, false)).toBe(-1)
  })
})
