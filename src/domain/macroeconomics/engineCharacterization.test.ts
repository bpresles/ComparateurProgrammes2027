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
  median: 'e61fc5d0efea247323b8ca136b2dd55c4a48f1b5baa77167db87573cebea1c0d',
  rupture: 'f5330c49817ffe611e79b2cecbf73516b56b96e397fab23a2f875eaa0c3d8649',
  '100': '978d5730114034e1394532eb2effd445ae538ab4e5648573016a0e27345c52d8',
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
