import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { calculerClassement } from './classement'
import { calculerComparaison, type ComparaisonComplete } from './comparateur'
import { simulerProgramme } from './moteur'
import type { MesureProgramme, ScenarioExecution } from './types'

const SCENARIOS: readonly ScenarioExecution[] = ['median', 'rupture', '100']
const MONTANTS = [10, 30, 60, 100] as const
const TOLERANCE = 0.01
/** Des dizaines de simulations complètes par cas. */
const DELAI_MS = 60_000

type Paquet = Pick<MesureProgramme, 'categorie' | 'sousType'> & { montantAnneePleine: number }

/** Dépenses courantes (hors transferts et investissement) et baisses d’impôts non financées. */
const NON_FINANCEES: readonly [string, Paquet['categorie'], 1 | -1, Paquet['sousType']][] = [
  ['retraites', 'retraites_pensions', 1, undefined],
  ['consommation publique', 'conso_publique_hausse', 1, undefined],
  ['baisse IR/CSG', 'impots_menages_travail', -1, undefined],
  ['baisse de cotisations', 'cotisations_cout_travail', -1, undefined],
  ['baisse d’impôts de production', 'impots_production_is', -1, undefined],
  ['baisse d’impôts sur le capital', 'impots_capital_patrimoine', -1, undefined],
  ['baisse de TVA', 'recettes_conso_ecolo_fraude', -1, 'tva_baisse'],
]

const comparaisons = new Map(SCENARIOS.map((s) => [s, calculerComparaison(s)]))

function noteAvec(comparaison: ComparaisonComplete, id: string, paquets: readonly Paquet[]): number {
  const candidat = CANDIDATS.find((c) => c.id === id)!
  const ajouts = paquets.map(
    (p, i): MesureProgramme => ({
      id: `test-${i}`,
      libelle: 'Paquet de test',
      profil: [0.2, 0.5, 0.8, 1, 1, 1, 1, 1, 1],
      statut: 'hypothese-modelisation',
      refs: [],
      ...p,
    }),
  )
  const simulation = simulerProgramme(
    { ...candidat, mesures: [...candidat.mesures, ...ajouts] },
    comparaison.scenario,
  )
  const variante = {
    ...comparaison,
    candidats: comparaison.candidats.map((c) => (c.id === id ? simulation : c)),
    parId: { ...comparaison.parId, [id]: simulation },
  }
  return calculerClassement(variante, 'global').lignes.find((l) => l.id === id)!.sousScores.global
}

const noteActuelle = (comparaison: ComparaisonComplete, id: string) =>
  calculerClassement(comparaison, 'global').lignes.find((l) => l.id === id)!.sousScores.global

describe('Invariants de la notation macro (2027–2035)', () => {
  it.each(NON_FINANCEES)(
    'pas de prime au crédit : %s non financée ne relève pas la note',
    (_, categorie, signe, sousType) => {
      for (const comparaison of comparaisons.values()) {
        for (const { id } of CANDIDATS) {
          for (const montant of MONTANTS) {
            const note = noteAvec(comparaison, id, [
              { categorie, sousType, montantAnneePleine: signe * montant },
            ])
            expect(note - noteActuelle(comparaison, id)).toBeLessThanOrEqual(TOLERANCE)
          }
        }
      }
    },
    DELAI_MS,
  )

  it('une aide aux ménages financée par l’IR/CSG est mieux notée que financée par la dette', () => {
    const aide: Paquet = { categorie: 'transferts_menages', montantAnneePleine: 30 }
    const impot: Paquet = { categorie: 'impots_menages_travail', montantAnneePleine: 30 }
    for (const comparaison of comparaisons.values()) {
      for (const { id } of CANDIDATS) {
        expect(noteAvec(comparaison, id, [aide, impot])).toBeGreaterThan(noteAvec(comparaison, id, [aide]))
      }
    }
  }, DELAI_MS)
})
