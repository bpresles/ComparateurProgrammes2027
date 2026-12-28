import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { createTestModules } from '../../composition/testHelper'
import { computeComparison as computeComparisonFromEngine } from './comparator'
import type { MacroEngine } from './engine'

const modules = createTestModules()
const { computeComparison } = modules

describe('Comparateur — 7 candidats et cohérence des scénarios', () => {
  it('présente exactement les 7 candidats dans l’ordre alphabétique strict par nom de famille', () => {
    expect(CANDIDATES.map((c) => c.id)).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
    ])
    const nomsFamille = CANDIDATES.map((c) => c.lastName)
    const tries = [...nomsFamille].sort((a, b) => a.localeCompare(b, 'fr'))
    expect(nomsFamille).toEqual(tries)
  })

  it('produit 8 trajectoires distinctes sur 2026–2035 dans les trois scénarios (median, rupture, 100)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = computeComparison(sc)
      expect(cmp.candidates).toHaveLength(7)
      expect(cmp.baseline.points).toHaveLength(10)

      const dettes2035 = new Set([
        cmp.baseline.points[9]!.debtPct.toFixed(3),
        ...cmp.candidates.map((c) => c.points[9]!.debtPct.toFixed(3)),
      ])
      expect(dettes2035.size).toBe(8)

      const recettes2032 = new Set([
        cmp.baseline.points[6]!.revenuePct.toFixed(3),
        ...cmp.candidates.map((c) => c.points[6]!.revenuePct.toFixed(3)),
      ])
      expect(recettes2032.size).toBe(8)
    }
  })

  it('isole en Rupture / Révision des traités le déblocage des Paliers B/C/D tout en maintenant le réalisme Palier A', () => {
    const median = computeComparison('median')
    const rupture = computeComparison('rupture')
    const integral = computeComparison('100')

    // Candidats 100 % Palier A (Philippe, Lisnard, Retailleau) : strictement identiques entre Médian et Rupture
    for (const id of ['philippe', 'lisnard', 'retailleau'] as const) {
      for (let i = 0; i < 10; i++) {
        expect(rupture.byId[id]!.points[i]!.deficitPct).toBeCloseTo(
          median.byId[id]!.points[i]!.deficitPct,
          9,
        )
        expect(rupture.byId[id]!.points[i]!.debtPct).toBeCloseTo(
          median.byId[id]!.points[i]!.debtPct,
          9,
        )
      }
    }

    // Candidats mobilisant Paliers B/C/D (Mélenchon, Le Pen, Glucksmann) : Rupture strictement intermédiaire entre Médian et 100 %
    for (const id of ['melenchon', 'lepen', 'glucksmann'] as const) {
      const detMed = median.byId[id]!.points[9]!.debtPct
      const detRup = rupture.byId[id]!.points[9]!.debtPct
      const det100 = integral.byId[id]!.points[9]!.debtPct
      expect(detMed).toBeGreaterThan(detRup)
      expect(detRup).toBeGreaterThan(det100)
    }

    // Symétrie des spreads en Médian : ni Mélenchon ni Le Pen n'ont de spread neutralisé artificiellement à 0
    const sprMelMax = Math.max(...median.byId.melenchon.points.map((p) => p.sovereignSpread))
    const sprRnMax = Math.max(...median.byId.lepen.points.map((p) => p.sovereignSpread))
    expect(sprMelMax).toBeGreaterThan(0.2)
    expect(sprRnMax).toBeGreaterThan(0.2)
  })

  it('ne calcule la baseline qu’une fois par scénario et la partage explicitement avec les 7 candidats', () => {
    let baselineCalls = 0
    let legacySimulationCalls = 0
    let fromBaselineCalls = 0
    const countingEngine: MacroEngine = {
      ...modules.engine,
      computeBaselineTrajectory: (options) => {
        baselineCalls += 1
        return modules.engine.computeBaselineTrajectory(options)
      },
      simulateProgram: (programme, scenario, options) => {
        legacySimulationCalls += 1
        return modules.engine.simulateProgram(programme, scenario, options)
      },
      simulateProgramFromBaseline: (programme, scenario, baseline, options) => {
        fromBaselineCalls += 1
        return modules.engine.simulateProgramFromBaseline(
          programme,
          scenario,
          baseline,
          options,
        )
      },
    }

    const comparaison = computeComparisonFromEngine('median', {
      baselineSeries: modules.candidates.getBaseline(),
      candidates: modules.candidates.listCandidates(),
      macroContext: modules.macroContext,
      engine: countingEngine,
    })
    const reference = modules.computeComparison('median')

    expect(baselineCalls).toBe(1)
    expect(fromBaselineCalls).toBe(7)
    expect(legacySimulationCalls).toBe(0)
    expect(comparaison.baseline.points).toEqual(reference.baseline.points)
    expect(comparaison.candidates.map((c) => c.points)).toEqual(
      reference.candidates.map((c) => c.points),
    )
  })

  it('reproduit pour Lisnard la dynamique de consolidation en récession (freinage CT et hausse paradoxale initiale de la dette)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = computeComparison(sc)
      const lisn = cmp.byId.lisnard.points
      const base = cmp.baseline.points
      // Contraction / freinage net à court terme (2027–2028) et hausse du chômage
      // Seuil abaissé de 0,5 à 0,4 après l’audit : le coût de la baisse de CSG, porté à 33 Md€, atténue le freinage.
      expect(lisn[1]!.realGrowth).toBeLessThan(base[1]!.realGrowth - 0.3)
      // Seuil abaissé de 0,4 à 0,3 : le coût de la hausse des salaires enseignants (10,2 Md€ nets), auparavant oublié, soutient l’activité.
      expect(lisn[2]!.iloUnemployment).toBeGreaterThan(base[2]!.iloUnemployment + 0.2)
      // Seuils abaissés à 0,3 et 0,2 (accord du 23/12/2026) : la baisse de cotisations, comptée pour 83 Md€ au lieu de 35, atténue le freinage.
      // Effet dénominateur (Eyraud & Weber, FMI 2013 ; Blanchard & Leigh, 2013) : la dette/PIB dépasse initialement le tendanciel en 2027–2028
      expect(lisn[1]!.debtPct).toBeGreaterThan(base[1]!.debtPct)
      expect(lisn[2]!.debtPct).toBeGreaterThan(base[2]!.debtPct)
    }
  })
})
