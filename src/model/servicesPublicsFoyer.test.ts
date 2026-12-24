import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { calculerComparaison } from './comparateur'
import type { ProfilFoyer } from './fiscaliteFoyer'
import { evaluerImpactsServicesPublicsCandidat } from './servicesPublicsFoyer'

describe('servicesPublicsFoyer', () => {
  const comparaison = calculerComparaison('median')

  it('classe Santé #1 (tres-forte, 100) et Emploi faible pour un senior de 75 ans+', () => {
    const senior: ProfilFoyer = {
      revenuNetImposable: 24_000,
      situationFamiliale: 'veuf',
      nbEnfants: 0,
      age: 78,
      statutPro: 'retraite',
      logement: 'proprietaire',
    }
    const poles = evaluerImpactsServicesPublicsCandidat(senior, 'glucksmann', comparaison)
    expect(poles.length).toBe(7)
    expect(poles[0].id).toBe('sante_soins')
    expect(poles[0].exposition).toBe('tres-forte')
    expect(poles[0].poidsProfil).toBe(100)
    expect(poles[0].mesuresCles.length).toBeGreaterThanOrEqual(2)
    expect(poles[0].mesuresCles.length).toBeLessThanOrEqual(3)

    const emploi = poles.find((p) => p.id === 'emploi_formation')!
    expect(emploi.exposition).toBe('faible')
    expect(emploi.poidsProfil).toBe(10)

    const sec = poles.find((p) => p.id === 'securite_justice')!
    expect(sec.exposition).toBe('elevee')
  })

  it('met Petite enfance (95) et École (88) en tête pour une famille avec enfant de moins de 3 ans', () => {
    const famille: ProfilFoyer = {
      revenuNetImposable: 48_000,
      situationFamiliale: 'couple',
      nbEnfants: 2,
      aEnfantMoins3Ans: true,
      age: 35,
      statutPro: 'salarie_prive',
      logement: 'locataire_prive',
    }
    const poles = evaluerImpactsServicesPublicsCandidat(famille, 'melenchon', comparaison)
    expect(poles[0].id).toBe('petite_enfance')
    expect(poles[0].exposition).toBe('tres-forte')
    expect(poles[0].poidsProfil).toBe(95)

    const ecole = poles.find((p) => p.id === 'education_ecole')!
    expect(ecole.exposition).toBe('forte')
    expect(ecole.poidsProfil).toBe(88)
  })

  it('met Emploi & formation (96, tres-forte) en tête pour un demandeur d’emploi', () => {
    const chomeur: ProfilFoyer = {
      revenuNetImposable: 14_000,
      situationFamiliale: 'celibataire',
      nbEnfants: 0,
      age: 33,
      statutPro: 'sans_emploi',
      logement: 'locataire_prive',
    }
    const poles = evaluerImpactsServicesPublicsCandidat(chomeur, 'philippe', comparaison)
    expect(poles[0].id).toBe('emploi_formation')
    expect(poles[0].exposition).toBe('tres-forte')
    expect(poles[0].poidsProfil).toBe(96)
  })

  it('met Logement (85, forte) devant les pôles généraux pour un locataire HLM', () => {
    const locataireHlm: ProfilFoyer = {
      revenuNetImposable: 21_000,
      situationFamiliale: 'celibataire',
      nbEnfants: 0,
      age: 42,
      statutPro: 'salarie_prive',
      logement: 'locataire_hlm',
    }
    const poles = evaluerImpactsServicesPublicsCandidat(locataireHlm, 'lepen', comparaison)
    expect(poles[0].id).toBe('logement_public')
    expect(poles[0].exposition).toBe('forte')
    expect(poles[0].poidsProfil).toBe(85)
    expect(poles[0].mesuresCles.some((m) => m.axeId === 'log-4')).toBe(true)
  })

  it('produit 7 pôles valides et cohérents pour les 7 candidats', () => {
    const profil: ProfilFoyer = {
      revenuNetImposable: 36_000,
      situationFamiliale: 'couple',
      nbEnfants: 1,
      age: 40,
      forteDepenseEnergie: true,
    }
    for (const c of CANDIDATS) {
      const poles = evaluerImpactsServicesPublicsCandidat(profil, c.id, comparaison)
      expect(poles.length).toBe(7)
      for (let i = 1; i < poles.length; i++) {
        expect(poles[i - 1].poidsProfil).toBeGreaterThanOrEqual(poles[i].poidsProfil)
      }
      for (const p of poles) {
        expect(Number.isFinite(p.scoreFond)).toBe(true)
        expect(p.scoreFond).toBeGreaterThanOrEqual(0)
        expect(p.scoreFond).toBeLessThanOrEqual(100)
        expect(['favorable', 'intermediaire', 'vigilance']).toContain(p.tendance)
        expect(p.mesuresCles.length).toBeGreaterThan(0)
        expect(p.mesuresCles.length).toBeLessThanOrEqual(3)
      }
    }
  })
})
