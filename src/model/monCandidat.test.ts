import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { PROFILS_TYPES } from '../data/fiscaliteReference'
import {
  calculerComparaisonCachee,
  calculerMonCandidat,
  construireOrdrePriorites,
  estPrioritesCompletes,
  NB_PRIORITES,
  ORDRE_PRIORITES_DEFAUT,
  POIDS_PRIORITES,
  reordonnerPriorites,
  simulerVariantesVie,
} from './monCandidat'

describe('monCandidat', () => {
  const profilRef = PROFILS_TYPES[2] // Famille classe moyenne

  it('respecte la monotonie de alpha (alpha = 0 => priorités, alpha = 1 => foyer) (Invariant 4)', () => {
    const resZero = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      alpha: 0,
    })
    for (let i = 1; i < resZero.classement.length; i++) {
      expect(resZero.classement[i - 1].scorePriorites).toBeGreaterThanOrEqual(
        resZero.classement[i].scorePriorites - 1e-6,
      )
    }

    const resUn = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      alpha: 1,
    })
    for (let i = 1; i < resUn.classement.length; i++) {
      expect(resUn.classement[i - 1].scoreFoyer).toBeGreaterThanOrEqual(
        resUn.classement[i].scoreFoyer - 1e-6,
      )
    }
  })

  it('est déterministe et met les programmes identiques ex aequo (Invariant 7)', () => {
    const gluck = CANDIDATS.find((c) => c.id === 'glucksmann')!
    const clone = { ...gluck, nomFamille: 'Glucksmann Clone' }
    const res = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      programmes: [gluck, clone],
    })
    expect(res.classement[0].rang).toBe(1)
    expect(res.classement[1].rang).toBe(1)
    expect(res.classement[0].scoreGlobal).toBeCloseTo(res.classement[1].scoreGlobal, 6)
  })

  it('verrouille le scénario à 100 % en mode forme (Invariant 8)', () => {
    const res = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      modeEvaluation: 'forme',
    })
    expect(res.scenario).toBe('100')
    expect(res.modeEvaluation).toBe('forme')
  })

  it('garde gamma = 0 quand aucune réponse au Pilier C (Invariant 9)', () => {
    const sansC = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      gamma: 0.25,
      reponsesSociete: {},
    })
    expect(sansC.pilierCActif).toBe(false)
    expect(sansC.gamma).toBe(0)

    const avecC = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      gamma: 0.25,
      reponsesSociete: { 'aff-retraite-depart': 'totalement_d_accord' },
    })
    expect(avecC.pilierCActif).toBe(true)
    expect(avecC.gamma).toBe(0.25)
  })

  it('permet de masquer les programmes à périmètre partiel sur option', () => {
    const res = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      masquerPerimetrePartiel: true,
    })
    expect(res.classement.length).toBe(6)
    expect(res.classement.some((l) => l.candidatId === 'polony')).toBe(false)
  })

  it('ne mute jamais le profil source dans simulerVariantesVie (Invariant 11)', () => {
    const source = {
      revenuNetImposable: 42_000,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 34,
      statutPro: 'salarie_prive' as const,
    }
    const copieAvant = JSON.stringify(source)
    const variantes = simulerVariantesVie(source)
    expect(JSON.stringify(source)).toBe(copieAvant)
    expect(variantes.length).toBe(3)
    expect(variantes[0].profil.nbEnfants).toBe(1)
    expect(variantes[0].profil.situationFamiliale).toBe('parent_isole')
    expect(variantes[1].profil.revenuNetImposable).toBe(50_500)
    expect(variantes[2].profil.statutPro).toBe('retraite')
    expect(variantes[2].profil.age).toBe(65)
  })

  it('met en cache calculerComparaisonCachee par scénario avec référence stable (Major 3)', () => {
    const m1 = calculerComparaisonCachee('median')
    const m2 = calculerComparaisonCachee('median')
    const r1 = calculerComparaisonCachee('rupture')
    expect(m1).toBe(m2)
    expect(m1).not.toBe(r1)
  })

  it('applique la pondération Borda linéaire inversée sur les 18 domaines', () => {
    expect(NB_PRIORITES).toBe(18)
    expect(POIDS_PRIORITES.length).toBe(18)
    expect(POIDS_PRIORITES[0]).toBeCloseTo(18 / 171, 10)
    expect(POIDS_PRIORITES[17]).toBeCloseTo(1 / 171, 10)
    const somme = POIDS_PRIORITES.reduce((s, w) => s + w, 0)
    expect(somme).toBeCloseTo(1, 10)
    for (let i = 1; i < POIDS_PRIORITES.length; i++) {
      expect(POIDS_PRIORITES[i - 1]).toBeGreaterThan(POIDS_PRIORITES[i])
    }

    expect(estPrioritesCompletes(ORDRE_PRIORITES_DEFAUT)).toBe(true)
    expect(estPrioritesCompletes(ORDRE_PRIORITES_DEFAUT.slice(0, 5))).toBe(false)
    const avecDoublon = [...ORDRE_PRIORITES_DEFAUT]
    avecDoublon[17] = avecDoublon[0]
    expect(estPrioritesCompletes(avecDoublon)).toBe(false)

    const custom = construireOrdrePriorites(['sante', 'ecologie', 'sante'])
    expect(custom.length).toBe(18)
    expect(custom[0]).toBe('sante')
    expect(custom[1]).toBe('ecologie')
    expect(estPrioritesCompletes(custom)).toBe(true)

    const dep = reordonnerPriorites(ORDRE_PRIORITES_DEFAUT, 5, 0)
    expect(dep[0]).toBe(ORDRE_PRIORITES_DEFAUT[5])
    expect(dep[1]).toBe(ORDRE_PRIORITES_DEFAUT[0])
    expect(dep.length).toBe(18)
  })

  it('calcule exactement la somme pondérée sur les 18 domaines quand alpha = 0', () => {
    const res = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      alpha: 0,
    })
    for (const ligne of res.classement) {
      expect(ligne.detailsPriorites.length).toBe(18)
      const sommeAttendue = ligne.detailsPriorites.reduce((s, d) => s + d.poids * d.score, 0)
      expect(ligne.scorePriorites).toBeCloseTo(sommeAttendue, 8)
      expect(ligne.scoreGlobal).toBeCloseTo(sommeAttendue, 8)
    }
  })
})
