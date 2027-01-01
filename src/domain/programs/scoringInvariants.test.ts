import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import type { ProgramMeasure, ExecutionScenario } from '../shared/types'
import type { FullComparison } from '../macroeconomics/comparator'
import { createTestModules } from '../../composition/testHelper'
import type { MacroWeightProfileId } from './ranking'

const _t = createTestModules()
const { computeComparison } = _t
const { computeRanking } = _t.ranking
const { simulateProgram } = _t.engine

const SCENARIOS: readonly ExecutionScenario[] = ['median', 'rupture', '100']
const PROFILES: readonly MacroWeightProfileId[] = ['equilibre-3-piliers', 'parts-egales']
const MONTANTS = [10, 30, 60, 100] as const
const TOLERANCE = 0.01
/** Des dizaines de simulations complètes par cas. */
const DELAI_MS = 60_000

type Package = Pick<ProgramMeasure, 'category' | 'subType'> & { fullYearAmount: number }

/** Dépenses courantes (hors transferts et investissement) et baisses d’impôts non financées. */
const NON_FINANCEES: readonly [string, Package['category'], 1 | -1, Package['subType']][] = [
  ['retraites', 'retraites_pensions', 1, undefined],
  ['consommation publique', 'conso_publique_hausse', 1, undefined],
  ['baisse IR/CSG', 'impots_menages_travail', -1, undefined],
  ['baisse de cotisations', 'cotisations_cout_travail', -1, undefined],
  ['baisse d’impôts de production', 'impots_production_is', -1, undefined],
  ['baisse d’impôts sur le capital', 'impots_capital_patrimoine', -1, undefined],
  ['baisse de TVA', 'recettes_conso_ecolo_fraude', -1, 'tva_baisse'],
]

const comparaisons = new Map(SCENARIOS.map((s) => [s, computeComparison(s)]))

function noteAvec(
  comparaison: FullComparison,
  id: string,
  paquets: readonly Package[],
  profile: MacroWeightProfileId,
): number {
  const candidat = CANDIDATES.find((c) => c.id === id)!
  const ajouts = paquets.map(
    (p, i): ProgramMeasure => ({
      id: `test-${i}`,
      label: 'Paquet de test',
      profile: [0.2, 0.5, 0.8, 1, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: [],
      ...p,
    }),
  )
  const simulation = simulateProgram(
    { ...candidat, measures: [...candidat.measures, ...ajouts] },
    comparaison.scenario,
  )
  const variante = {
    ...comparaison,
    candidates: comparaison.candidates.map((c) => (c.id === id ? simulation : c)),
    byId: { ...comparaison.byId, [id]: simulation },
  }
  return computeRanking(variante, 'global', '2027-2035', profile).rows.find((l) => l.id === id)!
    .subScores.global
}

const noteActuelle = (
  comparaison: FullComparison,
  id: string,
  profile: MacroWeightProfileId,
) =>
  computeRanking(comparaison, 'global', '2027-2035', profile).rows.find((l) => l.id === id)!
    .subScores.global

describe('Invariants de la notation macro (2027–2035)', () => {
  it.each(NON_FINANCEES)(
    'pas de prime au crédit : %s non financée ne relève pas la note',
    (_, categorie, signe, sousType) => {
      for (const comparaison of comparaisons.values()) {
        for (const profile of PROFILES) {
          for (const { id } of CANDIDATES) {
            for (const montant of MONTANTS) {
              const note = noteAvec(
                comparaison,
                id,
                [{ category: categorie, subType: sousType, fullYearAmount: signe * montant }],
                profile,
              )
              expect(note - noteActuelle(comparaison, id, profile)).toBeLessThanOrEqual(TOLERANCE)
            }
          }
        }
      }
    },
    DELAI_MS,
  )

  it('une aide aux ménages financée par l’IR/CSG est mieux notée que financée par la dette', () => {
    const aide: Package = { category: 'transferts_menages', fullYearAmount: 30 }
    const impot: Package = { category: 'impots_menages_travail', fullYearAmount: 30 }
    for (const comparaison of comparaisons.values()) {
      for (const profile of PROFILES) {
        for (const { id } of CANDIDATES) {
          expect(noteAvec(comparaison, id, [aide, impot], profile)).toBeGreaterThan(
            noteAvec(comparaison, id, [aide], profile),
          )
        }
      }
    }
  }, DELAI_MS)
})
