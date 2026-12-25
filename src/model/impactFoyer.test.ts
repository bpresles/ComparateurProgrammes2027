import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { regleDistributionMesure } from './distribution'
import {
  convertirDeltaPctEnScoreFoyer,
  evaluerImpactFoyerProgramme,
  HORIZONS_DISPONIBLES,
  MESURES_MICRO_IDS,
} from './impactFoyer'
import type { EntreeSimulationProgramme } from './moteur'

describe('impactFoyer', () => {
  it('garantit la partition disjointe M_micro et aucune transmissionPrixConso != 0 (Invariant 1)', () => {
    const trouvees = new Set<string>()
    for (const c of CANDIDATS) {
      for (const m of c.mesures) {
        if (MESURES_MICRO_IDS.has(m.id)) {
          trouvees.add(m.id)
          const regle = regleDistributionMesure(m)
          expect(regle.transmissionPrixConso).toBe(0)
        }
      }
    }
    expect(trouvees.size).toBe(MESURES_MICRO_IDS.size)
  })

  it('retourne un impact strictement nul et S_foyer = 50 pour un programme vide (Invariant 2)', () => {
    const vide: EntreeSimulationProgramme = {
      id: 'vide',
      nom: 'Sans réforme',
      mesures: [],
      leviers: {},
    }
    const impact = evaluerImpactFoyerProgramme(
      vide,
      { revenuNetImposable: 45_000, situationFamiliale: 'couple', nbEnfants: 2, age: 40 },
      'median',
    )
    expect(impact.deltaTotal).toBeCloseTo(0, 6)
    expect(impact.scoreFoyer).toBeCloseTo(50, 6)
  })

  it('vérifie la cohérence fiscale Le Pen < 30 ans, 2e enfant et veuf case L (Invariant 5)', () => {
    const lepen = CANDIDATS.find((c) => c.id === 'lepen')!

    // < 30 ans : exonération IR complète
    const jeune = evaluerImpactFoyerProgramme(
      lepen,
      { revenuNetImposable: 35_000, situationFamiliale: 'celibataire', nbEnfants: 0, age: 27 },
      '100',
    )
    expect(jeune.detailsMicro.some((d) => d.libelle.includes('moins de 30 ans'))).toBe(true)
    expect(jeune.deltaMicro).toBeGreaterThan(0)

    // 2 enfants > 1 enfant (part pleine dès le 2e enfant)
    const unEnfant = evaluerImpactFoyerProgramme(
      lepen,
      { revenuNetImposable: 80_000, situationFamiliale: 'couple', nbEnfants: 1, age: 42 },
      '100',
    )
    const deuxEnfants = evaluerImpactFoyerProgramme(
      lepen,
      { revenuNetImposable: 80_000, situationFamiliale: 'couple', nbEnfants: 2, age: 42 },
      '100',
    )
    expect(deuxEnfants.deltaMicro).toBeGreaterThan(unEnfant.deltaMicro)

    // Veuf avec case L : pas de seconde demi-part + note de prudence
    const veufCaseL = evaluerImpactFoyerProgramme(
      lepen,
      {
        revenuNetImposable: 45_000,
        situationFamiliale: 'veuf',
        nbEnfants: 0,
        age: 70,
        statutPro: 'retraite',
        caseL: true,
      },
      '100',
    )
    expect(veufCaseL.deltaMicro).toBeCloseTo(0, 6)
    expect(veufCaseL.notesPrudence.some((n) => n.includes('case L'))).toBe(true)
  })

  it('applique l’éligibilité de statut pour un retraité (Invariant 6)', () => {
    const profilRetraite = {
      revenuNetImposable: 28_000,
      situationFamiliale: 'veuf' as const,
      nbEnfants: 0,
      age: 69,
      statutPro: 'retraite' as const,
    }
    for (const c of CANDIDATS) {
      const impact = evaluerImpactFoyerProgramme(c, profilRetraite, 'median')
      expect(impact.deltaChomage).toBe(0)
      expect(impact.deltaSmic).toBe(0)
      if (c.id === 'polony' || c.id === 'glucksmann') {
        expect(impact.deltaMicro).toBe(0)
      }
    }
  })

  it('marque Polony périmètre partiel avec borne basse prudente élargie', () => {
    const polony = CANDIDATS.find((c) => c.id === 'polony')!
    const impact = evaluerImpactFoyerProgramme(
      polony,
      {
        revenuNetImposable: 30_000,
        situationFamiliale: 'celibataire',
        nbEnfants: 0,
        age: 35,
        statutPro: 'salarie_prive',
      },
      '100',
    )
    expect(impact.perimetrePartiel).toBe(true)
    expect(impact.margePrudenceBassePolony).toBeGreaterThan(0)
    expect(impact.deltaTotal - impact.borneBasse).toBeGreaterThan(impact.borneHaute - impact.deltaTotal)
  })

  it('produit des résultats finis sur les horizons 2028, 2032 et 2035 (Invariant 10)', () => {
    const gluck = CANDIDATS.find((c) => c.id === 'glucksmann')!
    const profil = {
      revenuNetImposable: 32_000,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 35,
      statutPro: 'salarie_prive' as const,
    }
    for (const horizon of HORIZONS_DISPONIBLES) {
      const res = evaluerImpactFoyerProgramme(gluck, profil, 'median', { horizon })
      expect(res.horizon).toBe(horizon)
      expect(Number.isFinite(res.scoreFoyer)).toBe(true)
      expect(Number.isFinite(res.deltaTotal)).toBe(true)
    }
  })

  it('plafonne gluck-csg à 150 €/mois/adulte (1 800 €/an) dans tous les scénarios (Major 1)', () => {
    const gluck = CANDIDATS.find((c) => c.id === 'glucksmann')!
    const profil = {
      revenuNetImposable: 28_000,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 38,
      statutPro: 'salarie_prive' as const,
    }
    for (const scenario of ['median', 'rupture', '100'] as const) {
      const res = evaluerImpactFoyerProgramme(gluck, profil, scenario, { horizon: 2032 })
      const ligneCsg = res.detailsMicro.find((d) => d.mesureId === 'gluck-csg')
      expect(ligneCsg).toBeDefined()
      expect(ligneCsg!.montantAnnuel).toBeLessThanOrEqual(1_800 + 1e-6)
    }
  })

  it('réintègre la part résiduelle de lfi-transf-an1 hors étudiants sans double compte (Major 2)', () => {
    const mel = CANDIDATS.find((c) => c.id === 'melenchon')!
    const melSansTransf = {
      ...mel,
      mesures: mel.mesures.filter((m) => m.id !== 'lfi-transf-an1'),
    }

    // Parent isolé modeste en HLM : bénéficie de la part résiduelle en Couche 2B
    const parentModeste = {
      revenuNetImposable: 18_000,
      situationFamiliale: 'parent_isole' as const,
      nbEnfants: 1,
      age: 32,
      statutPro: 'salarie_prive' as const,
      logement: 'locataire_hlm' as const,
    }
    const avecTransf = evaluerImpactFoyerProgramme(mel, parentModeste, 'median', { horizon: 2032 })
    const sansTransf = evaluerImpactFoyerProgramme(melSansTransf, parentModeste, 'median', {
      horizon: 2032,
    })
    expect(avecTransf.deltaResiduel).toBeGreaterThan(sansTransf.deltaResiduel)

    // Étudiant 18–25 ans : garantie d'autonomie en Couche 2A uniquement (aucun ajout résiduel)
    const etudiant = {
      revenuNetImposable: 4_000,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 21,
      statutPro: 'etudiant_jeune' as const,
      logement: 'locataire_prive' as const,
    }
    const etuAvec = evaluerImpactFoyerProgramme(mel, etudiant, 'median', { horizon: 2032 })
    const etuSans = evaluerImpactFoyerProgramme(melSansTransf, etudiant, 'median', { horizon: 2032 })
    expect(etuAvec.deltaMicro).toBeGreaterThan(0)
    expect(etuAvec.deltaResiduel).toBeCloseTo(etuSans.deltaResiduel, 6)
  })

  it('borne scoreFoyer dans [0, 100] via 50 + 50 × tanh(Δ% / 10) y compris sur les profils extrêmes', () => {
    expect(convertirDeltaPctEnScoreFoyer(0)).toBeCloseTo(50, 10)
    for (const x of [1, 2, 5, 10, 20, 109, 1000]) {
      expect(convertirDeltaPctEnScoreFoyer(x) + convertirDeltaPctEnScoreFoyer(-x)).toBeCloseTo(
        100,
        10,
      )
    }
    const echantillon = [-1000, -35, -10, 0, 5, 10, 20, 109, 1000]
    for (let i = 1; i < echantillon.length; i++) {
      expect(convertirDeltaPctEnScoreFoyer(echantillon[i])).toBeGreaterThanOrEqual(
        convertirDeltaPctEnScoreFoyer(echantillon[i - 1]),
      )
    }
    expect(convertirDeltaPctEnScoreFoyer(-1000)).toBeGreaterThanOrEqual(0)
    expect(convertirDeltaPctEnScoreFoyer(1000)).toBeLessThanOrEqual(100)

    const profilsExtremes = [
      {
        revenuNetImposable: 0,
        situationFamiliale: 'celibataire' as const,
        nbEnfants: 0,
        age: 21,
        statutPro: 'etudiant_jeune' as const,
        logement: 'locataire_prive' as const,
      },
      {
        revenuNetImposable: 20_000,
        situationFamiliale: 'couple' as const,
        nbEnfants: 6,
        age: 40,
        statutPro: 'salarie_prive' as const,
        logement: 'locataire_hlm' as const,
      },
      {
        revenuNetImposable: 1_000_000,
        situationFamiliale: 'celibataire' as const,
        nbEnfants: 0,
        age: 50,
        statutPro: 'salarie_prive' as const,
        logement: 'proprietaire' as const,
        expositionPatrimoine: 'patrimoine_sup_100m' as const,
      },
    ]

    for (const profil of profilsExtremes) {
      for (const c of CANDIDATS) {
        const res = evaluerImpactFoyerProgramme(c, profil, 'median', { horizon: 2032 })
        expect(res.scoreFoyer).toBeGreaterThanOrEqual(0)
        expect(res.scoreFoyer).toBeLessThanOrEqual(100)
      }
    }
  })
})
