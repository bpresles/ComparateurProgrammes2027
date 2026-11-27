import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { calculerComparaison } from './comparateur'

describe('Comparateur — 6 candidats et cohérence des scénarios', () => {
  it('présente exactement les 6 candidats dans l’ordre alphabétique strict par nom de famille', () => {
    expect(CANDIDATS.map((c) => c.id)).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'retailleau',
    ])
    const nomsFamille = CANDIDATS.map((c) => c.nomFamille)
    const tries = [...nomsFamille].sort((a, b) => a.localeCompare(b, 'fr'))
    expect(nomsFamille).toEqual(tries)
  })

  it('produit 7 trajectoires distinctes sur 2026–2035 dans les deux scénarios', () => {
    for (const sc of ['median', '100'] as const) {
      const cmp = calculerComparaison(sc)
      expect(cmp.candidats).toHaveLength(6)
      expect(cmp.baseline.points).toHaveLength(10)

      const dettes2035 = new Set([
        cmp.baseline.points[9].dettePct.toFixed(3),
        ...cmp.candidats.map((c) => c.points[9].dettePct.toFixed(3)),
      ])
      expect(dettes2035.size).toBe(7)

      const recettes2032 = new Set([
        cmp.baseline.points[6].recettesPct.toFixed(3),
        ...cmp.candidats.map((c) => c.points[6].recettesPct.toFixed(3)),
      ])
      expect(recettes2032.size).toBe(7)
    }
  })

  it('modère en Scénario médian les chocs extrêmes par rapport au Programme à 100 %', () => {
    const median = calculerComparaison('median')
    const integral = calculerComparaison('100')

    // Mélenchon : recettes fiscales nettes plus modérées en médian qu'en 100 %, et charge d'intérêts plus élevée
    const melMed2032 = median.parId.melenchon.points[6]
    const mel1002032 = integral.parId.melenchon.points[6]
    expect(melMed2032.recettesPct).toBeLessThan(mel1002032.recettesPct)
    expect(melMed2032.deficitPct).toBeGreaterThan(mel1002032.deficitPct)

    // Le Pen, Lisnard & Retailleau : économies de dépenses publiques plus graduelles en médian qu'en 100 %
    expect(median.parId.lepen.points[6].deficitPct).toBeGreaterThan(
      integral.parId.lepen.points[6].deficitPct,
    )
    expect(median.parId.lisnard.points[6].depensesPct).toBeGreaterThan(
      integral.parId.lisnard.points[6].depensesPct,
    )
    expect(median.parId.retailleau.points[6].depensesPct).toBeGreaterThan(
      integral.parId.retailleau.points[6].depensesPct,
    )

    // Glucksmann : le taux d'exécution réduit le gain de déficit en médian par rapport à 100 %
    expect(median.parId.glucksmann.points[4].deficitPct).toBeGreaterThan(
      integral.parId.glucksmann.points[4].deficitPct,
    )
  })

  it('aligne la trajectoire Mélenchon (Scénario médian avec leviers partiels et CADES) sur les ordres de grandeur du simulateur de référence', () => {
    const median = calculerComparaison('median')
    const mel = median.parId.melenchon.points
    const p2030 = mel.find((p) => p.annee === 2030)!
    const p2035 = mel.find((p) => p.annee === 2035)!

    // Référence 96f51f7 (Médian avec leviers) : rec2030=57,63 %, dep2035=60,03 %, u2035=6,51 %, def2035=2,85 %
    expect(Math.abs(p2030.recettesPct - 57.63)).toBeLessThan(0.5)
    expect(Math.abs(p2035.depensesPct - 60.03)).toBeLessThan(0.7)
    expect(Math.abs(p2035.chomageBit - 6.51)).toBeLessThan(0.5)
    expect(Math.abs(p2035.deficitPct - 2.85)).toBeLessThan(0.9)
    expect(p2035.croissanceReelle).toBeGreaterThan(median.baseline.points[9].croissanceReelle)
  })

  it('reproduit pour Lisnard la dynamique de consolidation en récession (freinage CT et hausse paradoxale initiale de la dette)', () => {
    for (const sc of ['median', '100'] as const) {
      const cmp = calculerComparaison(sc)
      const lisn = cmp.parId.lisnard.points
      const base = cmp.baseline.points
      // Contraction / freinage net à court terme (2027–2028) et hausse du chômage
      expect(lisn[1].croissanceReelle).toBeLessThan(base[1].croissanceReelle - 0.5)
      expect(lisn[2].chomageBit).toBeGreaterThan(base[2].chomageBit + 0.4)
      // Effet dénominateur (Eyraud-Weber / Giraud) : la dette/PIB dépasse initialement le tendanciel en 2027–2028
      expect(lisn[1].dettePct).toBeGreaterThan(base[1].dettePct)
      expect(lisn[2].dettePct).toBeGreaterThan(base[2].dettePct)
    }
  })
})
