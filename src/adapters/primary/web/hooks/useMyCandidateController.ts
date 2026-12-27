/** Hook contrôleur mince de « Qui veut être mon président ? » déléguant aux cas d’usage injectés. */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type {
  SeedsByDomain,
  SocietyChoiceResponses,
} from '../../../../domain/myCandidate/societyChoices'
import type { ReferenceSampleProfile, LikertResponse } from '../../../../domain/myCandidate/contracts'
import type { HouseholdProfile } from '../../../../domain/myCandidate/householdTax'
import { DEFAULT_HORIZON, type ImpactHorizon } from '../../../../domain/myCandidate/householdImpact'
import {
  DEFAULT_ALPHA,
  DEFAULT_GAMMA,
  type PreRetirementSnapshot,
} from '../../../../domain/myCandidate/orchestration'
import {
  computeEffectiveStep,
  buildProgressBarSteps,
  type MyCandidateStep,
} from '../../../../domain/myCandidate/journey'
import { EMPTY_HOUSEHOLD_INPUT, type HouseholdInput } from '../../../../domain/myCandidate/householdProfile'
import type { ProgramCategoryId } from '../../../../domain/programs/types'
import type { CandidateId, ExecutionScenario } from '../../../../domain/shared/types'
import { useAppContainer, useMyCandidateContainer } from '../context/AppContainerContext'

