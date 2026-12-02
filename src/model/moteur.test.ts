import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { PROGRAMME_MELENCHON } from '../data/candidats/melenchon'
import {
  calculerTrajectoireBase,
  ratioStockBceResiduel,
  simulerProgramme,
  tauxExecutionMesure,
} from './moteur'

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

    const p2029 = base.find((p) => p.annee === 2029)!
    const p2030 = base.find((p) => p.annee === 2030)!
    const p2032 = base.find((p) => p.annee === 2032)!
    const p2035 = base.find((p) => p.annee === 2035)!
    // Au-delà de 2028 : structure 2028 maintenue (déficit 5,7 %), croissance potentielle 1,0 % (2029) puis 1,05 % (2030–2035)
    expect(p2029.croissanceReelle).toBeCloseTo(1.0, 4)
    expect(p2030.croissanceReelle).toBeCloseTo(1.05, 4)
    expect(p2035.croissanceReelle).toBeCloseTo(1.05, 4)
    const cagr2735 = (Math.pow(p2035.pibReel / p2026.pibReel, 1 / 9) - 1) * 100
    expect(cagr2735).toBeCloseTo(1.03, 2)
    expect(p2030.deficitPct).toBeCloseTo(5.7, 6)
    expect(p2032.dettePct).toBeCloseTo(133.3, 1)
    expect(p2035.dettePct).toBeCloseTo(140.3, 1)
  })

  it('un programme vide reproduit identiquement la trajectoire de référence', () => {
    const base = calculerTrajectoireBase()
    for (const scenario of ['median', 'rupture', '100'] as const) {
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

  it('vérifie exactement Déficit = Dépenses - Recettes et Dette_t = Dette_{t-1} + Def_t (< 1e-9) dans les 3 scénarios', () => {
    for (const candidat of CANDIDATS) {
      for (const scenario of ['median', 'rupture', '100'] as const) {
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

  it('reste fini et dans des bornes macroéconomiques réalistes sans NaN ni divergence dans les 3 scénarios', () => {
    for (const candidat of CANDIDATS) {
      for (const scenario of ['median', 'rupture', '100'] as const) {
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

  it('garantit la neutralité comptable stricte de la CADES (0 Md€ APU consolidé) dans les 3 scénarios', () => {
    const sansCades = {
      ...PROGRAMME_MELENCHON,
      mesures: PROGRAMME_MELENCHON.mesures.filter((m) => m.id !== 'lfi-cades'),
    }
    expect(PROGRAMME_MELENCHON.mesures.some((m) => m.id === 'lfi-cades')).toBe(true)
    for (const sc of ['median', 'rupture', '100'] as const) {
      const avec = simulerProgramme(PROGRAMME_MELENCHON, sc)
      const sans = simulerProgramme(sansCades, sc)
      for (let i = 0; i < avec.points.length; i++) {
        expect(Math.abs(avec.points[i].recettesMd - sans.points[i].recettesMd)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i].deficitMd - sans.points[i].deficitMd)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i].detteMd - sans.points[i].detteMd)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i].pibReel - sans.points[i].pibReel)).toBeLessThan(1e-12)
      }
    }
  })

  it('applique strictement Palier D = 0 % en Scénario médian et l’amortissement dynamique du stock BCE (597 Md€ -> ~57 Md€ en 2035)', () => {
    expect(tauxExecutionMesure('fraude_efficience', 'contribution_ue', 'median', -9, 'D')).toBe(0)
    expect(tauxExecutionMesure('fraude_efficience', 'contribution_ue', 'rupture', -9, 'D')).toBe(1)
    expect(tauxExecutionMesure('fraude_efficience', 'contribution_ue', '100', -9, 'D')).toBe(1)
    expect(tauxExecutionMesure('recettes_conso_ecolo_fraude', undefined, '100', 19, 'A', true)).toBe(0)

    expect(ratioStockBceResiduel(2026)).toBeCloseTo(1, 9)
    expect(ratioStockBceResiduel(2027)).toBeCloseTo(537 / 597, 6)
    expect(ratioStockBceResiduel(2030)).toBeCloseTo(357 / 597, 6)
    expect(ratioStockBceResiduel(2035)).toBeCloseTo(57 / 597, 6)
    expect(ratioStockBceResiduel(2035)).toBeLessThan(0.1)

    // Vérifie que le gain d'intérêts du gel BCE décroît bien entre 2030 et 2035 en Rupture et à 100 %
    const gelSeul = {
      id: 'gel-seul',
      nom: 'Gel BCE seul',
      mesures: [],
      leviers: {
        leviersMonetairesInterets: {
          montantMaxAnneePleine: 18.226,
          profil: [0, 1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1],
          lignes: [
            {
              id: 'gel-bce',
              libelle: 'Gel BCE',
              palierJuridique: 'D' as const,
              montantMaxAnneePleine: 18.226,
              profil: [0, 1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1],
              amortissementStockBce: true,
            },
          ],
          description: 'Test gel BCE décroissant',
          refs: [],
        },
      },
    }
    const base = calculerTrajectoireBase()
    const med = simulerProgramme(gelSeul, 'median')
    expect(med.points[9].chargeInteretsMd).toBeCloseTo(base[9].chargeInteretsMd, 9)

    for (const sc of ['rupture', '100'] as const) {
      const sim = simulerProgramme(gelSeul, sc)
      const econ2030 = base[4].chargeInteretsMd - sim.points[4].chargeInteretsMd
      const econ2035 = base[9].chargeInteretsMd - sim.points[9].chargeInteretsMd
      expect(econ2030).toBeGreaterThan(8)
      expect(econ2035).toBeLessThan(econ2030)
    }
  })

  it('porte les achats de titres hors déficit (ex. Engie 48 Md€) en charge d’intérêts dynamique au taux marginal OAT', () => {
    const base = calculerTrajectoireBase()
    const rachat = simulerProgramme(
      {
        id: 'engie-test',
        nom: 'Rachat titres',
        mesures: [],
        leviers: { achatsTitresDetteMd: { 2028: 48 } },
      },
      'median',
    )
    expect(rachat.points[2].achatsTitresMd).toBe(48)
    expect(rachat.points[2].chargeInteretsMd).toBeGreaterThan(base[2].chargeInteretsMd + 0.5)
    expect(rachat.points[3].chargeInteretsMd).toBeGreaterThan(base[3].chargeInteretsMd + 1.5)
    expect(rachat.points[9].detteMd).toBeGreaterThan(base[9].detteMd + 55)
  })

  it('applique uniformément la frontière investissement productif vs pure substitution (Pisani-Ferry & Mahfouz / DG Trésor)', () => {
    const base = calculerTrajectoireBase()
    const substitutionPure = simulerProgramme(
      {
        id: 'subst',
        nom: 'Substitution pure',
        mesures: [
          {
            id: 'm-sub',
            libelle: 'Rénovation thermique pure substitution',
            categorie: 'inv_public',
            partAjoutCapaciteProductive: 0,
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
    const ajoutProductif = simulerProgramme(
      {
        id: 'prod',
        nom: 'Ajout capacitaire net',
        mesures: [
          {
            id: 'm-prod',
            libelle: 'Infrastructures nettes productives',
            categorie: 'inv_public',
            partAjoutCapaciteProductive: 1,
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
    // Pure substitution : rendement net strictement nul sur le PIB potentiel
    expect(substitutionPure.points[9].pibPotentiel).toBeCloseTo(base[9].pibPotentiel, 6)
    // Ajout capacitaire net : hausse durable du PIB potentiel (~2 %/an net sur 240 Md€ cumulés ≈ +0,14 %)
    expect(ajoutProductif.points[9].pibPotentiel).toBeGreaterThan(base[9].pibPotentiel * 1.001)
    expect(ajoutProductif.points[9].pibPotentiel).toBeGreaterThan(substitutionPure.points[9].pibPotentiel)
  })

  it('applique la fuite commerciale FBCF sur surchauffe d’investissement et la symétrie des primes de risque OAT en Scénario médian', () => {
    const invMassif = simulerProgramme(
      {
        id: 'inv-massif',
        nom: 'Plan investissement massif',
        mesures: [
          {
            id: 'm-inv',
            libelle: 'Investissement public massif (2 % PIB)',
            categorie: 'inv_public',
            montantAnneePleine: 65,
            profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            statut: 'hypothese-modelisation',
            refs: [],
          },
        ],
        leviers: {},
      },
      'median',
    )
    expect(invMassif.points.some((p) => p.fuiteExterieureActive)).toBe(true)

    // Symétrie spread OAT en médian : un choc de confrontation UE déclenche une surprime de +0,35 pt à déficit >= 5 %,
    // comparable en ordre de grandeur au choc de déficit primaire non financé (H7).
    const chocUe = simulerProgramme(
      {
        id: 'choc-ue',
        nom: 'Choc confrontation UE',
        mesures: [],
        leviers: { risqueConfrontationTraites: true },
      },
      'median',
    )
    expect(chocUe.points[1].spreadSouverain).toBeCloseTo(0.35, 3)
    const chocUeRupture = simulerProgramme(
      {
        id: 'choc-ue-rupture',
        nom: 'Choc confrontation UE levé en Rupture',
        mesures: [],
        leviers: { risqueConfrontationTraites: true },
      },
      'rupture',
    )
    expect(chocUeRupture.points[1].spreadSouverain).toBeCloseTo(0, 6)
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
