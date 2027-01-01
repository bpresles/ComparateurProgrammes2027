import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { MELENCHON_PROGRAM } from '../../adapters/secondary/static/data/candidates/melenchon'
import { createTestModules } from '../../composition/testHelper'
import { computePublicFinances } from './publicFinancesBlock'
import type { MacroEnvironment } from './engineEnvironment'

const {
  ratioStockBceResiduel: residualEcbStockRatio,
  tauxExecutionMesure: measureExecutionRate,
  computeBaselineTrajectory,
  simulateProgram,
  simulateProgramFromBaseline,
} = createTestModules().engine

describe('Moteur macroéconomique — invariants et socle', () => {
  it('reproduit exactement le socle fin novembre 2026 (récession technique) et la trajectoire tendancielle 2030–2035', () => {
    const base = computeBaselineTrajectory()
    expect(base).toHaveLength(10)

    const p2026 = base[0]!
    expect(p2026.year).toBe(2026)
    expect(p2026.realGrowth).toBeCloseTo(0.1, 6)
    expect(p2026.iloUnemployment).toBeCloseTo(8.2, 6)
    expect(p2026.revenuePct).toBeCloseTo(52.2, 6)
    expect(p2026.spendingPct).toBeCloseTo(57.7, 6)
    expect(p2026.deficitPct).toBeCloseTo(5.5, 6) // Commission européenne, nov. 2026
    // Chiffre publié par la Commission européenne (nov. 2026) : 119,2 % du PIB.
    expect(p2026.debtPct).toBeCloseTo(119.2, 6)

    const p2027d = base.find((p) => p.year === 2027)!
    // Dette 2027 publiée par la Commission européenne : 122,1 % du PIB.
    expect(p2027d.debtPct).toBeCloseTo(122.1, 1)

    const p2027 = base.find((p) => p.year === 2027)!
    // Commission européenne (17/11/2026) : croissance 0,6 % en 2027 et 1,4 % en 2028
    expect(p2027.realGrowth).toBeCloseTo(0.6, 3)
    expect(base.find((p) => p.year === 2028)!.realGrowth).toBeCloseTo(1.4, 3)
    // Déficit 5,4 % (2027), 5,7 % (2028) ; dette 122,1 % (2027), 123,2 % (2028)
    expect(p2027.deficitPct).toBeCloseTo(5.4, 4)
    expect(base.find((p) => p.year === 2028)!.deficitPct).toBeCloseTo(5.7, 4)
    expect(base.find((p) => p.year === 2028)!.debtPct).toBeCloseTo(123.2, 1)

    const p2028 = base.find((p) => p.year === 2028)!
    const p2029 = base.find((p) => p.year === 2029)!
    const p2030 = base.find((p) => p.year === 2030)!
    const p2032 = base.find((p) => p.year === 2032)!
    const p2035 = base.find((p) => p.year === 2035)!
    // Au-delà de 2028 : dépenses primaires maintenues à leur niveau 2028, intérêts endogènes par renouvellement de la dette
    // au taux OAT de marché (taux apparent croissant vers le taux de marché, sans baisse artificielle).
    expect(p2029.realGrowth).toBeCloseTo(1.0, 4)
    expect(p2030.realGrowth).toBeCloseTo(1.05, 4)
    expect(p2035.realGrowth).toBeCloseTo(1.05, 4)
    const cagr2735 = (Math.pow(p2035.realGdp / p2026.realGdp, 1 / 9) - 1) * 100
    expect(cagr2735).toBeCloseTo(1.03, 2)
    expect(p2029.implicitRate).toBeGreaterThan(p2028.implicitRate)
    expect(p2032.implicitRate).toBeGreaterThan(p2029.implicitRate)
    expect(p2035.implicitRate).toBeGreaterThan(p2032.implicitRate)
    expect(p2035.implicitRate).toBeLessThan(p2035.marketRate)
    expect(p2030.deficitPct).toBeCloseTo(6.12, 2)
    expect(p2032.deficitPct).toBeCloseTo(6.47, 2)
    expect(p2035.deficitPct).toBeCloseTo(6.93, 2)
    expect(p2032.debtPct).toBeCloseTo(133.0, 1)
    expect(p2035.debtPct).toBeCloseTo(141.2, 1)
  })

  it('un programme vide reproduit identiquement la trajectoire de référence', () => {
    const base = computeBaselineTrajectory()
    for (const scenario of ['median', 'rupture', '100'] as const) {
      const res = simulateProgram({ id: 'vide', name: 'Vide', measures: [], levers: {} }, scenario)
      for (let i = 0; i < base.length; i++) {
        expect(Math.abs(res.points[i]!.realGrowth - base[i]!.realGrowth)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i]!.iloUnemployment - base[i]!.iloUnemployment)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i]!.revenuePct - base[i]!.revenuePct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i]!.spendingPct - base[i]!.spendingPct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i]!.deficitPct - base[i]!.deficitPct)).toBeLessThan(1e-12)
        expect(Math.abs(res.points[i]!.debtPct - base[i]!.debtPct)).toBeLessThan(1e-12)
      }
    }
  })

  it('simule depuis une baseline partagée sans muter ses points et sans recalcul', () => {
    const base = computeBaselineTrajectory()
    const empreinte = JSON.stringify(base)
    const vide = { id: 'vide', name: 'Vide', measures: [], levers: {} }
    for (const scenario of ['median', 'rupture', '100'] as const) {
      expect(simulateProgramFromBaseline(vide, scenario, base)).toEqual(
        simulateProgram(vide, scenario),
      )
    }
    expect(JSON.stringify(base)).toBe(empreinte)
  })

  it('vérifie exactement Déficit = Dépenses - Recettes et Dette_t = Dette_{t-1} + Def_t (< 1e-9) dans les 3 scénarios', () => {
    for (const candidat of CANDIDATES) {
      for (const scenario of ['median', 'rupture', '100'] as const) {
        const res = simulateProgram(candidat, scenario)
        for (let i = 0; i < res.points.length; i++) {
          const p = res.points[i]!
          expect(Math.abs(p.deficitPct - (p.spendingPct - p.revenuePct))).toBeLessThan(1e-9)
          expect(Math.abs(p.deficitBn - (p.totalSpendingBn - p.revenueBn))).toBeLessThan(1e-9)
          if (i > 0) {
            const prev = res.points[i - 1]!
            expect(Math.abs(p.debtBn - (prev.debtBn + p.deficitBn + p.equityPurchasesBn))).toBeLessThan(1e-9)
          }
        }
      }
    }
  })

  it('reste fini et dans des bornes macroéconomiques réalistes sans NaN ni divergence dans les 3 scénarios', () => {
    for (const candidat of CANDIDATES) {
      for (const scenario of ['median', 'rupture', '100'] as const) {
        const res = simulateProgram(candidat, scenario)
        for (const p of res.points) {
          for (const v of [
            p.realGrowth,
            p.iloUnemployment,
            p.revenuePct,
            p.spendingPct,
            p.deficitPct,
            p.debtPct,
            p.inflation,
          ]) {
            expect(Number.isFinite(v)).toBe(true)
          }
          expect(p.realGrowth).toBeGreaterThan(-5)
          expect(p.realGrowth).toBeLessThan(8)
          expect(p.iloUnemployment).toBeGreaterThanOrEqual(3.5)
          expect(p.iloUnemployment).toBeLessThanOrEqual(15.0)
          expect(p.debtPct).toBeGreaterThan(60)
          expect(p.debtPct).toBeLessThan(200)
        }
      }
    }
  })

  it('garantit la neutralité comptable stricte de la CADES (0 Md€ APU consolidé) dans les 3 scénarios', () => {
    const sansCades = {
      ...MELENCHON_PROGRAM,
      measures: MELENCHON_PROGRAM.measures.filter((m) => m.id !== 'lfi-cades'),
    }
    expect(MELENCHON_PROGRAM.measures.some((m) => m.id === 'lfi-cades')).toBe(true)
    for (const sc of ['median', 'rupture', '100'] as const) {
      const avec = simulateProgram(MELENCHON_PROGRAM, sc)
      const sans = simulateProgram(sansCades, sc)
      for (let i = 0; i < avec.points.length; i++) {
        expect(Math.abs(avec.points[i]!.revenueBn - sans.points[i]!.revenueBn)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i]!.deficitBn - sans.points[i]!.deficitBn)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i]!.debtBn - sans.points[i]!.debtBn)).toBeLessThan(1e-12)
        expect(Math.abs(avec.points[i]!.realGdp - sans.points[i]!.realGdp)).toBeLessThan(1e-12)
      }
    }
  })

  it('applique strictement Palier D = 0 % en Scénario médian et l’amortissement dynamique du stock BCE (597 Md€ -> ~57 Md€ en 2035)', () => {
    expect(measureExecutionRate('fraude_efficience', 'contribution_ue', 'median', -9, 'D')).toBe(0)
    expect(measureExecutionRate('fraude_efficience', 'contribution_ue', 'rupture', -9, 'D')).toBe(1)
    expect(measureExecutionRate('fraude_efficience', 'contribution_ue', '100', -9, 'D')).toBe(1)
    expect(measureExecutionRate('recettes_conso_ecolo_fraude', undefined, '100', 19, 'A', true)).toBe(0)

    expect(residualEcbStockRatio(2026)).toBeCloseTo(1, 9)
    expect(residualEcbStockRatio(2027)).toBeCloseTo(537 / 597, 6)
    expect(residualEcbStockRatio(2030)).toBeCloseTo(357 / 597, 6)
    expect(residualEcbStockRatio(2035)).toBeCloseTo(57 / 597, 6)
    expect(residualEcbStockRatio(2035)).toBeLessThan(0.1)

    // Vérifie que le gain d'intérêts du gel BCE décroît bien entre 2030 et 2035 en Rupture et à 100 %
    const gelSeul = {
      id: 'gel-seul',
      name: 'Gel BCE seul',
      measures: [],
      levers: {
        monetaryInterestLevers: {
          maxFullYearAmount: 18.226,
          profile: [0, 1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1],
          rows: [
            {
              id: 'gel-bce',
              label: 'Gel BCE',
              legalTier: 'D' as const,
              maxFullYearAmount: 18.226,
              profile: [0, 1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1],
              ecbStockAmortization: true,
            },
          ],
          description: 'Test gel BCE décroissant',
          refs: [],
        },
      },
    }
    const base = computeBaselineTrajectory()
    const med = simulateProgram(gelSeul, 'median')
    expect(med.points[9]!.interestExpenseBn).toBeCloseTo(base[9]!.interestExpenseBn, 9)

    for (const sc of ['rupture', '100'] as const) {
      const sim = simulateProgram(gelSeul, sc)
      const econ2030 = base[4]!.interestExpenseBn - sim.points[4]!.interestExpenseBn
      const econ2035 = base[9]!.interestExpenseBn - sim.points[9]!.interestExpenseBn
      expect(econ2030).toBeGreaterThan(8)
      expect(econ2035).toBeLessThan(econ2030)
    }
  })

  it('porte les achats de titres hors déficit (ex. Engie 48 Md€) en charge d’intérêts dynamique au taux marginal OAT', () => {
    const base = computeBaselineTrajectory()
    const rachat = simulateProgram(
      {
        id: 'engie-test',
        name: 'Rachat titres',
        measures: [],
        levers: { equityPurchasesDebtBn: { 2028: 48 } },
      },
      'median',
    )
    expect(rachat.points[2]!.equityPurchasesBn).toBe(48)
    expect(rachat.points[2]!.interestExpenseBn).toBeGreaterThan(base[2]!.interestExpenseBn + 0.5)
    expect(rachat.points[3]!.interestExpenseBn).toBeGreaterThan(base[3]!.interestExpenseBn + 1.5)
    expect(rachat.points[9]!.debtBn).toBeGreaterThan(base[9]!.debtBn + 55)
  })

  it('applique uniformément la frontière investissement productif vs pure substitution (Pisani-Ferry & Mahfouz / DG Trésor)', () => {
    const base = computeBaselineTrajectory()
    const substitutionPure = simulateProgram(
      {
        id: 'subst',
        name: 'Substitution pure',
        measures: [
          {
            id: 'm-sub',
            label: 'Rénovation thermique pure substitution',
            category: 'inv_public',
            productiveCapacityShare: 0,
            fullYearAmount: 30,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
    const ajoutProductif = simulateProgram(
      {
        id: 'prod',
        name: 'Ajout capacitaire net',
        measures: [
          {
            id: 'm-prod',
            label: 'Infrastructures nettes productives',
            category: 'inv_public',
            productiveCapacityShare: 1,
            fullYearAmount: 30,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
    // Pure substitution : rendement net strictement nul sur le PIB potentiel
    expect(substitutionPure.points[9]!.potentialGdp).toBeCloseTo(base[9]!.potentialGdp, 6)
    // Ajout capacitaire net : hausse durable du PIB potentiel (~2 %/an net sur 240 Md€ cumulés ≈ +0,14 %)
    expect(ajoutProductif.points[9]!.potentialGdp).toBeGreaterThan(base[9]!.potentialGdp * 1.001)
    expect(ajoutProductif.points[9]!.potentialGdp).toBeGreaterThan(
      substitutionPure.points[9]!.potentialGdp,
    )
  })

  it('applique la fuite commerciale FBCF sur surchauffe d’investissement et la symétrie des primes de risque OAT en Scénario médian', () => {
    const invMassif = simulateProgram(
      {
        id: 'inv-massif',
        name: 'Plan investissement massif',
        measures: [
          {
            id: 'm-inv',
            label: 'Investissement public massif (2 % PIB)',
            category: 'inv_public',
            fullYearAmount: 65,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
    expect(invMassif.points.some((p) => p.externalLeakageActive)).toBe(true)

    // Symétrie spread OAT en médian : un choc de confrontation UE déclenche une surprime de +0,35 pt à déficit >= 5 %,
    // comparable en ordre de grandeur au choc de déficit primaire non financé (H7).
    const chocUe = simulateProgram(
      {
        id: 'choc-ue',
        name: 'Choc confrontation UE',
        measures: [],
        levers: { treatyConfrontationRisk: true },
      },
      'median',
    )
    expect(chocUe.points[1]!.sovereignSpread).toBeCloseTo(0.35, 3)
    const chocUeRupture = simulateProgram(
      {
        id: 'choc-ue-rupture',
        name: 'Choc confrontation UE levé en Rupture',
        measures: [],
        levers: { treatyConfrontationRisk: true },
      },
      'rupture',
    )
    expect(chocUeRupture.points[1]!.sovereignSpread).toBeCloseTo(0, 6)
  })

  it('respecte la monotonie budgétaire élémentaire (plus de dépenses publiques accroît la croissance à court terme)', () => {
    const base = computeBaselineTrajectory()
    const relance = simulateProgram(
      {
        id: 'test-mono',
        name: 'Test',
        measures: [
          {
            id: 'm1',
            label: 'Investissement public',
            category: 'inv_public',
            fullYearAmount: 30,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
    expect(relance.points[1]!.realGrowth).toBeGreaterThan(base[1]!.realGrowth)
    expect(relance.points[1]!.iloUnemployment).toBeLessThan(base[1]!.iloUnemployment)
  })

  it('applique la transmission asymétrique des baisses de TVA (Benzarti & Carloni 2019), la pondération TTF et la semi-élasticité ~0,57', () => {
    const base = computeBaselineTrajectory()
    const hausseTva = simulateProgram(
      {
        id: 'tva-hausse',
        name: 'Hausse taxes conso',
        measures: [
          {
            id: 'm-tva-h',
            label: 'Hausse taxes consommation',
            category: 'recettes_conso_ecolo_fraude',
            fullYearAmount: 20,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      '100',
    )
    const baisseTva = simulateProgram(
      {
        id: 'tva-baisse',
        name: 'Baisse TVA',
        measures: [
          {
            id: 'm-tva-b',
            label: 'Baisse TVA énergie',
            category: 'recettes_conso_ecolo_fraude',
            subType: 'tva_baisse',
            fullYearAmount: -20,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      '100',
    )
    const impactHausse = Math.abs(hausseTva.points[2]!.realGdp - base[2]!.realGdp)
    const impactBaisse = Math.abs(baisseTva.points[2]!.realGdp - base[2]!.realGdp)
    expect(impactBaisse).toBeLessThan(impactHausse)

    // Semi-élasticité du solde public au PIB : pour +1 pt de PIB réel induit (via investissement hors APU neutre en dépense),
    // le ratio déficit/PIB s'améliore d'environ 0,55 à 0,62 pt (repère Commission européenne / OCDE / PFL : ~0,57 pt).
    const chocPibPur = simulateProgram(
      {
        id: 'choc-pib-pur',
        name: 'Choc PIB hors APU',
        measures: [],
        levers: {
          offGovernmentInvestment: {
            fullYearAmount: 30,
            profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
            description: 'Choc test semi-élasticité',
            refs: [],
          },
        },
      },
      '100',
    )
    const deltaPibPct = ((chocPibPur.points[1]!.realGdp / base[1]!.realGdp) - 1) * 100
    const deltaDeficitPct = base[1]!.deficitPct - chocPibPur.points[1]!.deficitPct
    const semiElasticite = deltaDeficitPct / deltaPibPct
    expect(semiElasticite).toBeGreaterThan(0.54)
    expect(semiElasticite).toBeLessThan(0.64)

    // Pondération empirique TTF (50 %) et fraude fiscale (45 %) en Médian, 100 % en Programme à 100 %
    expect(measureExecutionRate('recettes_conso_ecolo_fraude', 'ttf', 'median', 5, 'A')).toBe(0.5)
    expect(measureExecutionRate('recettes_conso_ecolo_fraude', 'fraude', 'median', 8, 'A')).toBe(0.45)
    expect(measureExecutionRate('recettes_conso_ecolo_fraude', 'ttf', '100', 5, 'A')).toBe(1.0)
    // Kérosène international (Palier C) : 35 % * 0,82 en Médian, 100 % en Programme à 100 %
    expect(
      measureExecutionRate('recettes_conso_ecolo_fraude', undefined, 'median', 2.5, 'C'),
    ).toBeCloseTo(0.82 * 0.35, 6)
  })

  it('applique symétriquement le canal offre de la population active migratoire et la pondération nette économies immigration', () => {
    const base = computeBaselineTrajectory()
    const profilCumul = [1 / 9, 2 / 9, 3 / 9, 4 / 9, 5 / 9, 6 / 9, 7 / 9, 8 / 9, 1]

    const restriction = simulateProgram(
      {
        id: 'mig-restrict',
        name: 'Restriction migratoire',
        measures: [],
        levers: {
          migrationActivePopulationM: {
            targetActiveMillions: -0.4,
            profile: profilCumul,
            legalTier: 'A',
            description: 'Test restriction flux',
            refs: [],
          },
        },
      },
      '100',
    )
    const apport = simulateProgram(
      {
        id: 'mig-apport',
        name: 'Apport migratoire',
        measures: [],
        levers: {
          migrationActivePopulationM: {
            targetActiveMillions: 0.4,
            profile: profilCumul,
            legalTier: 'A',
            description: 'Test apport flux',
            refs: [],
          },
        },
      },
      '100',
    )

    // Symétrie stricte sur le PIB potentiel (Ortega & Peri 2014 ; FMI Jaumotte et al. 2016 ; d'Albis et al. 2018)
    const ecartNeg = (restriction.points[9]!.potentialGdp / base[9]!.potentialGdp - 1) * 100
    const ecartPos = (apport.points[9]!.potentialGdp / base[9]!.potentialGdp - 1) * 100
    expect(ecartNeg).toBeLessThan(-1.0)
    expect(ecartPos).toBeGreaterThan(1.0)
    expect(Math.abs(ecartNeg + ecartPos)).toBeLessThan(1e-9)

    // Apport migratoire : pas de hausse du chômage agrégé (d'Albis et al. 2018–2019) ;
    // Restriction migratoire : léger frottement d'appariement sur le NAIRU et les prix (East et al. JOLE 2023 ; Clemens et al. AER 2018)
    expect(Math.abs(apport.points[9]!.iloUnemployment - base[9]!.iloUnemployment)).toBeLessThan(0.05)
    expect(restriction.points[9]!.iloUnemployment).toBeGreaterThan(base[9]!.iloUnemployment + 0.05)
    expect(restriction.points[9]!.iloUnemployment).toBeLessThan(base[9]!.iloUnemployment + 0.30)
    expect(restriction.points[9]!.inflation).toBeGreaterThan(base[9]!.inflation)
    // Effet budgétaire induit via stabilisateurs automatiques : moins de PIB potentiel dégrade le déficit/PIB
    expect(restriction.points[9]!.deficitPct).toBeGreaterThan(base[9]!.deficitPct)
    expect(apport.points[9]!.deficitPct).toBeLessThan(base[9]!.deficitPct)

    // Pondération empirique commune économies immigration (35 % Médian/Rupture, 0 % Palier D en Médian, 100 % en 100 %)
    expect(measureExecutionRate('fraude_efficience', 'economies_immigration', 'median', -14, 'A')).toBe(0.35)
    expect(measureExecutionRate('fraude_efficience', 'economies_immigration', 'median', -15, 'D')).toBe(0)
    expect(measureExecutionRate('fraude_efficience', 'economies_immigration', 'rupture', -15, 'D')).toBe(0.35)
    expect(measureExecutionRate('fraude_efficience', 'economies_immigration', '100', -15, 'D')).toBe(1)
  })

  it('maintient la symétrie exacte du solde primaire sur 2027–2035 pour un paquet équilibré +X/+X et −X/−X en € constants 2026', () => {
    const base = computeBaselineTrajectory()
    const { macroContext } = createTestModules()
    const pm = macroContext.modelParameters
    const env: MacroEnvironment = {
      baseline2026: macroContext.baseline2026,
      householdConsumption2026Bn: macroContext.distributionCalibration.householdConsumption2026Bn,
      demandCoeff: pm.demandCoeff,
      supplyCoeff: pm.supplyCoeff,
      laborCoeff: pm.laborCoeff,
      financesCoeff: pm.financesCoeff,
      categoryDirection: pm.categoryDirection,
      irfTable: pm.irfTable,
      medianLeverExecutionRates: pm.medianLeverExecutionRates,
      medianExecutionRates: pm.medianExecutionRates,
      medianSubTypeExecutionRates: pm.medianSubTypeExecutionRates,
      medianTierBRates: pm.medianTierBRates,
      legalTierRates: pm.legalTierRates,
    }

    for (const montant of [30, -30] as const) {
      let state = { deltaTauxApparent: 0 }
      for (let i = 1; i < base.length; i++) {
        const bPrev = base[i - 1]!
        const b = base[i]!
        // Même avec un PIB candidat différent du tendanciel (ex. +2 %), le bloc Finances publiques
        // indexe recettes et dépenses discrétionnaires sur le même facteur nominal tendanciel.
        const res = computePublicFinances(env, {
          levers: {},
          scenario: '100',
          profileIndex: i - 1,
          is100: true,
          year: b.year,
          previousState: state,
          prevPoint: bPrev,
          baselinePoint: b,
          baselinePrevPoint: bPrev,
          aggregates: {
            spendingBnConst: montant,
            revenueBnConst: montant,
            publicInvBnConst: 0,
            netProductiveCapitalBnConst: 0,
            domesticProdCitTaxesBnConst: 0,
            capitalAndLoopholeTaxesBnConst: 0,
            standardContributionsBnConst: 0,
            highContributionsBnConst: 0,
            offGovInvBnConst: 0,
            byIrfKey: {},
            directCpiPriceShockPts: 0,
            directEnergyPriceShockPts: 0,
            distributionFlows: [],
          },
          ratioInvestPlan: 1,
          pibReel: b.realGdp,
          pibNominal: b.realGdp * 1.02 * b.deflator,
          deflateur: b.deflator,
          chomageBit: b.iloUnemployment,
        })
        state = res.nextState
        const soldePrimaire = res.recettesMd - res.depensesPrimairesMd
        const soldePrimaireBase = b.revenueBn - b.primarySpendingBn
        expect(Math.abs(soldePrimaire - soldePrimaireBase)).toBeLessThan(1e-9)
      }
    }
  })

  it('indexe symétriquement recettes et dépenses discrétionnaires en simulation complète (+X/+X et −X/−X)', () => {
    const base = computeBaselineTrajectory()
    const { macroContext } = createTestModules()
    const { activityRevenueRate, unemploymentStabilizer } = macroContext.modelParameters.financesCoeff
    const nominal2026 = macroContext.baseline2026.nominalGdpBn

    for (const montant of [20, -20] as const) {
      const sim = simulateProgramFromBaseline(
        {
          id: `sym-${montant}`,
          name: `Paquet symétrique ${montant}`,
          measures: [
            {
              id: 'dep',
              label: 'Dépense publique courante',
              category: 'conso_publique_hausse',
              fullYearAmount: montant,
              profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
              status: 'hypothese-modelisation',
              refs: [],
            },
            {
              id: 'rec',
              label: 'Impôt ménages travail',
              category: 'impots_menages_travail',
              fullYearAmount: montant,
              profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
              status: 'hypothese-modelisation',
              refs: [],
            },
          ],
          levers: {},
        },
        '100',
        base,
      )

      for (let i = 1; i < base.length; i++) {
        const b = base[i]!
        const p = sim.points[i]!
        const facteurTendanciel = (b.realGdp / nominal2026) * p.deflator
        const attenduDirect = montant * facteurTendanciel
        expect(Math.abs(p.directNewRevenueBn - attenduDirect)).toBeLessThan(1e-9)

        const ecartSoldePrimaire =
          p.revenueBn -
          p.primarySpendingBn -
          (b.revenueBn - b.primarySpendingBn) * (p.deflator / b.deflator)
        const ecartInduitAttendu =
          activityRevenueRate * (p.realGdp - b.realGdp) * p.deflator -
          unemploymentStabilizer * (p.iloUnemployment - b.iloUnemployment) * p.nominalGdp
        expect(Math.abs(ecartSoldePrimaire - ecartInduitAttendu)).toBeLessThan(1e-9)
      }
    }
  })
})
