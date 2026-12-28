import { createHash } from 'node:crypto'
import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'

const { computeComparison, engine } = createTestModules()

/**
 * Les fonctions transcendantes (`Math.exp`, `Math.log`, `Math.pow`…) peuvent différer d'un ULP
 * entre bibliothèques mathématiques (macOS/arm64 vs Linux/glibc). On arrondit les flottants à
 * 10 chiffres significatifs avant hachage : les écarts d'arrondi d'un ULP disparaissent, toute
 * dérive réelle (≥ 1e-10 relatif) reste détectée.
 */
const HASH_SIGNIFICANT_DIGITS = 10

function canonicaliserValeur(valeur: unknown): unknown {
  if (typeof valeur === 'number') {
    if (!Number.isFinite(valeur) || valeur === 0) return valeur
    return Number(valeur.toPrecision(HASH_SIGNIFICANT_DIGITS))
  }
  if (Array.isArray(valeur)) return valeur.map(canonicaliserValeur)
  if (valeur !== null && typeof valeur === 'object') {
    return Object.fromEntries(
      Object.entries(valeur as Record<string, unknown>).map(([cle, contenu]) => [
        cle,
        canonicaliserValeur(contenu),
      ]),
    )
  }
  return valeur
}

const sha256 = (value: unknown): string =>
  createHash('sha256')
    .update(JSON.stringify(canonicaliserValeur(value)))
    .digest('hex')

const GOLDEN_BY_SCENARIO = {
  median: 'c5f533bece38677c10d58d5928e207227c00a0d36c9c6b390296f0dcc3fb0907',
  rupture: 'ae14626aee026a2a53ad323e6b231f8ca4169d43f45c1d6339747d60bd9b700b',
  '100': 'd240c81b11129fc4025a1f253674aee17d619f7fb3bb9945452652c539341f21',
} as const

describe('Caractérisation du moteur macroéconomique (golden stable multi-plateforme)', () => {
  for (const scenario of ['median', 'rupture', '100'] as const) {
    it(`préserve l'empreinte canonique des sorties complètes du scénario ${scenario}`, () => {
      expect(sha256(computeComparison(scenario))).toBe(GOLDEN_BY_SCENARIO[scenario])
    })
  }

  it('préserve l’empreinte canonique de la trajectoire de référence', () => {
    expect(sha256(engine.computeBaselineTrajectory())).toBe(
      '98bbc35899fe9973e84868368179bb2b97d5fa547598e4a40643635547a43735',
    )
  })
})
