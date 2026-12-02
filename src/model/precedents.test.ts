import { describe, expect, it } from 'bun:test'
import {
  rejouerH10Norvege,
  rejouerH11HaavelmoEtIberique,
  rejouerH1Mauroy,
  rejouerH2Suede,
  rejouerH3Canada,
  rejouerH4Hartz,
  rejouerH5AusteriteCycle,
  rejouerH6FiscaliteCapitalFrance,
  rejouerH7LizTruss,
  rejouerH8EspagneNgeu,
  rejouerH9SmicEtExonerations,
} from './validation'

describe('Validation historique et théorique — 11 précédents (H1–H11)', () => {
  it('H1 : Relance Mauroy (1981–1983) — rebond CT, essoufflement MT, fuite extérieure et déficit', () => {
    const { simule, baseline } = rejouerH1Mauroy()
    expect(simule.points[1].croissanceReelle).toBeGreaterThan(baseline[1].croissanceReelle)
    expect(simule.points[4].croissanceReelle).toBeLessThanOrEqual(baseline[4].croissanceReelle)
    const ecartDeficitAn2 = simule.points[2].deficitPct - baseline[2].deficitPct
    expect(ecartDeficitAn2).toBeGreaterThanOrEqual(1.0)
    expect(ecartDeficitAn2).toBeLessThanOrEqual(2.5)
    expect(simule.points.some((p) => p.fuiteExterieureActive)).toBe(true)
  })

  it('H2 : Consolidation Suède (1993–1998) — ralentissement CT, rebond MT et chute forte du ratio dette/PIB', () => {
    const { simule, baseline } = rejouerH2Suede()
    expect(simule.points[1].croissanceReelle).toBeLessThan(baseline[1].croissanceReelle)
    expect(simule.points[2].chomageBit).toBeGreaterThan(baseline[2].chomageBit)
    expect(simule.points[6].croissanceReelle).toBeGreaterThan(baseline[6].croissanceReelle)
    expect(simule.points[7].dettePct - baseline[7].dettePct).toBeLessThan(-10)
    expect(simule.points[8].dettePct - baseline[8].dettePct).toBeLessThan(-15)
  })

  it('H3 : Plan Paul Martin (Canada, 1995–1998) — compression spread, déficit −3 pts à 5 ans, dette −12 pts à 8 ans', () => {
    const { simule, baseline } = rejouerH3Canada()
    const spreadMin = Math.min(...simule.points.map((p) => p.spreadSouverain))
    expect(spreadMin).toBeLessThan(0)
    expect(simule.points[5].deficitPct - baseline[5].deficitPct).toBeLessThan(-3.0)
    expect(simule.points[8].dettePct - baseline[8].dettePct).toBeLessThan(-12.0)
  })

  it('H4 : Agenda 2010 / lois Hartz (Allemagne, 2003–2008) — baisse structurelle du chômage (−0,4 à −1,2 pt)', () => {
    const { simule, baseline } = rejouerH4Hartz()
    const deltaChomageAn6 = simule.points[6].chomageBit - baseline[6].chomageBit
    const deltaChomageAn8 = simule.points[8].chomageBit - baseline[8].chomageBit
    expect(deltaChomageAn6).toBeLessThanOrEqual(-0.4)
    expect(deltaChomageAn6).toBeGreaterThanOrEqual(-1.2)
    expect(deltaChomageAn8).toBeLessThanOrEqual(-0.4)
    expect(simule.points[6].deficitPct).toBeLessThan(baseline[6].deficitPct)
  })

  it('H5 : Austérité Zone euro (2011–2013) & seuil critique Eyraud & Weber — multiplicateur plus fort en bas de cycle et hausse initiale D/Y', () => {
    const { basDeCycle, hautDeCycle } = rejouerH5AusteriteCycle()
    const perteBas = basDeCycle.simule.points[1].croissanceReelle - basDeCycle.baseline[1].croissanceReelle
    const perteHaut = hautDeCycle.simule.points[1].croissanceReelle - hautDeCycle.baseline[1].croissanceReelle
    expect(Math.abs(perteBas)).toBeGreaterThan(Math.abs(perteHaut))
    expect(basDeCycle.simule.points[1].dettePct).toBeGreaterThanOrEqual(basDeCycle.baseline[1].dettePct)
  })

  it('H6 : Réformes fiscalité du capital France (2017–2023) — impact PIB modeste (< +0,15 pt An 1, < +0,25 pt à 5 ans)', () => {
    const { simule, baseline } = rejouerH6FiscaliteCapitalFrance()
    const impactPibAn1 = ((simule.points[1].pibReel / baseline[1].pibReel) - 1) * 100
    const impactPibAn5 = ((simule.points[5].pibReel / baseline[5].pibReel) - 1) * 100
    expect(impactPibAn1).toBeLessThan(0.15)
    expect(impactPibAn5).toBeLessThan(0.25)
  })

  it('H7 : Mini-budget Liz Truss (Royaume-Uni, 2022) — choc de spread > +0,4 pt et hausse charge d’intérêts', () => {
    const { simule, baseline } = rejouerH7LizTruss()
    const spreadMax = Math.max(...simule.points.map((p) => p.spreadSouverain))
    expect(spreadMax).toBeGreaterThan(0.4)
    expect(simule.points[4].chargeInteretsMd).toBeGreaterThan(baseline[4].chargeInteretsMd)
    expect(simule.points[2].croissanceReelle).toBeLessThan(simule.points[1].croissanceReelle)
  })

  it('H8 : Investissement vert & NGEU (Espagne, 2019–2025) — gain de PIB cumulé 5 ans (+0,8 à +1,8 pt) et spread contenu', () => {
    const { simule, baseline } = rejouerH8EspagneNgeu()
    const gainPib5Ans = ((simule.points[5].pibReel / baseline[5].pibReel) - 1) * 100
    expect(gainPib5Ans).toBeGreaterThanOrEqual(0.8)
    expect(gainPib5Ans).toBeLessThanOrEqual(1.8)
    const spreadMax = Math.max(...simule.points.map((p) => p.spreadSouverain))
    expect(spreadMax).toBeLessThanOrEqual(0.05)
    expect(simule.points[5].deficitPct).toBeLessThan(baseline[5].deficitPct)
  })

  it('H9 : Hausse SMIC (+15 %) bornée (< +0,35 pt à 3 ans) & exonérations 1,6–3,5 SMIC détruisant >= 40 % d’emplois en moins', () => {
    const { smic15, exoBasSalaires, exoHautesTranches } = rejouerH9SmicEtExonerations()
    const hausseChomageSmic3Ans = smic15.simule.points[3].chomageBit - smic15.baseline[3].chomageBit
    expect(hausseChomageSmic3Ans).toBeLessThan(0.35)

    // Comparaison structurelle à horizon 7–8 ans (Bozio & Wasmer 2023/2024)
    const surcroitBas8 = exoBasSalaires.simule.points[8].chomageBit - exoBasSalaires.baseline[8].chomageBit
    const surcroitHaut8 = exoHautesTranches.simule.points[8].chomageBit - exoHautesTranches.baseline[8].chomageBit
    expect(surcroitBas8).toBeGreaterThan(0)
    expect(surcroitHaut8).toBeLessThanOrEqual(0.6 * surcroitBas8)
  })

  it('H10 : Impôt fortune Norvège (2022–2024) — recettes nettes réalisées ∈ [70 %, 82 %] et impact PIB potentiel < 0,10 pt à 5 ans', () => {
    const { simule, baseline, montantAnnonceConstMd } = rejouerH10Norvege()
    const p5 = simule.points[5]
    const b5 = baseline[5]
    const facteurPib = p5.pibNominal / baseline[0].pibNominal
    const tauxRecouvrementDirect = p5.recettesNouvellesDirectesMd / (montantAnnonceConstMd * facteurPib)
    expect(tauxRecouvrementDirect).toBeGreaterThanOrEqual(0.7)
    expect(tauxRecouvrementDirect).toBeLessThanOrEqual(0.82)

    const impactPotentiel5Ans = Math.abs(((p5.pibPotentiel / b5.pibPotentiel) - 1) * 100)
    expect(impactPotentiel5Ans).toBeLessThan(0.1)
  })

  it('H11 : Théorème de Haavelmo (1945) & mécanisme ibérique — ΔY > +0,7 % à t2, dette en baisse, inflation t1 < base', () => {
    const { simule, baseline } = rejouerH11HaavelmoEtIberique()
    const gainY2 = ((simule.points[2].pibReel / baseline[2].pibReel) - 1) * 100
    expect(gainY2).toBeGreaterThan(0.7)
    expect(simule.points[2].dettePct).toBeLessThan(baseline[2].dettePct)
    expect(simule.points[1].inflation).toBeLessThan(baseline[1].inflation)
  })
})
