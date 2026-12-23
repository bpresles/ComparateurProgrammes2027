import { describe, expect, it } from 'bun:test'
import {
  ECHELLE_EVOLUTION_CHOMAGE,
  ECHELLE_PIB_POTENTIEL,
  ECHELLES_OBJECTIVES_CLASSEMENT,
  noterSurEchelle,
} from './echelleNotation'

const ECHELLES = [
  ['croissance', ECHELLES_OBJECTIVES_CLASSEMENT.croissance, -1, 2.5],
  ['chomage', ECHELLES_OBJECTIVES_CLASSEMENT.chomage, 11.5, 4.5],
  ['deficit', ECHELLES_OBJECTIVES_CLASSEMENT.deficit, 8, 0],
  ['dette', ECHELLES_OBJECTIVES_CLASSEMENT.dette, 160, 60],
  ['gini', ECHELLES_OBJECTIVES_CLASSEMENT.gini, 0.45, 0.2],
  ['pauvrete', ECHELLES_OBJECTIVES_CLASSEMENT.pauvrete, 25, 5],
  ['pouvoirAchat', ECHELLES_OBJECTIVES_CLASSEMENT.pouvoirAchat, 90, 110],
  ['pib potentiel', ECHELLE_PIB_POTENTIEL, -3, 4],
  ['évolution du chômage', ECHELLE_EVOLUTION_CHOMAGE, 1.5, -2.5],
] as const

describe('noterSurEchelle', () => {
  it.each(ECHELLES)('%s : linéaire entre et au-delà des repères %#', (_, echelle, zero, cent) => {
    const pas = cent - zero
    expect(echelle.repereZero).toBe(zero)
    expect(echelle.repereCent).toBe(cent)
    for (const [fraction, note] of [[-0.5, -50], [0, 0], [0.5, 50], [1, 100], [1.5, 150]]) {
      expect(noterSurEchelle(zero + fraction * pas, echelle)).toBeCloseTo(note, 10)
    }
  })
})
