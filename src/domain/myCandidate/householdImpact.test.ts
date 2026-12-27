import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import type { ProgramSimulationInput } from '../macroeconomics/engine'
import { createTestModules } from '../../composition/testHelper'

import { AVAILABLE_HORIZONS } from './householdImpact'

const _t = createTestModules()
const { regleDistributionMesure: measureDistributionRule } = _t.distribution
const {
  MESURES_MICRO_IDS,
  convertirDeltaPctEnScoreFoyer: convertDeltaPctToHouseholdScore,
  evaluateProgramHouseholdImpact: evaluateProgramHouseholdImpact,
} = _t.householdImpact

describe('impactFoyer', () => {
  it('garantit la partition disjointe M_micro et aucune transmissionPrixConso != 0 (Invariant 1)', () => {
    const trouvees = new Set<string>()
    for (const c of CANDIDATES) {
      for (const m of c.measures) {
        if (MESURES_MICRO_IDS.has(m.id)) {
          trouvees.add(m.id)
          const regle = measureDistributionRule(m)
          expect(regle.cpiPricePassthrough).toBe(0)
        }
      }
    }
    expect(trouvees.size).toBe(MESURES_MICRO_IDS.size)
  })

  it('retourne un impact strictement nul et S_foyer = 50 pour un programme vide (Invariant 2)', () => {
    const vide: ProgramSimulationInput = {
      id: 'vide',
      name: 'Sans réforme',
      measures: [],
      levers: {},
    }
    const impact = evaluateProgramHouseholdImpact(
      vide,
      { taxableNetIncome: 45_000, familyStatus: 'couple', childCount: 2, age: 40 },
      'median',
    )
    expect(impact.deltaTotal).toBeCloseTo(0, 6)
    expect(impact.householdScore).toBeCloseTo(50, 6)
  })

  it('vérifie la cohérence fiscale Le Pen < 30 ans, 2e enfant et veuf case L (Invariant 5)', () => {
    const lepen = CANDIDATES.find((c) => c.id === 'lepen')!

    // < 30 ans : exonération IR complète
    const jeune = evaluateProgramHouseholdImpact(
      lepen,
      { taxableNetIncome: 35_000, familyStatus: 'celibataire', childCount: 0, age: 27 },
      '100',
    )
    expect(jeune.microDetails.some((d) => d.label.includes('moins de 30 ans'))).toBe(true)
    expect(jeune.microDelta).toBeGreaterThan(0)

    // 2 enfants > 1 enfant (part pleine dès le 2e enfant)
    const unEnfant = evaluateProgramHouseholdImpact(
      lepen,
      { taxableNetIncome: 80_000, familyStatus: 'couple', childCount: 1, age: 42 },
      '100',
    )
    const deuxEnfants = evaluateProgramHouseholdImpact(
      lepen,
      { taxableNetIncome: 80_000, familyStatus: 'couple', childCount: 2, age: 42 },
      '100',
    )
    expect(deuxEnfants.microDelta).toBeGreaterThan(unEnfant.microDelta)

    // Veuf avec case L : pas de seconde demi-part + note de prudence
    const veufCaseL = evaluateProgramHouseholdImpact(
      lepen,
      {
        taxableNetIncome: 45_000,
        familyStatus: 'veuf',
        childCount: 0,
        age: 70,
        employmentStatus: 'retraite',
        boxL: true,
      },
      '100',
    )
    expect(veufCaseL.microDelta).toBeCloseTo(0, 6)
    expect(veufCaseL.cautionNotes.some((n) => n.includes('case L'))).toBe(true)
  })

  it('applique l’éligibilité de statut pour un retraité (Invariant 6)', () => {
    const profilRetraite = {
      taxableNetIncome: 28_000,
      familyStatus: 'veuf' as const,
      childCount: 0,
      age: 69,
      employmentStatus: 'retraite' as const,
    }
    for (const c of CANDIDATES) {
      const impact = evaluateProgramHouseholdImpact(c, profilRetraite, 'median')
      expect(impact.unemploymentDelta).toBe(0)
      expect(impact.minWageDelta).toBe(0)
      if (c.id === 'polony' || c.id === 'glucksmann') {
        expect(impact.microDelta).toBe(0)
      }
    }
  })

  it('marque Polony périmètre partiel avec borne basse prudente élargie', () => {
    const polony = CANDIDATES.find((c) => c.id === 'polony')!
    const impact = evaluateProgramHouseholdImpact(
      polony,
      {
        taxableNetIncome: 30_000,
        familyStatus: 'celibataire',
        childCount: 0,
        age: 35,
        employmentStatus: 'salarie_prive',
      },
      '100',
    )
    expect(impact.partialScope).toBe(true)
    expect(impact.polonyLowPrudenceMargin).toBeGreaterThan(0)
    expect(impact.deltaTotal - impact.lowerBound).toBeGreaterThan(impact.upperBound - impact.deltaTotal)
  })

  it('produit des résultats finis sur les horizons 2028, 2032 et 2035 (Invariant 10)', () => {
    const gluck = CANDIDATES.find((c) => c.id === 'glucksmann')!
    const profil = {
      taxableNetIncome: 32_000,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 35,
      employmentStatus: 'salarie_prive' as const,
    }
    for (const horizon of AVAILABLE_HORIZONS) {
      const res = evaluateProgramHouseholdImpact(gluck, profil, 'median', { horizon })
      expect(res.horizon).toBe(horizon)
      expect(Number.isFinite(res.householdScore)).toBe(true)
      expect(Number.isFinite(res.deltaTotal)).toBe(true)
    }
  })

  it('plafonne gluck-csg à 150 €/mois/adulte (1 800 €/an) dans tous les scénarios (Major 1)', () => {
    const gluck = CANDIDATES.find((c) => c.id === 'glucksmann')!
    const profil = {
      taxableNetIncome: 28_000,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 38,
      employmentStatus: 'salarie_prive' as const,
    }
    for (const scenario of ['median', 'rupture', '100'] as const) {
      const res = evaluateProgramHouseholdImpact(gluck, profil, scenario, { horizon: 2032 })
      const ligneCsg = res.microDetails.find((d) => d.measureId === 'gluck-csg')
      expect(ligneCsg).toBeDefined()
      expect(ligneCsg!.annualAmount).toBeLessThanOrEqual(1_800 + 1e-6)
    }
  })

  it('réintègre la part résiduelle de lfi-transf-an1 hors étudiants sans double compte (Major 2)', () => {
    const mel = CANDIDATES.find((c) => c.id === 'melenchon')!
    const melSansTransf = {
      ...mel,
      measures: mel.measures.filter((m) => m.id !== 'lfi-transf-an1'),
    }

    // Parent isolé modeste en HLM : bénéficie de la part résiduelle en Couche 2B
    const parentModeste = {
      taxableNetIncome: 18_000,
      familyStatus: 'parent_isole' as const,
      childCount: 1,
      age: 32,
      employmentStatus: 'salarie_prive' as const,
      housing: 'locataire_hlm' as const,
    }
    const avecTransf = evaluateProgramHouseholdImpact(mel, parentModeste, 'median', { horizon: 2032 })
    const sansTransf = evaluateProgramHouseholdImpact(melSansTransf, parentModeste, 'median', {
      horizon: 2032,
    })
    expect(avecTransf.residualDelta).toBeGreaterThan(sansTransf.residualDelta)

    // Étudiant 18–25 ans : garantie d'autonomie en Couche 2A uniquement (aucun ajout résiduel)
    const etudiant = {
      taxableNetIncome: 4_000,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 21,
      employmentStatus: 'etudiant_jeune' as const,
      housing: 'locataire_prive' as const,
    }
    const etuAvec = evaluateProgramHouseholdImpact(mel, etudiant, 'median', { horizon: 2032 })
    const etuSans = evaluateProgramHouseholdImpact(melSansTransf, etudiant, 'median', { horizon: 2032 })
    expect(etuAvec.microDelta).toBeGreaterThan(0)
    expect(etuAvec.residualDelta).toBeCloseTo(etuSans.residualDelta, 6)
  })

  it('borne scoreFoyer dans [0, 100] via 50 + 50 × tanh(Δ% / 10) y compris sur les profils extrêmes', () => {
    expect(convertDeltaPctToHouseholdScore(0)).toBeCloseTo(50, 10)
    for (const x of [1, 2, 5, 10, 20, 109, 1000]) {
      expect(convertDeltaPctToHouseholdScore(x) + convertDeltaPctToHouseholdScore(-x)).toBeCloseTo(
        100,
        10,
      )
    }
    const echantillon = [-1000, -35, -10, 0, 5, 10, 20, 109, 1000]
    for (let i = 1; i < echantillon.length; i++) {
      expect(convertDeltaPctToHouseholdScore(echantillon[i])).toBeGreaterThanOrEqual(
        convertDeltaPctToHouseholdScore(echantillon[i - 1]),
      )
    }
    expect(convertDeltaPctToHouseholdScore(-1000)).toBeGreaterThanOrEqual(0)
    expect(convertDeltaPctToHouseholdScore(1000)).toBeLessThanOrEqual(100)

    const profilsExtremes = [
      {
        taxableNetIncome: 0,
        familyStatus: 'celibataire' as const,
        childCount: 0,
        age: 21,
        employmentStatus: 'etudiant_jeune' as const,
        housing: 'locataire_prive' as const,
      },
      {
        taxableNetIncome: 20_000,
        familyStatus: 'couple' as const,
        childCount: 6,
        age: 40,
        employmentStatus: 'salarie_prive' as const,
        housing: 'locataire_hlm' as const,
      },
      {
        taxableNetIncome: 1_000_000,
        familyStatus: 'celibataire' as const,
        childCount: 0,
        age: 50,
        employmentStatus: 'salarie_prive' as const,
        housing: 'proprietaire' as const,
        wealthExposure: 'patrimoine_sup_100m' as const,
      },
    ]

    for (const profil of profilsExtremes) {
      for (const c of CANDIDATES) {
        const res = evaluateProgramHouseholdImpact(c, profil, 'median', { horizon: 2032 })
        expect(res.householdScore).toBeGreaterThanOrEqual(0)
        expect(res.householdScore).toBeLessThanOrEqual(100)
      }
    }
  })
})