export function useMyCandidateController(scenario: ExecutionScenario) {
  const { history: historique } = useAppContainer()
  const {
    diagnoseHousehold: diagnostiquerFoyer,
    generateSocietyDraw: genererTirageSociete,
    computeMyCandidateResult: calculerResultatMonCandidat,
    manageDraft: gererBrouillon,
  } = useMyCandidateContainer()

  const mc = calculerResultatMonCandidat.module
  const graineDefaut = genererTirageSociete.getDefaultSeed()

  const etatSauvegarde = useSyncExternalStore(
    gererBrouillon.subscribe,
    gererBrouillon.readClientSnapshot,
    gererBrouillon.readServerSnapshot,
  )
  const [aRestaure, setARestaure] = useState(false)

  const [etape, setEtape] = useState<MyCandidateStep>(1)
  const [profilActifId, setProfilActifId] = useState<string | null>(null)
  const [saisieFoyer, setSaisieFoyer] = useState<HouseholdInput>(EMPTY_HOUSEHOLD_INPUT)
  const [priorites, setPriorites] = useState<ProgramCategoryId[]>([...mc.DEFAULT_PRIORITY_ORDER])
  const [etape2Confirmee, setEtape2Confirmee] = useState(false)
  const [graineTirage, setGraineTirage] = useState<number>(graineDefaut)
  const [grainesParDomaine, setGrainesParDomaine] = useState<SeedsByDomain>({})
  const [tirageInitialise, setTirageInitialise] = useState(false)
  const [reponsesSociete, setReponsesSociete] = useState<SocietyChoiceResponses>({})
  const [indexDomaineSociete, setIndexDomaineSociete] = useState(0)
  const [horizon, setHorizon] = useState<ImpactHorizon>(DEFAULT_HORIZON)
  const [masquerPerimetrePartiel, setMasquerPerimetrePartiel] = useState(false)
  const [candidatDetailId, setCandidatDetailId] = useState<CandidateId | null>(null)
  const [snapshotAvantRetraite, setSnapshotAvantRetraite] = useState<PreRetirementSnapshot | null>(
    null,
  )
  const [resetKey, setResetKey] = useState(0)

  if (etatSauvegarde !== null && !aRestaure) {
    setARestaure(true)
    setEtape(etatSauvegarde.step)
    setProfilActifId(etatSauvegarde.activeProfileId)
    setSaisieFoyer(etatSauvegarde.householdInput)
    setPriorites([...etatSauvegarde.priorities])
    setEtape2Confirmee(etatSauvegarde.step2Confirmed)
    setGraineTirage(etatSauvegarde.drawSeed)
    setGrainesParDomaine(etatSauvegarde.seedsByDomain ?? {})
    setTirageInitialise(true)
    setReponsesSociete(etatSauvegarde.societyResponses)
    setHorizon(etatSauvegarde.horizon)
    setMasquerPerimetrePartiel(etatSauvegarde.hidePartialScope)
    setSnapshotAvantRetraite(etatSauvegarde.preRetirementSnapshot)
  }

  const profil = useMemo(
    () => diagnostiquerFoyer.buildProfile(saisieFoyer),
    [diagnostiquerFoyer, saisieFoyer],
  )
  const champsManquants = useMemo(
    () => diagnostiquerFoyer.listMissingFields(saisieFoyer),
    [diagnostiquerFoyer, saisieFoyer],
  )
  const diagnostic = useMemo(
    () => (profil ? diagnostiquerFoyer.diagnose(profil) : null),
    [diagnostiquerFoyer, profil],
  )

  const tirage = useMemo(
    () => genererTirageSociete.generateDraw(graineTirage, grainesParDomaine),
    [genererTirageSociete, graineTirage, grainesParDomaine],
  )
  const etapesSociete = useMemo(
    () => genererTirageSociete.orderSteps(tirage, priorites),
    [genererTirageSociete, tirage, priorites],
  )
  const nbExplorees = useMemo(
    () =>
      tirage.proposals.filter((p) =>
        genererTirageSociete.isSituationExplored(reponsesSociete[p.id]),
      ).length,
    [genererTirageSociete, tirage.proposals, reponsesSociete],
  )

  const etape1Valide = profil !== null
  const etape2Valide = mc.arePrioritiesComplete(priorites)
  const etape2Completee = etape1Valide && etape2Valide && etape2Confirmee
  const etape3Valide = nbExplorees === tirage.proposals.length

  const etapeEffective = computeEffectiveStep({
    step: etape,
    step1Valid: etape1Valide,
    step2Completed: etape2Completee,
    step3Valid: etape3Valide,
  })

  const resultat = useMemo(() => {
    if (
      etapeEffective !== 4 ||
      !profil ||
      !mc.arePrioritiesComplete(priorites) ||
      !etape3Valide
    ) {
      return null
    }
    return calculerResultatMonCandidat.execute({
      profile: profil,
      priorities: priorites,
      scenario,
      evaluationMode: 'fond',
      alpha: DEFAULT_ALPHA,
      gamma: DEFAULT_GAMMA,
      horizon,
      hidePartialScope: masquerPerimetrePartiel,
      societyResponses: reponsesSociete,
      societyProposals: tirage.proposals,
      societyDrawSeed: graineTirage,
    })
  }, [
    etapeEffective,
    profil,
    mc,
    priorites,
    etape3Valide,
    calculerResultatMonCandidat,
    scenario,
    horizon,
    masquerPerimetrePartiel,
    reponsesSociete,
    tirage.proposals,
    graineTirage,
  ])

  useEffect(() => {
    if (etapeEffective === 4 && resultat !== null && profil !== null) {
      gererBrouillon.save({
        version: 4,
        step: 4,
        activeProfileId: profilActifId,
        householdInput: saisieFoyer,
        priorities: priorites,
        step2Confirmed: etape2Confirmee,
        drawSeed: graineTirage,
        ...(Object.keys(grainesParDomaine).length > 0 ? { seedsByDomain: grainesParDomaine } : {}),
        societyResponses: reponsesSociete,
        horizon,
        hidePartialScope: masquerPerimetrePartiel,
        preRetirementSnapshot: snapshotAvantRetraite,
      })
    }
  }, [
    gererBrouillon,
    etapeEffective,
    resultat,
    profil,
    profilActifId,
    saisieFoyer,
    priorites,
    etape2Confirmee,
    graineTirage,
    grainesParDomaine,
    reponsesSociete,
    horizon,
    masquerPerimetrePartiel,
    snapshotAvantRetraite,
  ])

  const allerEtape = (cible: MyCandidateStep) => {
    if (cible === 2 && !etape1Valide) return
    if (cible === 3 && !etape2Completee) return
    if (cible === 4 && !(etape2Completee && etape3Valide)) return
    setARestaure(true)
    if (cible === 3 && !tirageInitialise) {
      setGraineTirage(genererTirageSociete.newSeed())
      setGrainesParDomaine({})
      setTirageInitialise(true)
    }
    setEtape(cible)
    historique.scrollToTop()
  }

  const confirmerEtape2EtContinuer = () => {
    if (!etape1Valide || !etape2Valide) return
    setARestaure(true)
    setEtape2Confirmee(true)
    if (!tirageInitialise) {
      setGraineTirage(genererTirageSociete.newSeed())
      setGrainesParDomaine({})
      setTirageInitialise(true)
    }
    setEtape(3)
    historique.scrollToTop()
  }

  const reinitialiserChoixSociete = () => {
    setReponsesSociete({})
    setIndexDomaineSociete(0)
  }

  const modifierSaisieFoyer = (s: HouseholdInput) => {
    setARestaure(true)
    setProfilActifId(null)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer(s)
  }

  const allerDomaineIncomplet = () => {
    const idx = etapesSociete.findIndex((e) =>
      e.proposals.some((p) => !genererTirageSociete.isSituationExplored(reponsesSociete[p.id])),
    )
    if (idx !== -1) setIndexDomaineSociete(idx)
  }

  const appliquerProfilType = (p: ReferenceSampleProfile) => {
    setARestaure(true)
    setProfilActifId(p.id)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer({
      taxableNetIncome: p.taxableNetIncome,
      familyStatus: p.familyStatus,
      childCount: p.childCount,
      children14PlusCount: p.children14PlusCount,
      hasChildUnder3: p.hasChildUnder3,
      age: p.age,
      employmentStatus: p.employmentStatus,
      housing: p.housing,
      highEnergySpending: p.highEnergySpending,
    })
    setPriorites([...p.priorities])
    setResetKey((k) => k + 1)
  }

  const appliquerVarianteProfil = (nouveauProfil: HouseholdProfile) => {
    setProfilActifId(null)
    setSaisieFoyer(diagnostiquerFoyer.inputFromProfile(nouveauProfil))
    setResetKey((k) => k + 1)
  }

  const gererAjustementEnfants = (delta: -1 | 1) => {
    if (!profil) return
    appliquerVarianteProfil(mc.adjustProfileChildren(profil, delta))
  }

  const gererAjustementRevenu = (direction: 'hausse' | 'baisse') => {
    if (!profil) return
    appliquerVarianteProfil(mc.adjustProfileIncome(profil, direction))
  }

  const gererBasculeRetraite = () => {
    if (!profil) return
    const suivant = mc.toggleRetirementTransition(profil, snapshotAvantRetraite)
    setSnapshotAvantRetraite(suivant.snapshot)
    appliquerVarianteProfil(suivant.profile)
  }

  const effacerFoyer = () => {
    setProfilActifId(null)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer(EMPTY_HOUSEHOLD_INPUT)
    setResetKey((k) => k + 1)
  }

  const recommencerTout = () => {
    gererBrouillon.clear()
    setARestaure(true)
    setProfilActifId(null)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer(EMPTY_HOUSEHOLD_INPUT)
    setPriorites([...mc.DEFAULT_PRIORITY_ORDER])
    setEtape2Confirmee(false)
    setTirageInitialise(false)
    setGraineTirage(graineDefaut)
    setGrainesParDomaine({})
    setReponsesSociete({})
    setIndexDomaineSociete(0)
    setHorizon(DEFAULT_HORIZON)
    setMasquerPerimetrePartiel(false)
    setCandidatDetailId(null)
    setResetKey((k) => k + 1)
    setEtape(1)
    historique.scrollToTop()
  }

  const repondreSociete = (propositionId: string, rep: LikertResponse) => {
    setARestaure(true)
    setReponsesSociete((prev) => ({ ...prev, [propositionId]: rep }))
  }

  const gererNouveauTirageDomaine = (domaine: ProgramCategoryId) => {
    setARestaure(true)
    const anciensIds = new Set((tirage.byDomain[domaine] ?? []).map((p) => p.id))
    const precedente =
      grainesParDomaine[domaine] ??
      genererTirageSociete.deriveDomainSeed(graineTirage, domaine)
    const brute = genererTirageSociete.newSeed()
    const suivante = brute === precedente ? ((brute + 1) >>> 0) || 1 : brute
    setGrainesParDomaine((prev) => ({ ...prev, [domaine]: suivante }))
    setTirageInitialise(true)
    setReponsesSociete((prev) => {
      const filtre: SocietyChoiceResponses = {}
      for (const [id, rep] of Object.entries(prev)) {
        if (!anciensIds.has(id) && rep !== undefined) {
          filtre[id] = rep
        }
      }
      return filtre
    })
  }

  const etapesChemin = buildProgressBarSteps({
    step1Valid: etape1Valide,
    step2Completed: etape2Completee,
    step3Valid: etape3Valide,
    step4Completed: etapeEffective === 4 && resultat !== null,
  })

  return {
    etatSauvegarde,
    aRestaure,
    setARestaure,
    etapeEffective,
    etapesChemin,
    activeProfileId: profilActifId,
    setProfilActifId,
    householdInput: saisieFoyer,
    setSaisieFoyer,
    profile: profil,
    champsManquants,
    diagnosis: diagnostic,
    priorities: priorites,
    setPriorites,
    step2Confirmed: etape2Confirmee,
    setEtape2Confirmee,
    draw: tirage,
    etapesSociete,
    nbExplorees,
    societyResponses: reponsesSociete,
    indexDomaineSociete,
    setIndexDomaineSociete,
    horizon,
    setHorizon,
    hidePartialScope: masquerPerimetrePartiel,
    setMasquerPerimetrePartiel,
    candidatDetailId,
    setCandidatDetailId,
    preRetirementSnapshot: snapshotAvantRetraite,
    resetKey,
    step1Valid: etape1Valide,
    etape2Valide,
    step2Completed: etape2Completee,
    step3Valid: etape3Valide,
    result: resultat,
    allerEtape,
    confirmerEtape2EtContinuer,
    reinitialiserChoixSociete,
    modifierSaisieFoyer,
    allerDomaineIncomplet,
    appliquerProfilType,
    gererAjustementEnfants,
    gererAjustementRevenu,
    gererBasculeRetraite,
    effacerFoyer,
    recommencerTout,
    repondreSociete,
    gererNouveauTirageDomaine,
  }
}
