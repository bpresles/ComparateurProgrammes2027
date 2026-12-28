import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'

const {
  rejouerH1Mauroy: replayH1Mauroy,
  rejouerH2Suede: replayH2Sweden,
  rejouerH3Canada: replayH3Canada,
  rejouerH4Hartz: replayH4Hartz,
  rejouerH5AusteriteCycle: replayH5CyclicalAusterity,
  rejouerH6FiscaliteCapitalFrance: replayH6FranceCapitalTax,
  rejouerH7LizTruss: replayH7LizTruss,
  rejouerH8EspagneNgeu: replayH8SpainNgeu,
  rejouerH9SmicEtExonerations: replayH9MinWageAndExemptions,
  rejouerH10Norvege: replayH10Norway,
  rejouerH11HaavelmoEtIberique: replayH11HaavelmoAndIberian,
} = createTestModules().validation

describe('Validation historique et théorique — 11 précédents (H1–H11)', () => {
  it('H1 : Relance Mauroy (1981–1983) — rebond CT, essoufflement MT, fuite extérieure et déficit', () => {
    const { simulated, baseline } = replayH1Mauroy()
    expect(simulated.points[1]!.realGrowth).toBeGreaterThan(baseline[1]!.realGrowth)
    expect(simulated.points[4]!.realGrowth).toBeLessThanOrEqual(baseline[4]!.realGrowth)
    const ecartDeficitAn2 = simulated.points[2]!.deficitPct - baseline[2]!.deficitPct
    expect(ecartDeficitAn2).toBeGreaterThanOrEqual(1.0)
    expect(ecartDeficitAn2).toBeLessThanOrEqual(2.5)
    expect(simulated.points.some((p) => p.externalLeakageActive)).toBe(true)
  })

  it('H2 : Consolidation Suède (1993–1998) — ralentissement CT, rebond MT et chute forte du ratio dette/PIB', () => {
    const { simulated, baseline } = replayH2Sweden()
    expect(simulated.points[1]!.realGrowth).toBeLessThan(baseline[1]!.realGrowth)
    expect(simulated.points[2]!.iloUnemployment).toBeGreaterThan(baseline[2]!.iloUnemployment)
    expect(simulated.points[6]!.realGrowth).toBeGreaterThan(baseline[6]!.realGrowth)
    expect(simulated.points[7]!.debtPct - baseline[7]!.debtPct).toBeLessThan(-10)
    expect(simulated.points[8]!.debtPct - baseline[8]!.debtPct).toBeLessThan(-15)
  })

  it('H3 : Plan Paul Martin (Canada, 1995–1998) — compression spread, déficit −3 pts à 5 ans, dette −12 pts à 8 ans', () => {
    const { simulated, baseline } = replayH3Canada()
    const spreadMin = Math.min(...simulated.points.map((p) => p.sovereignSpread))
    expect(spreadMin).toBeLessThan(0)
    expect(simulated.points[5]!.deficitPct - baseline[5]!.deficitPct).toBeLessThan(-3.0)
    expect(simulated.points[8]!.debtPct - baseline[8]!.debtPct).toBeLessThan(-12.0)
  })

  it('H4 : Agenda 2010 / lois Hartz (Allemagne, 2003–2008) — baisse structurelle du chômage (−0,4 à −1,2 pt)', () => {
    const { simulated, baseline } = replayH4Hartz()
    const deltaChomageAn6 = simulated.points[6]!.iloUnemployment - baseline[6]!.iloUnemployment
    const deltaChomageAn8 = simulated.points[8]!.iloUnemployment - baseline[8]!.iloUnemployment
    expect(deltaChomageAn6).toBeLessThanOrEqual(-0.4)
    expect(deltaChomageAn6).toBeGreaterThanOrEqual(-1.2)
    expect(deltaChomageAn8).toBeLessThanOrEqual(-0.4)
    expect(simulated.points[6]!.deficitPct).toBeLessThan(baseline[6]!.deficitPct)
  })

  it('H5 : Austérité Zone euro (2011–2013) & seuil critique Eyraud & Weber — multiplicateur plus fort en bas de cycle et hausse initiale D/Y', () => {
    const { downturn, expansion } = replayH5CyclicalAusterity()
    const perteBas = downturn.simulated.points[1]!.realGrowth - downturn.baseline[1]!.realGrowth
    const perteHaut = expansion.simulated.points[1]!.realGrowth - expansion.baseline[1]!.realGrowth
    expect(Math.abs(perteBas)).toBeGreaterThan(Math.abs(perteHaut))
    expect(downturn.simulated.points[1]!.debtPct).toBeGreaterThanOrEqual(
      downturn.baseline[1]!.debtPct,
    )
  })

  it('H6 : Réformes fiscalité du capital France (2017–2023) — impact PIB modeste (< +0,15 pt An 1, < +0,25 pt à 5 ans)', () => {
    const { simulated, baseline } = replayH6FranceCapitalTax()
    const impactPibAn1 = (simulated.points[1]!.realGdp / baseline[1]!.realGdp - 1) * 100
    const impactPibAn5 = (simulated.points[5]!.realGdp / baseline[5]!.realGdp - 1) * 100
    expect(impactPibAn1).toBeLessThan(0.15)
    expect(impactPibAn5).toBeLessThan(0.25)
  })

  it('H7 : Mini-budget Liz Truss (Royaume-Uni, 2022) — choc de spread > +0,4 pt et hausse charge d’intérêts', () => {
    const { simulated, baseline } = replayH7LizTruss()
    const spreadMax = Math.max(...simulated.points.map((p) => p.sovereignSpread))
    expect(spreadMax).toBeGreaterThan(0.4)
    expect(simulated.points[4]!.interestExpenseBn).toBeGreaterThan(baseline[4]!.interestExpenseBn)
    expect(simulated.points[2]!.realGrowth).toBeLessThan(simulated.points[1]!.realGrowth)
  })

  it('H8 : Investissement vert & NGEU (Espagne, 2019–2025) — gain de PIB cumulé 5 ans (+0,8 à +1,8 pt) et spread contenu', () => {
    const { simulated, baseline } = replayH8SpainNgeu()
    const gainPib5Ans = (simulated.points[5]!.realGdp / baseline[5]!.realGdp - 1) * 100
    expect(gainPib5Ans).toBeGreaterThanOrEqual(0.8)
    expect(gainPib5Ans).toBeLessThanOrEqual(1.8)
    const spreadMax = Math.max(...simulated.points.map((p) => p.sovereignSpread))
    expect(spreadMax).toBeLessThanOrEqual(0.05)
    expect(simulated.points[5]!.deficitPct).toBeLessThan(baseline[5]!.deficitPct)
  })

  it('H9 : Hausse SMIC (+15 %) bornée (< +0,35 pt à 3 ans) & exonérations 1,6–3,5 SMIC détruisant >= 40 % d’emplois en moins', () => {
    const { smic15, lowWageExemptions, highBracketExemptions } = replayH9MinWageAndExemptions()
    const hausseChomageSmic3Ans =
      smic15.simulated.points[3]!.iloUnemployment - smic15.baseline[3]!.iloUnemployment
    expect(hausseChomageSmic3Ans).toBeLessThan(0.35)

    // Comparaison structurelle à horizon 7–8 ans (Bozio & Wasmer 2023/2024)
    const surcroitBas8 =
      lowWageExemptions.simulated.points[8]!.iloUnemployment -
      lowWageExemptions.baseline[8]!.iloUnemployment
    const surcroitHaut8 =
      highBracketExemptions.simulated.points[8]!.iloUnemployment -
      highBracketExemptions.baseline[8]!.iloUnemployment
    expect(surcroitBas8).toBeGreaterThan(0)
    expect(surcroitHaut8).toBeLessThanOrEqual(0.6 * surcroitBas8)
  })

  it('H10 : Impôt fortune Norvège (2022–2024) — recettes nettes réalisées ∈ [70 %, 82 %] et impact PIB potentiel < 0,10 pt à 5 ans', () => {
    const { simulated, baseline, announcedAmountConstBn } = replayH10Norway()
    const p5 = simulated.points[5]!
    const b5 = baseline[5]!
    const facteurPib = p5.nominalGdp / baseline[0]!.nominalGdp
    const tauxRecouvrementDirect = p5.directNewRevenueBn / (announcedAmountConstBn * facteurPib)
    expect(tauxRecouvrementDirect).toBeGreaterThanOrEqual(0.7)
    expect(tauxRecouvrementDirect).toBeLessThanOrEqual(0.82)

    const impactPotentiel5Ans = Math.abs((p5.potentialGdp / b5.potentialGdp - 1) * 100)
    expect(impactPotentiel5Ans).toBeLessThan(0.1)
  })

  it('H11 : Théorème de Haavelmo (1945) & mécanisme ibérique — ΔY > +0,7 % à t2, dette en baisse, inflation t1 < base', () => {
    const { simulated, baseline } = replayH11HaavelmoAndIberian()
    const gainY2 = (simulated.points[2]!.realGdp / baseline[2]!.realGdp - 1) * 100
    expect(gainY2).toBeGreaterThan(0.7)
    expect(simulated.points[2]!.debtPct).toBeLessThan(baseline[2]!.debtPct)
    expect(simulated.points[1]!.inflation).toBeLessThan(baseline[1]!.inflation)
  })
})
