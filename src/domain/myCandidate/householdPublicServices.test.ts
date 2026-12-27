import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import type { HouseholdProfile } from './householdTax'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison: computeComparison } = _t
const { evaluateCandidatePublicServiceImpacts: evaluateCandidatePublicServiceImpacts } = _t.householdPublicServices

describe('servicesPublicsFoyer', () => {
  const comparaison = computeComparison('median')

  it('classe Santé #1 (tres-forte, 100) et Emploi faible pour un senior de 75 ans+', () => {
    const senior: HouseholdProfile = {
      taxableNetIncome: 24_000,
      familyStatus: 'veuf',
      childCount: 0,
      age: 78,
      employmentStatus: 'retraite',
      housing: 'proprietaire',
    }
    const poles = evaluateCandidatePublicServiceImpacts(senior, 'glucksmann', comparaison)
    expect(poles.length).toBe(7)
    expect(poles[0].id).toBe('sante_soins')
    expect(poles[0].exposure).toBe('tres-forte')
    expect(poles[0].profileWeight).toBe(100)
    expect(poles[0].keyMeasures.length).toBeGreaterThanOrEqual(2)
    expect(poles[0].keyMeasures.length).toBeLessThanOrEqual(3)

    const emploi = poles.find((p) => p.id === 'emploi_formation')!
    expect(emploi.exposure).toBe('faible')
    expect(emploi.profileWeight).toBe(10)

    const sec = poles.find((p) => p.id === 'securite_justice')!
    expect(sec.exposure).toBe('elevee')
  })

  it('met Petite enfance (95) et École (88) en tête pour une famille avec enfant de moins de 3 ans', () => {
    const famille: HouseholdProfile = {
      taxableNetIncome: 48_000,
      familyStatus: 'couple',
      childCount: 2,
      hasChildUnder3: true,
      age: 35,
      employmentStatus: 'salarie_prive',
      housing: 'locataire_prive',
    }
    const poles = evaluateCandidatePublicServiceImpacts(famille, 'melenchon', comparaison)
    expect(poles[0].id).toBe('petite_enfance')
    expect(poles[0].exposure).toBe('tres-forte')
    expect(poles[0].profileWeight).toBe(95)

    const ecole = poles.find((p) => p.id === 'education_ecole')!
    expect(ecole.exposure).toBe('forte')
    expect(ecole.profileWeight).toBe(88)
  })

  it('met Emploi & formation (96, tres-forte) en tête pour un demandeur d’emploi', () => {
    const chomeur: HouseholdProfile = {
      taxableNetIncome: 14_000,
      familyStatus: 'celibataire',
      childCount: 0,
      age: 33,
      employmentStatus: 'sans_emploi',
      housing: 'locataire_prive',
    }
    const poles = evaluateCandidatePublicServiceImpacts(chomeur, 'philippe', comparaison)
    expect(poles[0].id).toBe('emploi_formation')
    expect(poles[0].exposure).toBe('tres-forte')
    expect(poles[0].profileWeight).toBe(96)
  })

  it('met Logement (85, forte) devant les pôles généraux pour un locataire HLM', () => {
    const locataireHlm: HouseholdProfile = {
      taxableNetIncome: 21_000,
      familyStatus: 'celibataire',
      childCount: 0,
      age: 42,
      employmentStatus: 'salarie_prive',
      housing: 'locataire_hlm',
    }
    const poles = evaluateCandidatePublicServiceImpacts(locataireHlm, 'lepen', comparaison)
    expect(poles[0].id).toBe('logement_public')
    expect(poles[0].exposure).toBe('forte')
    expect(poles[0].profileWeight).toBe(85)
    expect(poles[0].keyMeasures.some((m) => m.axisId === 'log-4')).toBe(true)
  })

  it('produit 7 pôles valides et cohérents pour les 7 candidats', () => {
    const profil: HouseholdProfile = {
      taxableNetIncome: 36_000,
      familyStatus: 'couple',
      childCount: 1,
      age: 40,
      highEnergySpending: true,
    }
    for (const c of CANDIDATES) {
      const poles = evaluateCandidatePublicServiceImpacts(profil, c.id, comparaison)
      expect(poles.length).toBe(7)
      for (let i = 1; i < poles.length; i++) {
        expect(poles[i - 1].profileWeight).toBeGreaterThanOrEqual(poles[i].profileWeight)
      }
      for (const p of poles) {
        expect(Number.isFinite(p.substanceScore)).toBe(true)
        expect(p.substanceScore).toBeGreaterThanOrEqual(0)
        expect(p.substanceScore).toBeLessThanOrEqual(100)
        expect(['favorable', 'intermediaire', 'vigilance']).toContain(p.trend)
        expect(p.keyMeasures.length).toBeGreaterThan(0)
        expect(p.keyMeasures.length).toBeLessThanOrEqual(3)
      }
    }
  })
})
