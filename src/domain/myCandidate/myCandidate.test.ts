import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { DEFAULT_DRAW_SEED } from '../../adapters/secondary/static/data/societyChoices'
import { SAMPLE_PROFILES } from '../../adapters/secondary/static/data/referenceTaxation'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { generateSocietyDraw } = _t.societyChoices
const calculerComparaisonCachee = _t.computeComparison
const {
  adjustProfileChildren,
  adjustProfileIncome,
  toggleRetirementTransition,
  computeMyCandidate,
  buildPriorityOrder,
  arePrioritiesComplete,
  NB_PRIORITES,
  DEFAULT_PRIORITY_ORDER,
  POIDS_PRIORITES,
  reorderPriorities,
  simulateLifeVariants,
} = _t.myCandidate

describe('monCandidat', () => {
  const profilRef = SAMPLE_PROFILES[2]! // Famille classe moyenne

  it('respecte la monotonie de alpha (alpha = 0 => priorités, alpha = 1 => foyer) (Invariant 4)', () => {
    const resZero = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      alpha: 0,
    })
    for (let i = 1; i < resZero.ranking.length; i++) {
      expect(resZero.ranking[i - 1]!.priorityScore).toBeGreaterThanOrEqual(
        resZero.ranking[i]!.priorityScore - 1e-6,
      )
    }

    const resUn = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      alpha: 1,
    })
    for (let i = 1; i < resUn.ranking.length; i++) {
      expect(resUn.ranking[i - 1]!.householdScore).toBeGreaterThanOrEqual(
        resUn.ranking[i]!.householdScore - 1e-6,
      )
    }
  })

  it('est déterministe et met les programmes identiques ex aequo (Invariant 7)', () => {
    const gluck = CANDIDATES.find((c) => c.id === 'glucksmann')!
    const clone = { ...gluck, lastName: 'Glucksmann Clone' }
    const res = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      programs: [gluck, clone],
    })
    expect(res.ranking[0]!.rank).toBe(1)
    expect(res.ranking[1]!.rank).toBe(1)
    expect(res.ranking[0]!.scoreGlobal).toBeCloseTo(res.ranking[1]!.scoreGlobal, 6)
  })

  it('verrouille le scénario à Médian (traités constants) en mode forme et évalue le Pilier B sur Rupture en mode fond (Invariant 8)', () => {
    const resForme = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'rupture',
      evaluationMode: 'forme',
    })
    expect(resForme.scenario).toBe('median')
    expect(resForme.evaluationMode).toBe('forme')

    // En mode fond, changer le scénario actif modifie le Pilier A (foyer) mais pas le Pilier B (thématique)
    const resFondMed = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      evaluationMode: 'fond',
    })
    const resFondRup = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'rupture',
      evaluationMode: 'fond',
    })
    expect(resFondMed.ranking.map((r) => r.priorityScore)).toEqual(
      resFondRup.ranking.map((r) => r.priorityScore),
    )
  })

  it('garde gamma = 0 quand aucune réponse au Pilier C (Invariant 9)', () => {
    const sansC = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      gamma: 0.25,
      societyResponses: {},
    })
    expect(sansC.pillarCActive).toBe(false)
    expect(sansC.gamma).toBe(0)

    const tirage = generateSocietyDraw(DEFAULT_DRAW_SEED)
    const propGluck = tirage.proposals.find((p) => p.candidateId === 'glucksmann')!
    const avecC = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      gamma: 0.25,
      societyProposals: tirage.proposals,
      societyResponses: { [propGluck.id]: 'totalement_d_accord' },
    })
    expect(avecC.pillarCActive).toBe(true)
    expect(avecC.gamma).toBe(0.25)
    expect(avecC.societyResponseCount).toBe(1)
    const ligneGluck = avecC.ranking.find((l) => l.candidateId === 'glucksmann')!
    expect(ligneGluck.societyScore).toBeCloseTo(200 / 3, 6)
  })

  it('permet de masquer les programmes à périmètre partiel sur option', () => {
    const res = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      hidePartialScope: true,
    })
    expect(res.ranking.length).toBe(6)
    expect(res.ranking.some((l) => l.candidateId === 'polony')).toBe(false)
  })

  it('ne mute jamais le profil source dans simulerVariantesVie (Invariant 11)', () => {
    const source = {
      taxableNetIncome: 42_000,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 34,
      employmentStatus: 'salarie_prive' as const,
    }
    const copieAvant = JSON.stringify(source)
    const variantes = simulateLifeVariants(source)
    expect(JSON.stringify(source)).toBe(copieAvant)
    expect(variantes.length).toBe(3)
    expect(variantes[0]!.profile.childCount).toBe(1)
    expect(variantes[0]!.profile.familyStatus).toBe('parent_isole')
    expect(variantes[1]!.profile.taxableNetIncome).toBe(50_500)
    expect(variantes[2]!.profile.employmentStatus).toBe('retraite')
    expect(variantes[2]!.profile.age).toBe(65)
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
      expect(POIDS_PRIORITES[i - 1]!).toBeGreaterThan(POIDS_PRIORITES[i]!)
    }

    expect(arePrioritiesComplete(DEFAULT_PRIORITY_ORDER)).toBe(true)
    expect(arePrioritiesComplete(DEFAULT_PRIORITY_ORDER.slice(0, 5))).toBe(false)
    const avecDoublon = [...DEFAULT_PRIORITY_ORDER]
    avecDoublon[17] = avecDoublon[0]!
    expect(arePrioritiesComplete(avecDoublon)).toBe(false)

    const custom = buildPriorityOrder(['sante', 'ecologie', 'sante'])
    expect(custom.length).toBe(18)
    expect(custom[0]).toBe('sante')
    expect(custom[1]).toBe('ecologie')
    expect(arePrioritiesComplete(custom)).toBe(true)

    const dep = reorderPriorities(DEFAULT_PRIORITY_ORDER, 5, 0)
    expect(dep[0]).toBe(DEFAULT_PRIORITY_ORDER[5])
    expect(dep[1]).toBe(DEFAULT_PRIORITY_ORDER[0])
    expect(dep.length).toBe(18)
  })

  it('calcule exactement la somme pondérée sur les 18 domaines quand alpha = 0', () => {
    const res = computeMyCandidate({
      profile: profilRef,
      priorities: profilRef.priorities,
      scenario: 'median',
      alpha: 0,
    })
    for (const ligne of res.ranking) {
      expect(ligne.priorityDetails.length).toBe(18)
      const sommeAttendue = ligne.priorityDetails.reduce((s, d) => s + d.weight * d.score, 0)
      expect(ligne.priorityScore).toBeCloseTo(sommeAttendue, 8)
      expect(ligne.scoreGlobal).toBeCloseTo(sommeAttendue, 8)
    }
  })

  it('ajuste le nombre d’enfants de façon réversible et bornée (ajusterEnfantsProfil)', () => {
    const celib = {
      taxableNetIncome: 30_000,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 34,
      boxL: true,
    }
    const avec1 = adjustProfileChildren(celib, 1)
    expect(avec1.childCount).toBe(1)
    expect(avec1.familyStatus).toBe('parent_isole')
    expect(avec1.hasChildUnder3).toBe(true)
    expect(avec1.boxL).toBe(false)

    const retour0 = adjustProfileChildren(avec1, -1)
    expect(retour0.childCount).toBe(0)
    expect(retour0.familyStatus).toBe('celibataire')
    expect(retour0.hasChildUnder3).toBe(false)

    const maxEnfants = adjustProfileChildren({ ...celib, familyStatus: 'couple', childCount: 8 }, 1)
    expect(maxEnfants.childCount).toBe(8)
    const borneNb14 = adjustProfileChildren(
      { ...celib, familyStatus: 'couple', childCount: 2, children14PlusCount: 2 },
      -1,
    )
    expect(borneNb14.childCount).toBe(1)
    expect(borneNb14.children14PlusCount).toBe(1)
  })

  it('ajuste le revenu de ±20 % arrondi à 500 € et borné [0, 1 000 000] (ajusterRevenuProfil)', () => {
    const base = {
      taxableNetIncome: 0,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      age: 30,
    }
    const hausseDepuisZero = adjustProfileIncome(base, 'hausse')
    expect(hausseDepuisZero.taxableNetIncome).toBe(17_500)

    const hausse = adjustProfileIncome({ ...base, taxableNetIncome: 42_000 }, 'hausse')
    expect(hausse.taxableNetIncome).toBe(50_500)

    const baisse = adjustProfileIncome({ ...base, taxableNetIncome: 50_500 }, 'baisse')
    expect(baisse.taxableNetIncome).toBe(40_500)

    const plafond = adjustProfileIncome({ ...base, taxableNetIncome: 950_000 }, 'hausse')
    expect(plafond.taxableNetIncome).toBe(1_000_000)

    const plancher = adjustProfileIncome(base, 'baisse')
    expect(plancher.taxableNetIncome).toBe(0)
  })

  it('bascule et restaure proprement le passage à la retraite (basculerPassageRetraite)', () => {
    const actif = {
      taxableNetIncome: 40_000,
      familyStatus: 'couple' as const,
      childCount: 1,
      age: 57,
      employmentStatus: 'salarie_prive' as const,
    }

    const active = toggleRetirementTransition(actif, null)
    expect(active.snapshot).not.toBeNull()
    expect(active.profile.employmentStatus).toBe('retraite')
    expect(active.profile.age).toBe(65)
    expect(active.profile.taxableNetIncome).toBe(28_800)

    // Modification du nombre d'enfants pendant la simulation de retraite préservée au retour
    const avecEnfantEnPlus = adjustProfileChildren(active.profile, 1)
    const desactive = toggleRetirementTransition(avecEnfantEnPlus, active.snapshot)
    expect(desactive.snapshot).toBeNull()
    expect(desactive.profile.employmentStatus).toBe('salarie_prive')
    expect(desactive.profile.age).toBe(57)
    expect(desactive.profile.taxableNetIncome).toBe(40_000)
    expect(desactive.profile.childCount).toBe(2)

    // Déjà retraité : aucun changement ni snapshot
    const dejaRetraite = toggleRetirementTransition(
      { ...actif, age: 69, employmentStatus: 'retraite' },
      null,
    )
    expect(dejaRetraite.snapshot).toBeNull()
    expect(dejaRetraite.profile.age).toBe(69)
  })

  it('maintient scoreFoyer et scoreGlobal dans [0, 100] pour un étudiant à 0 € (non-régression 225,7/100)', () => {
    const etudiantZero = {
      taxableNetIncome: 0,
      familyStatus: 'celibataire' as const,
      childCount: 0,
      children14PlusCount: 0,
      hasChildUnder3: false,
      age: 21,
      employmentStatus: 'etudiant_jeune' as const,
      housing: 'locataire_prive' as const,
      highEnergySpending: false,
    }
    const tirage = generateSocietyDraw(2280064007)
    const res = computeMyCandidate({
      profile: etudiantZero,
      priorities: [
        'democratie',
        'education',
        'emploi',
        'logement',
        'ecologie',
        'economie',
        'affaires_etrangeres',
        'culture',
        'famille',
        'sante',
        'retraite',
        'territoires',
        'societe',
        'finances_publiques',
        'justice',
        'defense',
        'securite',
        'immigration',
      ],
      scenario: 'median',
      horizon: 2032,
      societyProposals: tirage.proposals,
      societyResponses: {
        'prop-democratie-melenchon-dem-14-1': 'plutot_d_accord',
        'prop-education-melenchon-edu-1-1': 'totalement_d_accord',
        'prop-emploi-melenchon-emp-12-12': 'plutot_d_accord',
        'prop-logement-melenchon-log-8-0': 'plutot_d_accord',
        'prop-ecologie-melenchon-ecol-3-1': 'plutot_d_accord',
        'prop-sante-melenchon-san-8-12': 'totalement_d_accord',
        'prop-retraite-melenchon-ret-2-0': 'plutot_pas_d_accord',
        'prop-territoires-melenchon-ter-4-5': 'plutot_d_accord',
        'prop-societe-melenchon-soc-12-8': 'plutot_d_accord',
        'prop-finances_publiques-melenchon-fin-12-8': 'plutot_d_accord',
        'prop-justice-melenchon-jus-7-0': 'plutot_d_accord',
        'prop-securite-melenchon-sec-9-5': 'plutot_d_accord',
        'prop-immigration-melenchon-imm-11-2': 'plutot_d_accord',
      },
    })

    for (const ligne of res.ranking) {
      expect(ligne.householdScore).toBeGreaterThanOrEqual(0)
      expect(ligne.householdScore).toBeLessThanOrEqual(100)
      expect(ligne.scoreGlobal).toBeGreaterThanOrEqual(0)
      expect(ligne.scoreGlobal).toBeLessThanOrEqual(100)
    }

    const mel = res.ranking.find((l) => l.candidateId === 'melenchon')!
    expect(mel.householdScore).toBeCloseTo(100, 1)
    expect(mel.scoreGlobal).toBeLessThan(100)
  })
})
