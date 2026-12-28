import { describe, expect, it } from 'bun:test'
import { nextRovingIndex, resolveTabbableIndex } from './useRovingFocus'

describe('resolveTabbableIndex', () => {
  it('retient l’index sélectionné s’il est actif', () => {
    expect(resolveTabbableIndex(2, 4)).toBe(2)
    expect(resolveTabbableIndex(0, 4, [1, 2])).toBe(0)
  })

  it('retombe sur le premier actif quand la sélection est absente ou désactivée', () => {
    expect(resolveTabbableIndex(-1, 4)).toBe(0)
    expect(resolveTabbableIndex(0, 4, [0, 1])).toBe(2)
    expect(resolveTabbableIndex(9, 4)).toBe(0)
    expect(resolveTabbableIndex(0, 0)).toBe(0)
  })
})

describe('nextRovingIndex', () => {
  it('navigue selon l’orientation du groupe', () => {
    expect(nextRovingIndex(0, 'ArrowRight', 4, { orientation: 'horizontal' })).toBe(1)
    expect(nextRovingIndex(0, 'ArrowLeft', 4, { orientation: 'horizontal' })).toBe(3)
    expect(nextRovingIndex(0, 'ArrowDown', 4, { orientation: 'horizontal' })).toBeNull()
    expect(nextRovingIndex(0, 'ArrowDown', 4, { orientation: 'both' })).toBe(1)
    expect(nextRovingIndex(0, 'ArrowUp', 4, { orientation: 'both' })).toBe(3)
  })

  it('gère Home et End en sautant les éléments désactivés', () => {
    expect(nextRovingIndex(2, 'Home', 5, { disabledIndices: [0] })).toBe(1)
    expect(nextRovingIndex(1, 'End', 5, { disabledIndices: [4] })).toBe(3)
  })

  it('saute les indices désactivés et respecte loop=false', () => {
    expect(nextRovingIndex(0, 'ArrowRight', 5, { disabledIndices: [1] })).toBe(2)
    expect(nextRovingIndex(4, 'ArrowRight', 5, { loop: false })).toBeNull()
    expect(nextRovingIndex(0, 'ArrowRight', 5, { loop: false })).toBe(1)
    expect(nextRovingIndex(1, 'ArrowLeft', 5, { loop: false, disabledIndices: [0] })).toBeNull()
  })

  it('conserve un groupe dont les autres choix sont désactivés', () => {
    expect(nextRovingIndex(1, 'ArrowRight', 3, { disabledIndices: [0, 2] })).toBe(1)
  })

  it('ignore les touches non prises en charge ou un groupe vide', () => {
    expect(nextRovingIndex(0, 'a', 4)).toBeNull()
    expect(nextRovingIndex(0, 'Home', 0)).toBeNull()
  })
})
