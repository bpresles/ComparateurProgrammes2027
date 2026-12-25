import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { GRAINE_TIRAGE_DEFAUT } from '../data/choixSociete'
import { PROFILS_TYPES } from '../data/fiscaliteReference'
import { genererTirageChoixSociete } from './choixSociete'
import {
  ajusterEnfantsProfil,
  ajusterRevenuProfil,
  basculerPassageRetraite,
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

    const tirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    const propGluck = tirage.propositions.find((p) => p.candidatId === 'glucksmann')!
    const avecC = calculerMonCandidat({
      profil: profilRef,
      priorites: profilRef.priorites,
      scenario: 'median',
      gamma: 0.25,
      propositionsSociete: tirage.propositions,
      reponsesSociete: { [propGluck.id]: 'totalement_d_accord' },
    })
    expect(avecC.pilierCActif).toBe(true)
    expect(avecC.gamma).toBe(0.25)
    expect(avecC.nbReponsesSociete).toBe(1)
    const ligneGluck = avecC.classement.find((l) => l.candidatId === 'glucksmann')!
    expect(ligneGluck.scoreSociete).toBeCloseTo(200 / 3, 6)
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

  it('ajuste le nombre d’enfants de façon réversible et bornée (ajusterEnfantsProfil)', () => {
    const celib = {
      revenuNetImposable: 30_000,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 34,
      caseL: true,
    }
    const avec1 = ajusterEnfantsProfil(celib, 1)
    expect(avec1.nbEnfants).toBe(1)
    expect(avec1.situationFamiliale).toBe('parent_isole')
    expect(avec1.aEnfantMoins3Ans).toBe(true)
    expect(avec1.caseL).toBe(false)

    const retour0 = ajusterEnfantsProfil(avec1, -1)
    expect(retour0.nbEnfants).toBe(0)
    expect(retour0.situationFamiliale).toBe('celibataire')
    expect(retour0.aEnfantMoins3Ans).toBe(false)

    const maxEnfants = ajusterEnfantsProfil({ ...celib, situationFamiliale: 'couple', nbEnfants: 8 }, 1)
    expect(maxEnfants.nbEnfants).toBe(8)
    const borneNb14 = ajusterEnfantsProfil(
      { ...celib, situationFamiliale: 'couple', nbEnfants: 2, nbEnfants14Plus: 2 },
      -1,
    )
    expect(borneNb14.nbEnfants).toBe(1)
    expect(borneNb14.nbEnfants14Plus).toBe(1)
  })

  it('ajuste le revenu de ±20 % arrondi à 500 € et borné [0, 1 000 000] (ajusterRevenuProfil)', () => {
    const base = {
      revenuNetImposable: 0,
      situationFamiliale: 'celibataire' as const,
      nbEnfants: 0,
      age: 30,
    }
    const hausseDepuisZero = ajusterRevenuProfil(base, 'hausse')
    expect(hausseDepuisZero.revenuNetImposable).toBe(17_500)

    const hausse = ajusterRevenuProfil({ ...base, revenuNetImposable: 42_000 }, 'hausse')
    expect(hausse.revenuNetImposable).toBe(50_500)

    const baisse = ajusterRevenuProfil({ ...base, revenuNetImposable: 50_500 }, 'baisse')
    expect(baisse.revenuNetImposable).toBe(40_500)

    const plafond = ajusterRevenuProfil({ ...base, revenuNetImposable: 950_000 }, 'hausse')
    expect(plafond.revenuNetImposable).toBe(1_000_000)

    const plancher = ajusterRevenuProfil(base, 'baisse')
    expect(plancher.revenuNetImposable).toBe(0)
  })

  it('bascule et restaure proprement le passage à la retraite (basculerPassageRetraite)', () => {
    const actif = {
      revenuNetImposable: 40_000,
      situationFamiliale: 'couple' as const,
      nbEnfants: 1,
      age: 57,
      statutPro: 'salarie_prive' as const,
    }

    const active = basculerPassageRetraite(actif, null)
    expect(active.snapshot).not.toBeNull()
    expect(active.profil.statutPro).toBe('retraite')
    expect(active.profil.age).toBe(65)
    expect(active.profil.revenuNetImposable).toBe(28_800)

    // Modification du nombre d'enfants pendant la simulation de retraite préservée au retour
    const avecEnfantEnPlus = ajusterEnfantsProfil(active.profil, 1)
    const desactive = basculerPassageRetraite(avecEnfantEnPlus, active.snapshot)
    expect(desactive.snapshot).toBeNull()
    expect(desactive.profil.statutPro).toBe('salarie_prive')
    expect(desactive.profil.age).toBe(57)
    expect(desactive.profil.revenuNetImposable).toBe(40_000)
    expect(desactive.profil.nbEnfants).toBe(2)

    // Déjà retraité : aucun changement ni snapshot
    const dejaRetraite = basculerPassageRetraite(
      { ...actif, age: 69, statutPro: 'retraite' },
      null,
    )
    expect(dejaRetraite.snapshot).toBeNull()
    expect(dejaRetraite.profil.age).toBe(69)
  })
})
