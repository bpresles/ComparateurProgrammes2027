import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { calculerTrajectoireBase, simulerProgramme } from './moteur'

describe('Moteur macroéconomique — invariants et socle', () => {
  it('reproduit exactement le socle fin novembre 2026 (récession technique) et la trajectoire tendancielle 2030–2035', () => {
    const base = calculerTrajectoireBase()
    expect(base).toHaveLength(10)

    const p2026 = base[0]
    expect(p2026.annee).toBe(2026)
    expect(p2026.croissanceReelle).toBeCloseTo(0.1, 6)
    expect(p2026.chomageBit).toBeCloseTo(8.2, 6)
    expect(p2026.recettesPct).toBeCloseTo(52.2, 6)
    expect(p2026.depensesPct).toBeCloseTo(57.7, 6)
    expect(p2026.deficitPct).toBeCloseTo(5.5, 6) // Commission européenne, nov. 2026
    // Chiffre publié par la Commission européenne (nov. 2026) : 119,2 % du PIB.
    expect(p2026.dettePct).toBeCloseTo(119.2, 6)

    const p2027d = base.find((p) => p.annee === 2027)!
    // Dette 2027 publiée par la Commission européenne : 122,1 % du PIB.
    expect(p2027d.dettePct).toBeCloseTo(122.1, 1)

    const p2027 = base.find((p) => p.annee === 2027)!
    // Commission européenne (17/11/2026) : croissance 0,6 % en 2027 et 1,4 % en 2028
    expect(p2027.croissanceReelle).toBeCloseTo(0.6, 3)
    expect(base.find((p) => p.annee === 2028)!.croissanceReelle).toBeCloseTo(1.4, 3)
    // Déficit 5,4 % (2027), 5,7 % (2028) ; dette 122,1 % (2027), 123,2 % (2028)
    expect(p2027.deficitPct).toBeCloseTo(5.4, 4)
    expect(base.find((p) => p.annee === 2028)!.deficitPct).toBeCloseTo(5.7, 4)
    expect(base.find((p) => p.annee === 2028)!.dettePct).toBeCloseTo(123.2, 1)

    const p2030 = base.find((p) => p.annee === 2030)!
    // Au-delà de 2028 : structure 2028 maintenue (déficit 5,7 %), extrapolation du projet sans source externe
    expect(p2030.deficitPct).toBeCloseTo(5.7, 6)
    expect(p2030.dettePct).toBeGreaterThan(126.0)
    expect(p2030.dettePct).toBeLessThan(131.0)
  })

  it('un programme vide reproduit identiquement la trajectoire de référence', () => {
    const base = calculerTrajectoireBase()
    for (const scenario of ['median', '100'] as const) {
      const res = simulerProgramme({ id: 'vide', nom: 'Vide', mesures: [], leviers: {} }, scenario)
      for (let i = 0; i < base.length; i++) {
        expect(Math.abs(res.points[i].croissanceReelle - base[i].croissanceReelle)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i].chomageBit - base[i].chomageBit)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i].recettesPct - base[i].recettesPct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i].depensesPct - base[i].depensesPct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i].deficitPct - base[i].deficitPct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i].dettePct - base[i].dettePct)).toBeLessThan(1e-12)
      }
    }
  })

  it('vérifie exactement Déficit = Dépenses - Recettes et Dette_t = Dette_{t-1} + Def_t (< 1e-9)', () => {
    for (const candidat of CANDIDATS) {
      for (const scenario of ['median', '100'] as const) {
        const res = simulerProgramme(candidat, scenario)
        for (let i = 0; i < res.points.length; i++) {
          const p = res.points[i]
          expect(Math.abs(p.deficitPct - (p.depensesPct - p.recettesPct))).toBeLessThan(1e-9)
          expect(Math.abs(p.deficitMd - (p.depensesTotalesMd - p.recettesMd))).toBeLessThan(1e-9)
          if (i > 0) {
            const prev = res.points[i - 1]
            expect(Math.abs(p.detteMd - (prev.detteMd + p.deficitMd + p.achatsTitresMd))).toBeLessThan(1e-9)
          }
        }
      }
    }
  })

  it('reste fini et dans des bornes macroéconomiques réalistes sans NaN ni divergence', () => {
    for (const candidat of CANDIDATS) {
      for (const scenario of ['median', '100'] as const) {
        const res = simulerProgramme(candidat, scenario)
        for (const p of res.points) {
          for (const v of [
            p.croissanceReelle,
            p.chomageBit,
            p.recettesPct,
            p.depensesPct,
            p.deficitPct,
            p.dettePct,
            p.inflation,
          ]) {
            expect(Number.isFinite(v)).toBe(true)
          }
          expect(p.croissanceReelle).toBeGreaterThan(-5)
          expect(p.croissanceReelle).toBeLessThan(8)
          expect(p.chomageBit).toBeGreaterThanOrEqual(3.5)
          expect(p.chomageBit).toBeLessThanOrEqual(15.0)
          expect(p.dettePct).toBeGreaterThan(60)
          expect(p.dettePct).toBeLessThan(200)
        }
      }
    }
  })

  it('respecte la monotonie budgétaire élémentaire (plus de dépenses publiques accroît la croissance à court terme)', () => {
    const base = calculerTrajectoireBase()
    const relance = simulerProgramme(
      {
        id: 'test-mono',
        nom: 'Test',
        mesures: [
          {
            id: 'm1',
            libelle: 'Investissement public',
            categorie: 'inv_public',
            montantAnneePleine: 30,
            profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            statut: 'hypothese-modelisation',
            refs: [],
          },
        ],
        leviers: {},
      },
      'median',
    )
    expect(relance.points[1].croissanceReelle).toBeGreaterThan(base[1].croissanceReelle)
    expect(relance.points[1].chomageBit).toBeLessThan(base[1].chomageBit)
  })
})
