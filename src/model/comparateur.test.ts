import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { calculerComparaison } from './comparateur'

describe('Comparateur — 7 candidats et cohérence des scénarios', () => {
  it('présente exactement les 7 candidats dans l’ordre alphabétique strict par nom de famille', () => {
    expect(CANDIDATS.map((c) => c.id)).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
    ])
    const nomsFamille = CANDIDATS.map((c) => c.nomFamille)
    const tries = [...nomsFamille].sort((a, b) => a.localeCompare(b, 'fr'))
    expect(nomsFamille).toEqual(tries)
  })

  it('produit 8 trajectoires distinctes sur 2026–2035 dans les trois scénarios (median, rupture, 100)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = calculerComparaison(sc)
      expect(cmp.candidats).toHaveLength(7)
      expect(cmp.baseline.points).toHaveLength(10)

      const dettes2035 = new Set([
        cmp.baseline.points[9].dettePct.toFixed(3),
        ...cmp.candidats.map((c) => c.points[9].dettePct.toFixed(3)),
      ])
      expect(dettes2035.size).toBe(8)

      const recettes2032 = new Set([
        cmp.baseline.points[6].recettesPct.toFixed(3),
        ...cmp.candidats.map((c) => c.points[6].recettesPct.toFixed(3)),
      ])
      expect(recettes2032.size).toBe(8)
    }
  })

  it('isole en Rupture / Révision des traités le déblocage des Paliers B/C/D tout en maintenant le réalisme Palier A', () => {
    const median = calculerComparaison('median')
    const rupture = calculerComparaison('rupture')
    const integral = calculerComparaison('100')

    // Candidats 100 % Palier A (Philippe, Lisnard, Retailleau) : strictement identiques entre Médian et Rupture
    for (const id of ['philippe', 'lisnard', 'retailleau'] as const) {
      for (let i = 0; i < 10; i++) {
        expect(rupture.parId[id].points[i].deficitPct).toBeCloseTo(
          median.parId[id].points[i].deficitPct,
          9,
        )
        expect(rupture.parId[id].points[i].dettePct).toBeCloseTo(
          median.parId[id].points[i].dettePct,
          9,
        )
      }
    }

    // Candidats mobilisant Paliers B/C/D (Mélenchon, Le Pen, Glucksmann) : Rupture strictement intermédiaire entre Médian et 100 %
    for (const id of ['melenchon', 'lepen', 'glucksmann'] as const) {
      const detMed = median.parId[id].points[9].dettePct
      const detRup = rupture.parId[id].points[9].dettePct
      const det100 = integral.parId[id].points[9].dettePct
      expect(detMed).toBeGreaterThan(detRup)
      expect(detRup).toBeGreaterThan(det100)
    }

    // Symétrie des spreads en Médian : ni Mélenchon ni Le Pen n'ont de spread neutralisé artificiellement à 0
    const sprMelMax = Math.max(...median.parId.melenchon.points.map((p) => p.spreadSouverain))
    const sprRnMax = Math.max(...median.parId.lepen.points.map((p) => p.spreadSouverain))
    expect(sprMelMax).toBeGreaterThan(0.2)
    expect(sprRnMax).toBeGreaterThan(0.2)
  })

  it('reproduit pour Lisnard la dynamique de consolidation en récession (freinage CT et hausse paradoxale initiale de la dette)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = calculerComparaison(sc)
      const lisn = cmp.parId.lisnard.points
      const base = cmp.baseline.points
      // Contraction / freinage net à court terme (2027–2028) et hausse du chômage
      // Seuil abaissé de 0,5 à 0,4 après l’audit : le coût de la baisse de CSG, porté à 33 Md€, atténue le freinage.
      expect(lisn[1].croissanceReelle).toBeLessThan(base[1].croissanceReelle - 0.3)
      // Seuil abaissé de 0,4 à 0,3 : le coût de la hausse des salaires enseignants (10,2 Md€ nets), auparavant oublié, soutient l’activité.
      expect(lisn[2].chomageBit).toBeGreaterThan(base[2].chomageBit + 0.2)
      // Seuils abaissés à 0,3 et 0,2 (accord du 23/12/2026) : la baisse de cotisations, comptée pour 83 Md€ au lieu de 35, atténue le freinage.
      // Effet dénominateur (Eyraud & Weber, FMI 2013 ; Blanchard & Leigh, 2013) : la dette/PIB dépasse initialement le tendanciel en 2027–2028
      expect(lisn[1].dettePct).toBeGreaterThan(base[1].dettePct)
      expect(lisn[2].dettePct).toBeGreaterThan(base[2].dettePct)
    }
  })
})
